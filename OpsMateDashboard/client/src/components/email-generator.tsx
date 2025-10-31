import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Copy, Download, Mail, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function EmailGenerator() {
  const [prompt, setPrompt] = useState("");
  const [generatedEmail, setGeneratedEmail] = useState("");
  const { toast } = useToast();

  const generateEmailMutation = useMutation({
    mutationFn: async (emailPrompt: string) => {
      const response = await apiRequest("POST", "/api/generate-email", { prompt: emailPrompt });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedEmail(data.generatedEmail);
      toast({
        title: "Email Generated",
        description: "Your email has been generated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate email. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt Required",
        description: "Please enter an email prompt before generating.",
        variant: "destructive",
      });
      return;
    }
    generateEmailMutation.mutate(prompt);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedEmail);
      toast({
        title: "Copied!",
        description: "Email content copied to clipboard.",
      });
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy email content.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedEmail], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-email.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Downloaded!",
      description: "Email content downloaded successfully.",
    });
  };

  return (
    <Card className="border border-slate-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-slate-800">Email Generator</CardTitle>
            <p className="text-slate-500 text-sm">Generate professional emails with AI</p>
          </div>
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Mail className="text-blue-600" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="emailPrompt" className="text-sm font-medium text-slate-700">Email Prompt</Label>
          <Textarea
            id="emailPrompt"
            placeholder="Enter your email requirements (e.g., 'Write a follow-up email to a potential client about our meeting yesterday')"
            className="mt-2 h-32 resize-none"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>
        
        <div className="flex items-center space-x-3">
          <Button 
            onClick={handleGenerate} 
            disabled={generateEmailMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {generateEmailMutation.isPending ? "Generating..." : "Generate Email"}
          </Button>
          <div className="text-sm text-slate-500">
            {generateEmailMutation.isPending ? "Generating your email..." : "Ready to generate"}
          </div>
        </div>
        
        {/* Generated Email Output */}
        {generatedEmail && (
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-slate-800">Generated Email</h4>
              <div className="flex space-x-2">
                <Button size="sm" variant="ghost" onClick={handleCopy} title="Copy to clipboard">
                  <Copy className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={handleDownload} title="Download as text">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="text-sm text-slate-700 whitespace-pre-wrap">
              {generatedEmail}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
