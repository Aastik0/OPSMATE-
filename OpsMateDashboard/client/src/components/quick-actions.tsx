import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Mic, FileBarChart } from "lucide-react";

export default function QuickActions() {
  const actions = [
    {
      icon: Plus,
      label: "Add New Task",
      color: "green",
      onClick: () => {
        // Scroll to task manager or open add task modal
        const taskSection = document.querySelector('#task-manager');
        taskSection?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    {
      icon: Mic,
      label: "Upload Meeting",
      color: "blue",
      onClick: () => {
        // Scroll to meeting notes processor
        const meetingSection = document.querySelector('#meeting-processor');
        meetingSection?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    {
      icon: FileBarChart,
      label: "Analyze Data",
      color: "purple",
      onClick: () => {
        // Scroll to data visualization
        const dataSection = document.querySelector('#data-viz');
        dataSection?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  ];

  const getIconBgColor = (color: string) => {
    switch (color) {
      case "green": return "bg-green-100";
      case "blue": return "bg-blue-100";
      case "purple": return "bg-purple-100";
      default: return "bg-slate-100";
    }
  };

  const getIconColor = (color: string) => {
    switch (color) {
      case "green": return "text-green-600";
      case "blue": return "text-blue-600";
      case "purple": return "text-purple-600";
      default: return "text-slate-600";
    }
  };

  return (
    <Card className="border border-slate-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-800">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Button
              key={index}
              variant="ghost"
              className="w-full justify-start p-3 h-auto border border-slate-200 hover:bg-slate-50"
              onClick={action.onClick}
            >
              <div className={`w-8 h-8 ${getIconBgColor(action.color)} rounded-lg flex items-center justify-center mr-3`}>
                <Icon className={`${getIconColor(action.color)} text-sm`} />
              </div>
              <span className="text-slate-700 font-medium">{action.label}</span>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}
