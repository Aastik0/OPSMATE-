import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mic, CloudUpload, CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MeetingNotesProcessor() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extractedTasks, setExtractedTasks] = useState<any[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const processMeetingMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/process-meeting', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to process meeting');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setExtractedTasks(data.extractedTasks || []);
      // Invalidate tasks query to refresh the task list
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Meeting Processed",
        description: `Successfully extracted ${data.extractedTasks?.length || 0} tasks from your meeting.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Processing Failed",
        description: error.message || "Failed to process meeting notes. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file size (50MB max)
      if (file.size > 50 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 50MB.",
          variant: "destructive",
        });
        return;
      }
      
      // Validate file type
      const allowedTypes = ['audio/', '.txt', '.docx'];
      const isAllowed = allowedTypes.some(type => 
        file.type.startsWith(type) || file.name.toLowerCase().endsWith(type.replace('.', ''))
      );
      
      if (!isAllowed) {
        toast({
          title: "Invalid File Type",
          description: "Please select an audio file, TXT, or DOCX file.",
          variant: "destructive",
        });
        return;
      }
      
      setSelectedFile(file);
      setExtractedTasks([]);
    }
  };

  const handleProcess = () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a file to process.",
        variant: "destructive",
      });
      return;
    }
    
    processMeetingMutation.mutate(selectedFile);
  };

  return (
    <Card className="border border-slate-200" id="meeting-processor">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-slate-800">Meeting Notes Processor</CardTitle>
            <p className="text-slate-500 text-sm">Upload audio files to extract and schedule tasks</p>
          </div>
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Mic className="text-green-600" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* File Upload Area */}
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
          <Label htmlFor="meetingFile" className="cursor-pointer">
            <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <CloudUpload className="text-slate-600 text-xl" />
            </div>
            <p className="text-slate-700 font-medium">Drop audio files here or click to browse</p>
            <p className="text-slate-500 text-sm mt-1">Supports MP3, WAV, M4A, TXT, DOCX (max 50MB)</p>
          </Label>
          <Input
            id="meetingFile"
            type="file"
            accept="audio/*,.txt,.docx"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
        
        {/* Selected File Display */}
        {selectedFile && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-800 font-medium">{selectedFile.name}</p>
                <p className="text-blue-600 text-sm">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
              <Button 
                onClick={handleProcess}
                disabled={processMeetingMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {processMeetingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Process Meeting"
                )}
              </Button>
            </div>
          </div>
        )}
        
        {/* Processing Status */}
        {processMeetingMutation.isPending && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
              <div>
                <p className="text-blue-800 font-medium">Processing meeting notes...</p>
                <p className="text-blue-600 text-sm">Extracting tasks and scheduling reminders</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Extracted Tasks Preview */}
        {extractedTasks.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-slate-800 flex items-center">
              <CheckCircle2 className="text-green-600 mr-2" />
              Extracted Tasks ({extractedTasks.length})
            </h4>
            <div className="bg-slate-50 rounded-lg p-4 space-y-2">
              {extractedTasks.map((task, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">{task.title}</span>
                  <span className="text-xs text-slate-500">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
