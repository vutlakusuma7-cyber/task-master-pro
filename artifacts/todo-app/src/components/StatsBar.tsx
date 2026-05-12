import { useGetStatsSummary } from "@workspace/api-client-react";
import { getGetStatsSummaryQueryKey } from "@workspace/api-client-react";
import { Card } from "./ui/card";
import { CheckCircle2, Clock, AlertTriangle, ListTodo } from "lucide-react";

export default function StatsBar() {
  const { data: stats, isLoading } = useGetStatsSummary({
    query: {
      queryKey: getGetStatsSummaryQueryKey(),
    }
  });

  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 flex flex-col gap-2 animate-pulse bg-muted/50 border-none h-[100px]" />
        ))}
      </div>
    );
  }

  const items = [
    {
      label: "Total Tasks",
      value: stats.total,
      icon: ListTodo,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Urgent",
      value: stats.urgentPending,
      icon: AlertTriangle,
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {items.map((item, idx) => (
        <Card 
          key={item.label} 
          className={`p-4 border border-border/50 bg-card shadow-sm flex items-center gap-4 transition-all duration-300 hover:shadow-md hover:border-border stagger-${(idx % 5) + 1} animate-in slide-in-from-bottom-4 fade-in-0`}
        >
          <div className={`p-3 rounded-xl ${item.bg}`}>
            <item.icon className={`h-5 w-5 ${item.color}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
            <p className="text-2xl font-bold tracking-tight">{item.value}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
