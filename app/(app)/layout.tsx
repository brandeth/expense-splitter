import { AppShell } from "@/components/shell/app-shell";
import { getSampleGroups } from "@/lib/sample-data";

// Temporary: the sample groups stand in for the user's groups until the
// data-access layer lands in Phase 3.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const groups = getSampleGroups().map(({ id, name }) => ({ id, name }));
  return <AppShell groups={groups}>{children}</AppShell>;
}
