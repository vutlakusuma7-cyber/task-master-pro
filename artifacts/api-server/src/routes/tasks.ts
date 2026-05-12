import { Router, type IRouter } from "express";
import { eq, asc, and, ilike, or } from "drizzle-orm";
import { db, tasksTable } from "@workspace/db";
import {
  ListTasksQueryParams,
  ListTasksResponse,
  CreateTaskBody,
  GetTaskParams,
  GetTaskResponse,
  UpdateTaskParams,
  UpdateTaskBody,
  UpdateTaskResponse,
  DeleteTaskParams,
  ToggleTaskCompleteParams,
  ToggleTaskCompleteResponse,
  ReorderTasksBody,
  ReorderTasksResponse,
  GetStatsSummaryResponse,
  GetStatsByPriorityResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeTask(task: Record<string, unknown>) {
  return {
    ...task,
    createdAt: task.createdAt instanceof Date ? task.createdAt.toISOString() : task.createdAt,
    updatedAt: task.updatedAt instanceof Date ? task.updatedAt.toISOString() : task.updatedAt,
  };
}

router.get("/tasks", async (req, res): Promise<void> => {
  const parsed = ListTasksQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { status, priority, search } = parsed.data;

  let tasks = await db.select().from(tasksTable).orderBy(asc(tasksTable.order), asc(tasksTable.createdAt));

  if (status && status !== "all") {
    tasks = tasks.filter((t) => (status === "completed" ? t.completed : !t.completed));
  }

  if (priority && priority !== "all") {
    tasks = tasks.filter((t) => t.priority === priority);
  }

  if (search) {
    const lower = search.toLowerCase();
    tasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(lower) ||
        (t.description ?? "").toLowerCase().includes(lower) ||
        (t.tags ?? "").toLowerCase().includes(lower)
    );
  }

  res.json(ListTasksResponse.parse(tasks.map(serializeTask)));
});

router.post("/tasks", async (req, res): Promise<void> => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const maxOrder = await db.select().from(tasksTable).orderBy(asc(tasksTable.order));
  const nextOrder = maxOrder.length > 0 ? Math.max(...maxOrder.map((t) => t.order)) + 1 : 0;

  const [task] = await db
    .insert(tasksTable)
    .values({ ...parsed.data, order: nextOrder })
    .returning();

  res.status(201).json(GetTaskResponse.parse(serializeTask(task)));
});

router.patch("/tasks/reorder", async (req, res): Promise<void> => {
  const parsed = ReorderTasksBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { orderedIds } = parsed.data;

  await Promise.all(
    orderedIds.map((id, index) =>
      db.update(tasksTable).set({ order: index }).where(eq(tasksTable.id, id))
    )
  );

  res.json(ReorderTasksResponse.parse({ success: true }));
});

router.get("/tasks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetTaskParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, params.data.id));

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(GetTaskResponse.parse(serializeTask(task)));
});

router.patch("/tasks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateTaskParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [task] = await db
    .update(tasksTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(tasksTable.id, params.data.id))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(UpdateTaskResponse.parse(serializeTask(task)));
});

router.delete("/tasks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteTaskParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .delete(tasksTable)
    .where(eq(tasksTable.id, params.data.id))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/tasks/:id/complete", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ToggleTaskCompleteParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db.select().from(tasksTable).where(eq(tasksTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  const [task] = await db
    .update(tasksTable)
    .set({ completed: !existing.completed, updatedAt: new Date() })
    .where(eq(tasksTable.id, params.data.id))
    .returning();

  res.json(ToggleTaskCompleteResponse.parse(serializeTask(task)));
});

router.get("/stats/summary", async (_req, res): Promise<void> => {
  const tasks = await db.select().from(tasksTable);
  const now = new Date();

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.filter((t) => !t.completed).length;
  const overdue = tasks.filter((t) => {
    if (!t.dueDate || t.completed) return false;
    return new Date(t.dueDate) < now;
  }).length;
  const urgentPending = tasks.filter((t) => !t.completed && t.priority === "urgent").length;

  res.json(GetStatsSummaryResponse.parse({ total, completed, pending, overdue, urgentPending }));
});

router.get("/stats/by-priority", async (_req, res): Promise<void> => {
  const tasks = await db.select().from(tasksTable);
  const priorities = ["urgent", "high", "medium", "low"];

  const result = priorities.map((priority) => {
    const group = tasks.filter((t) => t.priority === priority);
    return {
      priority,
      total: group.length,
      completed: group.filter((t) => t.completed).length,
      pending: group.filter((t) => !t.completed).length,
    };
  });

  res.json(GetStatsByPriorityResponse.parse(result));
});

export default router;
