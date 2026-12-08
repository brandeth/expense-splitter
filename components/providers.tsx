"use client";

import { LucideProvider } from "lucide-react";
import { ToastProvider } from "@/components/ui/toast";

/** App-wide client providers. Brand kit: Lucide stroke 1.5-1.8. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LucideProvider strokeWidth={1.75}>
      <ToastProvider>{children}</ToastProvider>
    </LucideProvider>
  );
}
