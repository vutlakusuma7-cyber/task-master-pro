import { useState } from "react";
import { useListTasks, ListTasksStatus, ListTasksPriority } from "@workspace/api-client-react";
import { getListTasksQueryKey } from "@workspace/api-client-react";
import StatsBar from "@/components/StatsBar";
import TaskCard from "@/components/TaskCard";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal, PlusCircle, CircleCheckBig } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";

export default function Board() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ListTasksStatus>("all");
  const [priority, setPriority] = useState<ListTasksPriority>("all");

  const { data: tasks, isLoading } = useListTasks(
    { search: search || undefined, status, priority },
    {
      query: {
        queryKey: getListTasksQueryKey({ search: search || undefined, status, priority }),
      }
    }
  );

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Overview</h1>
        <p className="text-muted-foreground">Manage your priorities and stay on top of your day.</p>
      </div>

      <StatsBar />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-border/50 shadow-sm">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search tasks..." 
            className="pl-9 bg-background/50 border-border/50 focus-visible:bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground hidden sm:block" />
          <Select value={status} onValueChange={(v) => setStatus(v as ListTasksStatus)}>
            <SelectTrigger className="w-full sm:w-[130px] bg-background/50 border-border/50">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priority} onValueChange={(v) => setPriority(v as ListTasksPriority)}>
            <SelectTrigger className="w-full sm:w-[130px] bg-background/50 border-border/50">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : tasks?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-border/50 rounded-2xl bg-card/30 animate-in fade-in-0 zoom-in-95">
            <div className="bg-primary/10 p-4 rounded-full mb-4">
              <CircleCheckBig className="h-8 w-8 text-primary opacity-80" />
            </div>
            <h3 className="text-xl font-bold tracking-tight mb-2">No tasks found</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              {search || status !== "all" || priority !== "all" 
                ? "Try adjusting your filters to see more results."
                : "Your desk is completely clear. Time to relax or start something new!"}
            </p>
            <Link href="/task/new" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 gap-2">
              <PlusCircle className="h-4 w-4" />
              Add a Task
            </Link>
          </div>
        ) : (
          <div className="space-y-3 relative">
            {tasks?.map((task, idx) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                className={`stagger-${(idx % 5) + 1} animate-in slide-in-from-bottom-4 fade-in-0`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
