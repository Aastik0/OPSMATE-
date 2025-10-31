import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import StatsCards from "@/components/stats-cards";
import EmailGenerator from "@/components/email-generator";
import QuickActions from "@/components/quick-actions";
import RecentTasks from "@/components/recent-tasks";
import MeetingNotesProcessor from "@/components/meeting-notes-processor";
import DataVisualization from "@/components/data-visualization";
import TaskManager from "@/components/task-manager";
import BusinessNews from "@/components/business-news";
import VoiceAssistant from "@/components/voice-assistant";
import { useIsMobile } from "@/hooks/use-mobile";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: overdueTasks } = useQuery({
    queryKey: ["/api/tasks/overdue"],
  });

  useEffect(() => {
    if (!isMobile) {
      setSidebarOpen(false);
    }
  }, [isMobile]);

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      {/* Mobile Menu Overlay */}
      {sidebarOpen && isMobile && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content */}
      <div className="lg:ml-64 min-h-screen">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-slate-200 px-4 py-4 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
                <p className="text-slate-500 text-sm">Welcome back! Here's your business overview.</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-5 w-5" />
                {overdueTasks && overdueTasks.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
                )}
              </Button>
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full" />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-4 lg:p-8 space-y-8">
          {/* Stats Cards */}
          <StatsCards stats={stats} />

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Email Generator Section */}
            <div className="lg:col-span-2">
              <EmailGenerator />
            </div>

            {/* Quick Actions & Recent Tasks */}
            <div className="space-y-6">
              <QuickActions />
              <RecentTasks />
            </div>
          </div>

          {/* Meeting Notes & Data Visualization Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <MeetingNotesProcessor />
            <DataVisualization />
          </div>

          {/* Task Management & Business News Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <TaskManager />
            </div>
            <BusinessNews />
          </div>
        </main>
      </div>

      {/* Floating Voice Assistant */}
      <VoiceAssistant />
    </div>
  );
}
