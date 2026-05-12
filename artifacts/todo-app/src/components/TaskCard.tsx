import { useState } from "react";
import { Link } from "wouter";
import { format, isPast, isToday } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useToggleTaskComplete, 
  useDeleteTask, 
  Task,
  getListTasksQueryKey,
  getGetStatsSummaryQueryKey,
  getGetStatsByPriorityQueryKey
} from "@workspace/api-client-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Trash2, Edit2, Clock, Calendar, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  className?: string;
}

export default function TaskCard({ task, className }: TaskCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const toggleComplete = useToggleTaskComplete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsSummaryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsByPriorityQueryKey() });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: "Failed to update task status",
          variant: "destructive",
        });
      }
    }
  });

  const deleteTask = useDeleteTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsSummaryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsByPriorityQueryKey() });
        toast({
          title: "Task deleted",
        });
      },
      onError: () => {
        setIsDeleting(false);
        toast({
          title: "Error",
          description: "Failed to delete task",
          variant: "destructive",
        });
      }
    }
  });

  const handleToggle = () => {
    toggleComplete.mutate({ id: task.id });
  };

  const handleDelete = () => {
    setIsDeleting(true);
    deleteTask.mutate({ id: task.id });
  };

  const isOverdue = task.dueDate && !task.completed && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));

  return (
    <Card className={cn(
      "group relative flex items-start gap-4 p-4 border transition-all duration-300",
      "hover:shadow-md hover:border-border",
      task.completed ? "bg-muted/30 opacity-75" : "bg-card",
      isDeleting && "opacity-50 scale-95 pointer-events-none",
      className
    )}>
      <div className="pt-1">
        <Checkbox 
          checked={task.completed} 
          onCheckedChange={handleToggle}
          disabled={toggleComplete.isPending}
          className="h-5 w-5 rounded-full transition-transform data-[state=checked]:scale-110"
        />
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col">
            <Link href={`/task/${task.id}`} className={cn(
              "font-semibold text-base transition-colors hover:text-primary line-clamp-1",
              task.completed && "line-through text-muted-foreground"
            )}>
              {task.title}
            </Link>
            {task.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {task.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex-shrink-0">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" asChild>
              <Link href={`/task/${task.id}`}>
                <Edit2 className="h-4 w-4" />
                <span className="sr-only">Edit</span>
              </Link>
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={handleDelete}
              disabled={deleteTask.isPending}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-1">
          <Badge variant="outline" className={cn(
            "text-xs px-2.5 py-0.5 border-none font-medium capitalize",
            `priority-${task.priority}`
          )}>
            {task.priority === "urgent" && <AlertCircle className="w-3 h-3 mr-1 inline" />}
            {task.priority}
          </Badge>

          {task.dueDate && (
            <div className={cn(
              "flex items-center text-xs font-medium",
              isOverdue ? "text-destructive" : "text-muted-foreground"
            )}>
              <Calendar className="w-3.5 h-3.5 mr-1" />
              {isOverdue ? "Overdue" : format(new Date(task.dueDate), "MMM d")}
            </div>
          )}

          {task.tags && task.tags.split(",").map(tag => (
            <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0 bg-secondary/50 text-secondary-foreground hover:bg-secondary/70">
              #{tag.trim()}
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}
