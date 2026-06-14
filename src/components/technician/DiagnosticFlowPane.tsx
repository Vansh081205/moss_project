"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTechnicianStore } from "@/store/technicianStore";

export function DiagnosticFlowPane() {
  const { flowSteps } = useTechnicianStore();

  return (
    <div className="flex flex-col h-full bg-background border-r border-white/5">
      <div className="p-4 border-b border-white/5 sticky top-0 z-10 bg-background/90 backdrop-blur-md">
        <h2 className="font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-primary" />
          Diagnostic Flow
        </h2>
        <p className="text-xs text-muted-foreground">Reasoning path & elimination</p>
      </div>
      
      <ScrollArea className="flex-1 p-6">
        <div className="relative">
          {/* Connecting Line */}
          <div className="absolute left-[15px] top-4 bottom-8 w-0.5 bg-white/10" />
          
          <div className="space-y-8 relative">
            {flowSteps.map((step, idx) => (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex gap-4 relative"
              >
                <div className="relative z-10 bg-background pt-1">
                  {step.status === "completed" && (
                    <CheckCircle2 className="h-8 w-8 text-primary" />
                  )}
                  {step.status === "active" && (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }} 
                      transition={{ repeat: Infinity, duration: 2 }}
                    >
                      <Circle className="h-8 w-8 text-blue-400 fill-blue-400/20" />
                    </motion.div>
                  )}
                  {step.status === "pending" && (
                    <Circle className="h-8 w-8 text-muted-foreground/30" />
                  )}
                </div>
                
                <div className={`flex-1 ${step.status === "pending" ? "opacity-50" : ""}`}>
                  <h3 className={`font-medium ${step.status === "active" ? "text-blue-400" : ""}`}>
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {step.description}
                  </p>
                  
                  {step.status === "active" && (
                    <div className="mt-3 p-3 bg-card border border-white/10 rounded-lg shadow-lg">
                      <p className="text-xs font-medium mb-2">Processing...</p>
                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-blue-400 rounded-full"
                          initial={{ width: "0%" }}
                          animate={{ width: "60%" }}
                          transition={{ duration: 1 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
