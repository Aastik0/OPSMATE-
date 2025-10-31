import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, MicOff, Bot, Volume2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSpeechRecognition } from "@/hooks/use-speech";
import { apiRequest } from "@/lib/queryClient";

export default function VoiceAssistant() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<Array<{ type: 'user' | 'assistant'; content: string }>>([
    { type: 'assistant', content: "Hi! I'm your AI assistant. How can I help you today?" }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported
  } = useSpeechRecognition();

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/voice-chat", { 
        message,
        isVoiceQuery: true
      });
      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage = data.response;
      setMessages(prev => [...prev, 
        { type: 'assistant', content: assistantMessage }
      ]);
      
      // Text-to-speech for the response
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(assistantMessage);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
      }
      
      setIsProcessing(false);
    },
    onError: (error: any) => {
      toast({
        title: "Assistant Error",
        description: error.message || "Failed to process your request.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  });

  // Process transcript when speech recognition stops
  useEffect(() => {
    if (!isListening && transcript && transcript.trim()) {
      setMessages(prev => [...prev, { type: 'user', content: transcript }]);
      setIsProcessing(true);
      chatMutation.mutate(transcript);
    }
  }, [isListening, transcript]);

  const handleVoiceToggle = () => {
    if (!isSupported) {
      toast({
        title: "Speech Recognition Not Supported",
        description: "Your browser doesn't support speech recognition. Please try a different browser.",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      stopListening();
    } else {
      setIsExpanded(true);
      startListening();
    }
  };

  const handleManualInput = (input: string) => {
    if (input.trim()) {
      setMessages(prev => [...prev, { type: 'user', content: input }]);
      setIsProcessing(true);
      chatMutation.mutate(input);
    }
  };

  // Auto-close if no activity
  useEffect(() => {
    if (isExpanded && !isListening && !isProcessing) {
      const timer = setTimeout(() => {
        setIsExpanded(false);
      }, 10000); // Close after 10 seconds of inactivity
      
      return () => clearTimeout(timer);
    }
  }, [isExpanded, isListening, isProcessing]);

  return (
    <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex items-center space-x-4">
        {/* Chat Bubble */}
        {isExpanded && (
          <Card className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md animate-in slide-in-from-bottom-2">
            <CardContent className="p-4">
              <div className="max-h-64 overflow-y-auto space-y-3 mb-4">
                {messages.slice(-3).map((message, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.type === 'assistant' 
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600' 
                        : 'bg-slate-200'
                    }`}>
                      {message.type === 'assistant' ? (
                        <Bot className="text-white text-sm" />
                      ) : (
                        <div className="w-4 h-4 bg-slate-600 rounded-full" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-800">{message.content}</p>
                    </div>
                  </div>
                ))}
                
                {/* Processing indicator */}
                {(isProcessing || isListening) && (
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <Bot className="text-white text-sm" />
                    </div>
                    <div className="flex-1">
                      {isListening ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          <span className="text-sm text-slate-600">Listening...</span>
                          {transcript && <span className="text-sm text-blue-600 italic">"{transcript}"</span>}
                        </div>
                      ) : isProcessing ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                          <span className="text-sm text-slate-600">Processing...</span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick action buttons */}
              <div className="flex space-x-2 text-xs">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleManualInput("What tasks do I have due today?")}
                  className="text-slate-600"
                >
                  Today's Tasks
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleManualInput("Show me my productivity summary")}
                  className="text-slate-600"
                >
                  Productivity
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Voice Button */}
        <Button 
          onClick={handleVoiceToggle}
          className={`w-16 h-16 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 ${
            isListening 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-gradient-to-r from-blue-500 to-purple-600'
          }`}
        >
          {isListening ? (
            <MicOff className="text-white text-xl" />
          ) : (
            <Mic className="text-white text-xl" />
          )}
        </Button>
      </div>
    </div>
  );
}
