"use client";

import { ChatPane } from "@/components/technician/ChatPane";
import { DiagnosticFlowPane } from "@/components/technician/DiagnosticFlowPane";
import { ProbabilityEnginePane } from "@/components/technician/ProbabilityEnginePane";

export default function TechnicianPage() {
  return (
    <div className="h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] w-full overflow-hidden flex flex-col md:flex-row">
      <div className="flex-1 min-w-[300px] border-b md:border-b-0 md:border-r border-white/10">
        <ChatPane />
      </div>
      <div className="flex-[1.2] min-w-[300px] border-b md:border-b-0 md:border-r border-white/10 hidden md:block">
        <DiagnosticFlowPane />
      </div>
      <div className="flex-1 min-w-[300px] hidden lg:block">
        <ProbabilityEnginePane />
      </div>
    </div>
  );
}
