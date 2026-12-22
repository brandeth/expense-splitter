"use client";

import { createContext, Fragment, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "./button";
import { Dialog } from "./dialog";

type LeaveGuardValue = {
  /** Whether leaving now would lose something. */
  setDirty: (dirty: boolean) => void;
  /** Asks before `resume` runs. Returns false when there's nothing to lose, so the caller can carry on. */
  ask: (resume: () => void) => boolean;
  /** The work was saved: leave without asking, and start fresh next time. */
  finish: () => void;
};

// The Navigation API: just what's used here, since TypeScript's DOM types don't have it yet.
type NavigateEvent = Event & { navigationType: string; destination: { key: string } };
type Navigation = {
  traverseTo: (key: string) => unknown;
  addEventListener: (type: "navigate", listener: (event: NavigateEvent) => void) => void;
  removeEventListener: (type: "navigate", listener: (event: NavigateEvent) => void) => void;
};

const LeaveGuardContext = createContext<LeaveGuardValue | null>(null);

/**
 * Asks before unsaved changes are lost. Wrap a page's form and the links that
 * leave it: the form reports changes with `useUnsavedChanges`, and links use
 * `GuardedLink`. It also covers the browser's own Back (button or swipe) where
 * the Navigation API lets a page cancel it, and closing or reloading the tab,
 * where the browser shows its own message.
 *
 * Next keeps recent pages mounted but hidden, state included, so a discarded or
 * saved form would still hold its old text on the next visit. Once the page is
 * hidden, its contents get a new key and start fresh.
 */
export function LeaveGuard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const [dirty, setDirty] = useState(false);
  const [resume, setResume] = useState<(() => void) | null>(null);
  const [version, setVersion] = useState(0);
  // Set once leaving is settled, so the listeners below let it through.
  const leaving = useRef(false);

  useLayoutEffect(
    () => () => {
      if (!leaving.current) return;
      leaving.current = false;
      setDirty(false);
      setVersion((current) => current + 1);
    },
    [],
  );

  useEffect(() => {
    if (!dirty) return;

    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (!leaving.current) event.preventDefault();
    }
    // Back and forward. Browsers only let a page cancel these after someone has used it, and not
    // twice in a row, so nobody can be trapped here.
    // Undefined in browsers without it.
    const { navigation } = window as Window & { navigation?: Navigation };
    function onNavigate(event: NavigateEvent) {
      if (leaving.current || event.navigationType !== "traverse" || !event.cancelable) return;
      event.preventDefault();
      const { key } = event.destination;
      setResume(() => () => navigation?.traverseTo(key));
    }

    window.addEventListener("beforeunload", onBeforeUnload);
    navigation?.addEventListener("navigate", onNavigate);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      navigation?.removeEventListener("navigate", onNavigate);
    };
  }, [dirty]);

  const ask = useCallback(
    (next: () => void) => {
      if (!dirty || leaving.current) return false;
      setResume(() => next);
      return true;
    },
    [dirty],
  );
  const finish = useCallback(() => {
    leaving.current = true;
  }, []);
  const value = useMemo(() => ({ setDirty, ask, finish }), [ask, finish]);

  return (
    <LeaveGuardContext value={value}>
      <Fragment key={version}>{children}</Fragment>
      <Dialog open={resume !== null} onClose={() => setResume(null)} title={title} description={description}>
        <div className="flex flex-wrap justify-end gap-2">
          <Button data-autofocus variant="secondary" onClick={() => setResume(null)}>
            Keep editing
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              leaving.current = true;
              setResume(null);
              resume?.();
            }}
          >
            Discard
          </Button>
        </div>
      </Dialog>
    </LeaveGuardContext>
  );
}

function useLeaveGuard(): LeaveGuardValue {
  const value = useContext(LeaveGuardContext);
  if (!value) throw new Error("Render this inside <LeaveGuard>");
  return value;
}

/** Tells the surrounding LeaveGuard whether there are unsaved changes. Returns `finish`, to call after saving. */
export function useUnsavedChanges(dirty: boolean): () => void {
  const { setDirty, finish } = useLeaveGuard();
  useEffect(() => setDirty(dirty), [dirty, setDirty]);
  return finish;
}

/** A link that asks first when there are unsaved changes. */
export function GuardedLink({ href, ...props }: Omit<React.ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const router = useRouter();
  const { ask } = useLeaveGuard();
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        if (ask(() => router.push(href))) event.preventDefault();
      }}
      {...props}
    />
  );
}
