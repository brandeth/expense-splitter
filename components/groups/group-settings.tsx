"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Info, Trash2, UserMinus, UserPlus } from "lucide-react";
import {
  addMemberAction,
  deleteGroupAction,
  removeMemberAction,
  updateDetailsAction,
  type ActionState,
  type DetailsState,
  type MemberState,
} from "@/app/(app)/groups/[groupId]/settings/actions";
import { Amount } from "@/components/ui/amount";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { useOnDone } from "@/components/ui/use-on-done";
import { isSettled } from "@/lib/domain/balances";
import { GROUP_DESCRIPTION_MAX, GROUP_NAME_MAX, MEMBER_NAME_MAX } from "@/lib/domain/group-input";
import { SUPPORTED_CURRENCIES } from "@/lib/money/currencies";
import { useFocusFirstError } from "@/components/ui/use-focus-first-error";
import { FormError } from "./form-error";
import { resilient } from "@/lib/action-failure";

function Submit({ children, pendingLabel, variant }: { children: React.ReactNode; pendingLabel: string; variant?: "primary" | "secondary" | "danger" }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} aria-disabled={pending}>
      {pending ? pendingLabel : children}
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Details
// ---------------------------------------------------------------------------

export function DetailsForm({
  groupId,
  name,
  description,
  currency,
  currencyLocked,
}: {
  groupId: string;
  name: string;
  description: string;
  currency: string;
  currencyLocked: boolean;
}) {
  const [state, action] = useActionState(resilient(updateDetailsAction.bind(null, groupId)), {} as DetailsState);
  const toast = useToast();
  useOnDone(state.done, () => toast({ title: "Group details saved", tone: "success" }));
  // "Discard changes" remounts the fields from the saved details and hides the
  // last result's values and errors.
  const [discarded, setDiscarded] = useState<DetailsState | null>(null);
  const [formKey, setFormKey] = useState(0);
  // The remount replaces the button that was pressed, so focus goes to its replacement.
  const discardRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (formKey > 0) discardRef.current?.focus();
  }, [formKey]);
  const shown = state === discarded ? ({} as DetailsState) : state;
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state, Boolean(shown.error || shown.fieldErrors));
  const values = shown.values;
  // React resets the form after every submit, and a <select> returns to its first
  // selected option, so the choice is kept in state and put back after each result.
  const [selected, setSelected] = useState(currency);
  const currencyRef = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (currencyRef.current) currencyRef.current.value = selected;
  }, [state, selected]);

  return (
    <form ref={formRef} key={formKey} action={action} noValidate className="flex flex-col gap-4">
      <FormError message={shown.error} />
      <TextField
        label="Group name"
        name="name"
        required
        maxLength={GROUP_NAME_MAX}
        defaultValue={values?.name ?? name}
        error={shown.fieldErrors?.name}
      />
      <TextAreaField
        label="Description"
        name="description"
        rows={2}
        maxLength={GROUP_DESCRIPTION_MAX}
        hint="Optional."
        defaultValue={values?.description ?? description}
        error={shown.fieldErrors?.description}
      />
      <SelectField
        label="Currency"
        name="currency"
        disabled={currencyLocked}
        ref={currencyRef}
        value={selected}
        onChange={(event) => setSelected(event.target.value)}
        hint={
          currencyLocked
            ? "Locked: the group has expenses or payments, and their stored exchange rates point at this currency."
            : "Balances are kept in this currency."
        }
        error={shown.fieldErrors?.currency}
      >
        {SUPPORTED_CURRENCIES.map((option) => (
          <option key={option.code} value={option.code}>
            {option.code} · {option.name}
          </option>
        ))}
      </SelectField>
      <div className="flex flex-wrap gap-3">
        <Submit pendingLabel="Saving…">Save details</Submit>
        <Button
          ref={discardRef}
          variant="secondary"
          onClick={() => {
            setDiscarded(state);
            setSelected(currency);
            setFormKey((n) => n + 1);
          }}
        >
          Discard changes
        </Button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Members
// ---------------------------------------------------------------------------

export type MemberRowData = {
  id: string;
  name: string;
  email: string | null;
  avatarColor: string;
  balance: number;
  isYou: boolean;
  hasAccount: boolean;
};

/**
 * The group's members with their balances: a table on wide screens, a list
 * below that, where five columns don't fit. Removing opens a confirmation.
 */
export function MemberList({
  groupId,
  members,
  currency,
  headingId,
}: {
  groupId: string;
  members: MemberRowData[];
  currency: string;
  /** The section heading, which takes focus after a removal. */
  headingId: string;
}) {
  // The dialog stays mounted while closed, so the native <dialog> returns focus to its trigger.
  const [removing, setRemoving] = useState<MemberRowData | null>(null);
  const [open, setOpen] = useState(false);
  // After a removal the trigger button is gone, so focus moves to the section heading instead.
  const focusHeading = useRef(false);
  useEffect(() => {
    // Runs after the Dialog's own effect has closed it (child effects run first),
    // so the page is no longer inert.
    if (!open && focusHeading.current) {
      focusHeading.current = false;
      const heading = document.getElementById(headingId);
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
  }, [open, headingId]);

  const remove = (member: MemberRowData) => {
    setRemoving(member);
    setOpen(true);
  };

  return (
    <>
      <div className="hidden xl:block">
        <table className="w-full text-sm" aria-labelledby={headingId}>
          <thead>
            <tr className="bg-bg-secondary text-left text-xs tracking-wide text-text-secondary uppercase">
              <th scope="col" className="rounded-l-md px-3 py-2.5 font-semibold">
                Member
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Email
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Note
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                Balance
              </th>
              <th scope="col" className="rounded-r-md px-3 py-2.5 text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {members.map((member) => {
              const note = removalBlocked(member);
              return (
                <tr key={member.id}>
                  <th scope="row" className="px-3 py-3 text-left font-medium">
                    <span className="flex items-center gap-3">
                      <Avatar name={member.name} color={member.avatarColor} />
                      <span className="min-w-0">
                        {member.name}
                        {member.isYou && <Badge className="ml-2">You</Badge>}
                      </span>
                    </span>
                  </th>
                  <td className="max-w-64 px-3 py-3 text-text-secondary">
                    <span className="block truncate" title={member.email ?? undefined}>
                      {member.email ?? "No email"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-text-secondary">
                    {note ?? (
                      <>
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">None</span>
                      </>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Amount minor={member.balance} currency={currency} variant="balance" className="font-semibold" />
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    {!member.isYou && (
                      <IconButton label={`Remove ${member.name}`} disabled={Boolean(note)} onClick={() => remove(member)}>
                        <UserMinus aria-hidden="true" />
                      </IconButton>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul aria-labelledby={headingId} className="flex flex-col divide-y divide-border-subtle xl:hidden">
        {members.map((member) => {
          const blocked = removalBlocked(member);
          return (
            <li key={member.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0">
              <Avatar name={member.name} color={member.avatarColor} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {member.name}
                  {member.isYou && <Badge className="ml-2">You</Badge>}
                </p>
                <p className="truncate text-xs text-text-secondary">
                  {member.email ?? "No email"}
                  {blocked && ` · ${blocked}`}
                </p>
              </div>
              <Amount minor={member.balance} currency={currency} variant="balance" className="text-sm font-semibold" />
              {!member.isYou && (
                <IconButton label={`Remove ${member.name}`} disabled={Boolean(blocked)} onClick={() => remove(member)}>
                  <UserMinus aria-hidden="true" />
                </IconButton>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-4 flex items-start gap-2 border-t border-border-subtle pt-4 text-sm text-text-secondary">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Members can leave once their balance is zero. Their past expenses stay in the history under their name.
      </p>
      {removing && (
        <RemoveMemberDialog
          key={removing.id}
          groupId={groupId}
          member={removing}
          open={open}
          onClose={() => setOpen(false)}
          onRemoved={() => {
            focusHeading.current = true;
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

/** Why this member can't be removed right now, shown next to their email. */
function removalBlocked(member: MemberRowData): string | null {
  if (member.isYou) return null;
  if (member.hasAccount) return "Has an account";
  if (!isSettled(member.balance)) return "Can leave once settled";
  return null;
}

function RemoveMemberDialog({
  groupId,
  member,
  open,
  onClose,
  onRemoved,
}: {
  groupId: string;
  member: MemberRowData;
  open: boolean;
  onClose: () => void;
  onRemoved: () => void;
}) {
  const [state, action] = useActionState(resilient(removeMemberAction.bind(null, groupId)), {} as ActionState);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state, Boolean(state.error));
  const toast = useToast();
  useOnDone(state.done, () => {
    toast({ title: `${member.name} left the group`, tone: "success" });
    onRemoved();
  });

  return (
    <Dialog open={open} onClose={onClose} title={`Remove ${member.name}?`} description="They'll no longer appear in new splits. Expenses they were part of stay as they are.">
      <form ref={formRef} action={action} className="flex flex-col gap-4">
        <input type="hidden" name="memberId" value={member.id} />
        <FormError message={state.error} />
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Submit variant="danger" pendingLabel="Removing…">
            Remove {member.name}
          </Submit>
        </div>
      </form>
    </Dialog>
  );
}

/**
 * "Add member" and its dialog. Used in the Members header and in Quick
 * actions; each opening starts with an empty form.
 */
export function AddMemberButton({
  groupId,
  full,
  variant = "secondary",
  className,
}: {
  groupId: string;
  /** The group has the most members it can have. */
  full: boolean;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  return (
    <>
      <Button
        variant={variant}
        className={className}
        disabled={full}
        title={full ? "This group has the most members it can have." : undefined}
        onClick={() => {
          setSession((n) => n + 1);
          setOpen(true);
        }}
      >
        <UserPlus aria-hidden="true" />
        Add member
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add a member"
        description="Only a name is needed. People without an email still take part in splits."
      >
        <AddMemberForm key={session} groupId={groupId} onCancel={() => setOpen(false)} onAdded={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function AddMemberForm({ groupId, onCancel, onAdded }: { groupId: string; onCancel: () => void; onAdded: () => void }) {
  const [state, action] = useActionState(resilient(addMemberAction.bind(null, groupId)), {} as MemberState);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state, Boolean(state.error || state.fieldErrors));
  const toast = useToast();
  const values = state.done ? undefined : state.values;
  useOnDone(state.done, () => {
    toast({ title: "Member added", tone: "success" });
    onAdded();
  });

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-4">
      <FormError message={state.error} />
      <TextField
        label="Name"
        name="name"
        required
        data-autofocus
        maxLength={MEMBER_NAME_MAX}
        defaultValue={values?.name}
        error={state.fieldErrors?.name}
      />
      <TextField
        label="Email (optional)"
        name="email"
        type="email"
        autoComplete="off"
        defaultValue={values?.email}
        error={state.fieldErrors?.email}
      />
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Submit pendingLabel="Adding…">Add member</Submit>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Danger zone
// ---------------------------------------------------------------------------

/**
 * "Delete group" and its confirmation. The danger zone card shows why it's
 * disabled, when it is, as its description.
 */
export function DeleteGroup({
  groupId,
  groupName,
  disabled,
  describedBy,
}: {
  groupId: string;
  groupName: string;
  disabled: boolean;
  /** Id of the text that explains the action, or why it isn't available. */
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(resilient(deleteGroupAction.bind(null, groupId)), {} as ActionState);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state, Boolean(state.error));

  return (
    <>
      <Button variant="danger-outline" disabled={disabled} aria-describedby={describedBy} onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
        Delete group
      </Button>
      <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title={`Delete ${groupName}?`}
          description="Every expense, split and payment in it is deleted too. This can't be undone."
        >
          <form ref={formRef} action={action} className="flex flex-col gap-4">
            <FormError message={state.error} />
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Submit variant="danger" pendingLabel="Deleting…">
                Delete group
              </Submit>
            </div>
          </form>
        </Dialog>
    </>
  );
}
