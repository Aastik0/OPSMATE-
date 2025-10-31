import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BarChart3, FileText, TrendingUp, PieChart, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function DataVisualization() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [chartData, setChartData] = useState<any>(null);
  const [chartType, setChartType] = useState<'line' | 'bar' | 'pie'>('line');
  const { toast } = useToast();

  // Sample chart data for preview
  const sampleData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Sample Data',
      data: [12, 19, 3, 5, 2, 3],
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        display: false
      },
      y: {
        display: false
      }
    }
  };

  const visualizeDataMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/visualize-data', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to visualize data');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setChartData(data.chartData || sampleData);
      toast({
        title: "Data Visualized",
        description: "Your data has been processed and visualized successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Visualization Failed",
        description: error.message || "Failed to visualize data. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['.csv', '.xlsx', '.xls'];
      const isAllowed = allowedTypes.some(type => 
        file.name.toLowerCase().endsWith(type)
      );
      
      if (!isAllowed) {
        toast({
          title: "Invalid File Type",
          description: "Please select a CSV or Excel file.",
          variant: "destructive",
        });
        return;
      }
      
      setSelectedFile(file);
      visualizeDataMutation.mutate(file);
    }
  };

  const renderChart = () => {
    const data = chartData || sampleData;
    
    switch (chartType) {
      case 'bar':
        return <Bar data={data} options={chartOptions} />;
      case 'pie':
        return <Pie data={data} options={chartOptions} />;
      default:
        return <Line data={data} options={chartOptions} />;
    }
  };

  return (
    <Card className="border border-slate-200" id="data-viz">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-slate-800">Data Visualization</CardTitle>
            <p className="text-slate-500 text-sm">Upload CSV/Excel to generate interactive charts</p>
          </div>
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <BarChart3 className="text-purple-600" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* File Upload */}
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors cursor-pointer">
          <Label htmlFor="dataFile" className="cursor-pointer">
            <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <FileText className="text-slate-600 text-xl" />
            </div>
            <p className="text-slate-700 font-medium">Upload CSV or Excel files</p>
            <p className="text-slate-500 text-sm mt-1">Get instant charts and insights</p>
          </Label>
          <Input
            id="dataFile"
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>

        {/* Processing Status */}
        {visualizeDataMutation.isPending && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
              <div>
                <p className="text-purple-800 font-medium">Processing your data...</p>
                <p className="text-purple-600 text-sm">Generating charts and insights</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Chart Preview */}
        <div className="bg-slate-50 rounded-lg p-4">
          <div style={{ height: '200px' }}>
            {renderChart()}
          </div>
        </div>
        
        {/* Chart Options */}
        <div className="flex space-x-2">
          <Button
            variant={chartType === 'line' ? 'default' : 'secondary'}
            size="sm"
            className="flex-1"
            onClick={() => setChartType('line')}
          >
            <TrendingUp className="w-4 h-4 mr-1" />
            Line
          </Button>
          <Button
            variant={chartType === 'bar' ? 'default' : 'secondary'}
            size="sm"
            className="flex-1"
            onClick={() => setChartType('bar')}
          >
            <BarChart3 className="w-4 h-4 mr-1" />
            Bar
          </Button>
          <Button
            variant={chartType === 'pie' ? 'default' : 'secondary'}
            size="sm"
            className="flex-1"
            onClick={() => setChartType('pie')}
          >
            <PieChart className="w-4 h-4 mr-1" />
            Pie
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
