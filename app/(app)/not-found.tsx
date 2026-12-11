import Link from "next/link";
import { SearchX } from "lucide-react";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonStyles } from "@/components/ui/button";

/** A group, expense or page in the app that isn't there, or isn't yours. Shown inside the app shell. */
export default function AppNotFound() {
  return (
    <StatusMessage
      icon={SearchX}
      title="We couldn't find that"
      actions={
        <Link href="/groups" className={buttonStyles({ variant: "primary" })}>
          Back to your groups
        </Link>
      }
    >
      <p>It may have been deleted, or it belongs to another account. Your own groups are all on the overview.</p>
    </StatusMessage>
  );
}
