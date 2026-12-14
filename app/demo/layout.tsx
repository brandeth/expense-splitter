import { PreviewShell } from "@/components/demo/preview-shell";

/** The read-only preview (/demo): the sample groups with no sign-in. See lib/preview.ts. */
export default function DemoLayout({ children }: LayoutProps<"/demo">) {
  return <PreviewShell>{children}</PreviewShell>;
}
