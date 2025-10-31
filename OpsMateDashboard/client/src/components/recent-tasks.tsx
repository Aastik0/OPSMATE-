import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { type Task } from "@shared/schema";

export default function RecentTasks() {
  const { data: tasks, isLoading } = useQuery({
    queryKey: ["/api/tasks"],
  });

  if (isLoading) {
    return (
      <Card className="border border-slate-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-slate-800">Recent Tasks</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-200 rounded mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const recentTasks = (tasks || []).slice(0, 3);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-amber-500";
      case "low": return "bg-green-500";
      default: return "bg-slate-500";
    }
  };

  return (
    <Card className="border border-slate-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-800">Recent Tasks</CardTitle>
          <a href="#tasks" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View all
          </a>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {recentTasks.length > 0 ? (
          recentTasks.map((task: Task) => (
            <div
              key={task.id}
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <div className={`w-2 h-2 ${getPriorityColor(task.priority)} rounded-full`}></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">{task.title}</p>
                <p className="text-xs text-slate-500">
                  {task.dueDate ? `Due: ${format(new Date(task.dueDate), "MMM d, h:mm a")}` : "No due date"}
                </p>
              </div>
              <Checkbox checked={task.completed} />
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-slate-500">
            <p>No tasks found</p>
            <p className="text-sm">Create your first task to get started</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
