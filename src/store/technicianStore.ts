import { create } from "zustand";

export interface Message {
  id: string | number;
  role: "user" | "assistant";
  content: string;
}

export interface Cause {
  id: number;
  name: string;
  probability: number;
  status: "increasing" | "stable" | "decreasing" | "eliminated" | "active";
}

interface TechnicianState {
  messages: Message[];
  currentProduct: string;
  productId: string;
  language: string;
  diagnostics: Cause[];
  flowSteps: any[];
  addMessage: (msg: Message) => void;
  updateLastMessage: (content: string) => void;
  setProduct: (product: string) => void;
  setProductId: (id: string) => void;
  setLanguage: (lang: string) => void;
  setDiagnostics: (causes: Cause[]) => void;
  setFlowSteps: (steps: any[]) => void;
}

export const useTechnicianStore = create<TechnicianState>((set) => ({
  messages: [
    {
      id: 1,
      role: "assistant",
      content: "Hello! I am your AI Technician. What product are you having issues with today?",
    }
  ],
  currentProduct: "Unknown",
  productId: "",
  language: "English",
  diagnostics: [],
  flowSteps: [
    { id: 1, title: "Awaiting Input", description: "Describe your issue", status: "active" }
  ],
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  updateLastMessage: (content) => set((state) => {
    const newMessages = [...state.messages];
    if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === "assistant") {
      newMessages[newMessages.length - 1].content += content;
    }
    return { messages: newMessages };
  }),
  setProduct: (product) => set({ currentProduct: product }),
  setProductId: (id) => set({ productId: id }),
  setLanguage: (lang) => set({ language: lang }),
  setDiagnostics: (causes) => set({ diagnostics: causes }),
  setFlowSteps: (steps) => set({ flowSteps: steps })
}));

