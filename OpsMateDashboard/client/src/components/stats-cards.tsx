import { Card, CardContent } from "@/components/ui/card";
import { CheckSquare, Mail, BarChart3, Trophy } from "lucide-react";

interface StatsCardsProps {
  stats?: {
    activeTasks: number;
    emailsGenerated: number;
    reportsGenerated: number;
    productivityScore: number;
  };
}

const defaultStats = {
  activeTasks: 0,
  emailsGenerated: 0,
  reportsGenerated: 0,
  productivityScore: 0
};

export default function StatsCards({ stats = defaultStats }: StatsCardsProps) {
  const statCards = [
    {
      title: "Active Tasks",
      value: stats.activeTasks,
      change: "+2.5%",
      icon: CheckSquare,
      color: "blue"
    },
    {
      title: "Emails Generated",
      value: stats.emailsGenerated,
      change: "+12.3%",
      icon: Mail,
      color: "green"
    },
    {
      title: "Reports Generated",
      value: stats.reportsGenerated,
      change: "+5.2%",
      icon: BarChart3,
      color: "amber"
    },
    {
      title: "Productivity Score",
      value: `${stats.productivityScore}%`,
      change: "+1.8%",
      icon: Trophy,
      color: "purple"
    }
  ];

  const getIconBgColor = (color: string) => {
    switch (color) {
      case "blue": return "bg-blue-100";
      case "green": return "bg-green-100";
      case "amber": return "bg-amber-100";
      case "purple": return "bg-purple-100";
      default: return "bg-slate-100";
    }
  };

  const getIconColor = (color: string) => {
    switch (color) {
      case "blue": return "text-blue-600";
      case "green": return "text-green-600";
      case "amber": return "text-amber-600";
      case "purple": return "text-purple-600";
      default: return "text-slate-600";
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={index} className="border border-slate-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-sm font-medium">{card.title}</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{card.value}</p>
                </div>
                <div className={`w-12 h-12 ${getIconBgColor(card.color)} rounded-lg flex items-center justify-center`}>
                  <Icon className={`${getIconColor(card.color)}`} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-green-600 font-medium">{card.change}</span>
                <span className="text-slate-500 ml-1">from last week</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
