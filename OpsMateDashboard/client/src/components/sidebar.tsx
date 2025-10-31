import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Mail, 
  CheckSquare, 
  PieChart, 
  Newspaper, 
  Settings,
  Bot
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { href: "#dashboard", icon: BarChart3, label: "Dashboard", active: true },
  { href: "#email-generator", icon: Mail, label: "Email Generator" },
  { href: "#tasks", icon: CheckSquare, label: "Task Manager" },
  { href: "#data-viz", icon: PieChart, label: "Data Visualization" },
  { href: "#news", icon: Newspaper, label: "Business News" },
  { href: "#settings", icon: Settings, label: "Settings" },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <div className={cn(
      "fixed left-0 top-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Bot className="text-white text-lg" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">OPsMate.ai</h1>
            <p className="text-sm text-slate-500">AI Manager</p>
          </div>
        </div>
      </div>
      
      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.href}
              href={item.href}
              onClick={() => onClose()}
              className={cn(
                "flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors",
                item.active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
