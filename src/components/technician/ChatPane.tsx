"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Mic, Image as ImageIcon, Sparkles, Languages, Volume2, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTechnicianStore } from "@/store/technicianStore";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export function ChatPane() {
  const { 
    messages, addMessage, updateLastMessage, currentProduct, productId,
    language, setLanguage, setProduct, setProductId, setDiagnostics, setFlowSteps 
  } = useTechnicianStore();

  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzedFeedback, setAnalyzedFeedback] = useState<any>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async (customText?: string) => {
    const userMsg = customText || input;
    if (!userMsg.trim() && !selectedImage) return;

    setInput("");
    addMessage({ id: Date.now(), role: "user", content: userMsg });

    setFlowSteps([
      { id: Date.now() + 1, title: "Analyzing Input", description: `Processing symptoms in ${language}...`, status: "completed" },
      { id: Date.now() + 2, title: "Knowledge Retrieval", description: "Searching manuals and DB twins...", status: "active" },
      { id: Date.now() + 3, title: "Reasoning Engine", description: "Calculating probabilities...", status: "pending" }
    ]);

    addMessage({ id: Date.now() + 1, role: "assistant", content: "" });

    try {
      const response = await fetch("/api/technician/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: [...messages, { role: "user", content: userMsg }],
          language,
          productId
        }),
      });

      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const parsed = JSON.parse(line.slice(6));
              if (parsed.type === "message") {
                updateLastMessage(parsed.data);
              } else if (parsed.type === "diagnostics") {
                setDiagnostics(parsed.data);
                setFlowSteps([
                  { id: Date.now() + 1, title: "Analyzing Input", description: "Symptom extracted", status: "completed" },
                  { id: Date.now() + 2, title: "Knowledge Retrieval", description: "Scanned linked manuals", status: "completed" },
                  { id: Date.now() + 3, title: "Reasoning Engine", description: "Updated probabilities", status: "completed" }
                ]);
              } else if (parsed.type === "knowledge") {
                setFlowSteps([
                  { id: Date.now() + 1, title: "Analyzing Input", description: "Symptom extracted", status: "completed" },
                  { id: Date.now() + 2, title: "Knowledge Retrieval", description: "Scanned linked manuals", status: "completed" },
                  { id: Date.now() + 3, title: "Reasoning Engine", description: "Refining causes...", status: "active" }
                ]);
              } else if (parsed.type === "product") {
                setProduct(parsed.data);
              }
            } catch (e) {
              console.error("Parse error", e);
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
      updateLastMessage("Sorry, I encountered an error. Please try again.");
    }
  };

  const handleMicClick = async () => {
    if (isRecording) {
      setIsRecording(false);
      // Simulate speaking transcription
      const simulatedText = "The electric scooter horn is completely dead when I press the button.";
      handleSend(simulatedText);
    } else {
      setIsRecording(true);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzingImage(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setSelectedImage(base64);
      
      try {
        const res = await fetch("/api/technician/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64, productId })
        });
        if (res.ok) {
          const data = await res.json();
          setAnalyzedFeedback(data);
          
          // Add system diagnostic log to chat
          addMessage({
            id: Date.now(),
            role: "assistant",
            content: `📷 [Visual Analyzer]: Component detected: **${data.component}** (Confidence: ${data.confidence}%)\n\nIssue: *${data.issue}*\n\nSuggested Action: ${data.suggestedFix}`
          });

          // Pushes to probability engine
          setDiagnostics([
            { id: 1, name: data.issue, probability: data.confidence, status: "active" },
            { id: 2, name: "General Wiring harness defect", probability: Math.max(5, 100 - data.confidence), status: "stable" }
          ]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsAnalyzingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col h-full bg-card/30 border-r border-white/5 relative">
      {/* Header bar */}
      <div className="p-4 border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-sm flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            AI Technician Twin
          </h2>
          <p className="text-xs text-muted-foreground">Active Model: {currentProduct}</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Languages className="h-4 w-4 text-muted-foreground" />
          <Select value={language} onValueChange={(val) => setLanguage(val || "English")}>
            <SelectTrigger className="w-[100px] h-8 text-xs bg-background/50 border-white/10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Hindi">हिन्दी</SelectItem>
              <SelectItem value="Punjabi">ਪੰਜਾਬੀ</SelectItem>
              <SelectItem value="Tamil">தமிழ்</SelectItem>
              <SelectItem value="Bengali">বাংলা</SelectItem>
              <SelectItem value="Marathi">मराठी</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              <Avatar className="h-8 w-8 mt-1 border border-white/5">
                <AvatarFallback className={msg.role === "assistant" ? "bg-primary/20 text-primary" : "bg-zinc-800 text-zinc-300"}>
                  {msg.role === "assistant" ? "AI" : "U"}
                </AvatarFallback>
              </Avatar>
              <div className={`rounded-2xl p-3 max-w-[85%] border shadow-sm ${
                msg.role === "user" 
                  ? "bg-primary text-primary-foreground border-primary/20 rounded-tr-sm" 
                  : "bg-card/80 border-white/5 rounded-tl-sm text-foreground"
              }`}>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}

          {/* Visual highlight feedback */}
          {selectedImage && analyzedFeedback && (
            <div className="flex gap-3">
              <Avatar className="h-8 w-8 mt-1 border border-white/5">
                <AvatarFallback className="bg-primary/20 text-primary">AI</AvatarFallback>
              </Avatar>
              <div className="rounded-2xl p-4 bg-card/85 border border-white/10 max-w-[85%] rounded-tl-sm space-y-4 shadow-lg">
                <h4 className="font-semibold text-xs text-primary flex items-center gap-1.5">
                  <Volume2 className="h-4 w-4" /> Visual Analysis Overlay
                </h4>
                <div className="relative border border-white/10 rounded-xl overflow-hidden max-w-[280px]">
                  <img src={selectedImage} alt="Annotated upload" className="w-full object-cover" />
                  
                  {/* Overlay Boxes */}
                  {analyzedFeedback.annotations?.map((box: any, i: number) => (
                    <div 
                      key={i}
                      className="absolute border-2 border-red-500 bg-red-500/20 flex items-center justify-center cursor-help group"
                      style={{ 
                        left: `${box.x}%`, 
                        top: `${box.y}%`, 
                        width: `${box.width}%`, 
                        height: `${box.height}%` 
                      }}
                    >
                      <span className="opacity-0 group-hover:opacity-100 absolute -bottom-6 bg-black text-[9px] text-white px-1 py-0.5 rounded whitespace-nowrap z-20 transition-opacity">
                        {box.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary" className="text-[10px]">Component: {analyzedFeedback.component}</Badge>
                </div>
              </div>
            </div>
          )}

          {isAnalyzingImage && (
            <div className="flex gap-3">
              <Avatar className="h-8 w-8 mt-1">
                <AvatarFallback className="bg-primary/20 text-primary">AI</AvatarFallback>
              </Avatar>
              <div className="rounded-2xl p-3 bg-muted rounded-tl-sm text-sm text-muted-foreground">
                Analyzing uploaded component image details...
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input bar */}
      <div className="p-4 bg-background/50 backdrop-blur-md border-t border-white/5 space-y-4">
        {isRecording && (
          <div className="flex items-center gap-3 p-3 bg-primary/10 border border-primary/20 rounded-xl text-primary text-xs">
            <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
            <span>Voice mode active... listening to your question hands-free. Click mic again to send.</span>
          </div>
        )}

        <div className="flex items-end gap-2 relative">
          <div className="absolute left-2 bottom-2 flex items-center gap-1">
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
            />
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => fileInputRef.current?.click()} 
              className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-white/5"
            >
              <ImageIcon className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleMicClick}
              className={`h-8 w-8 hover:bg-white/5 ${isRecording ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Mic className="h-4 w-4" />
            </Button>
          </div>
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={isRecording ? "Speaking transcription..." : "Ask AI Technician..."} 
            className="pl-20 pr-12 py-6 bg-background/50 border-white/10 rounded-xl text-sm"
            disabled={isRecording}
          />
          <Button 
            size="icon" 
            className="absolute right-2 bottom-1.5 h-9 w-9 rounded-lg bg-primary hover:bg-primary/90"
            onClick={() => handleSend()}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
