"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Pencil, Plus, Tag } from "lucide-react";
import {
  addCategoryAction,
  deleteCategoryAction,
  renameCategoryAction,
  type CategoryState,
} from "@/app/(app)/groups/[groupId]/settings/actions";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import { TextField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { useFocusFirstError } from "@/components/ui/use-focus-first-error";
import { useOnDone } from "@/components/ui/use-on-done";
import { CATEGORY_MAX } from "@/lib/domain/categories";
import { resilient } from "@/lib/action-failure";

export type CategoryRowData = { id: string; name: string; expenseCount: number };

function expenses(count: number) {
  return `${count} ${count === 1 ? "expense" : "expenses"}`;
}

/**
 * The group's custom categories: add, rename (its expenses follow) and delete
 * (its expenses move to Other). The predefined nine can't be changed.
 */
export function CategorySettings({
  groupId,
  categories,
  headingId,
}: {
  groupId: string;
  categories: CategoryRowData[];
  /** The card's heading, where focus goes after a delete. */
  headingId: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      <AddCategoryForm groupId={groupId} />
      {categories.length === 0 ? (
        <p className="text-sm text-text-secondary">
          No custom categories yet. Add one here, or choose &ldquo;New category…&rdquo; when adding an expense.
        </p>
      ) : (
        <ul className="divide-y divide-border-subtle rounded-md border border-border-subtle">
          {categories.map((category) => (
            <CategoryRow key={category.id} groupId={groupId} category={category} headingId={headingId} />
          ))}
        </ul>
      )}
    </div>
  );
}

function AddCategoryForm({ groupId }: { groupId: string }) {
  const [state, formAction, pending] = useActionState<CategoryState, FormData>(resilient(addCategoryAction.bind(null, groupId)), {});
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state, Boolean(state.error));
  const [name, setName] = useState("");
  const toast = useToast();

  useOnDone(state.done, () => {
    toast({ tone: "success", title: "Category added", description: state.name });
    setName("");
  });

  return (
    <form
      ref={formRef}
      noValidate
      className="flex items-start gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
    >
      <TextField
        label="New category"
        labelClassName="sr-only"
        name="name"
        placeholder="New category, like Coffee"
        autoComplete="off"
        maxLength={CATEGORY_MAX}
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={state.error}
        className="min-w-0 flex-1"
      />
      <Button type="submit" variant="secondary" disabled={pending} aria-disabled={pending}>
        <Plus aria-hidden="true" />
        Add
      </Button>
    </form>
  );
}

function CategoryRow({ groupId, category, headingId }: { groupId: string; category: CategoryRowData; headingId: string }) {
  const [editing, setEditing] = useState(false);
  const renameButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  useEffect(() => {
    if (editing || !returnFocus.current) return;
    returnFocus.current = false;
    renameButton.current?.focus();
  }, [editing]);

  function close() {
    returnFocus.current = true;
    setEditing(false);
  }

  return (
    <li className="px-3 py-2.5">
      {editing ? (
        <RenameForm groupId={groupId} category={category} onDone={close} />
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Tag aria-hidden="true" className="size-4 shrink-0 text-text-secondary" />
          <span className="min-w-0 flex-1 font-medium break-words">{category.name}</span>
          <span className="figures text-xs text-text-secondary">{expenses(category.expenseCount)}</span>
          <div className="flex gap-1">
            <Button
              ref={renameButton}
              variant="ghost"
              size="sm"
              aria-label={`Rename ${category.name}`}
              onClick={() => setEditing(true)}
            >
              <Pencil aria-hidden="true" />
              Rename
            </Button>
            <ConfirmDeleteButton
              label={`Delete ${category.name}`}
              title={`Delete “${category.name}”?`}
              description={
                category.expenseCount > 0
                  ? `${category.expenseCount === 1 ? "Its expense" : `Its ${expenses(category.expenseCount)}`} will move to Other. This can't be undone.`
                  : "No expenses use it. This can't be undone."
              }
              confirmLabel="Delete category"
              done={{ title: "Category deleted", description: category.name }}
              focusAfterId={headingId}
              onConfirm={() => deleteCategoryAction(groupId, category.id)}
            />
          </div>
        </div>
      )}
    </li>
  );
}

function RenameForm({ groupId, category, onDone }: { groupId: string; category: CategoryRowData; onDone: () => void }) {
  const [state, formAction, pending] = useActionState<CategoryState, FormData>(
    resilient(renameCategoryAction.bind(null, groupId, category.id)),
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state, Boolean(state.error));
  const [name, setName] = useState(category.name);
  // The refreshed page passes the new name in with the result, so compare with the name the form opened with.
  const [original] = useState(category.name);
  const toast = useToast();

  useOnDone(state.done, () => {
    if (state.name !== original) {
      toast({ tone: "success", title: "Category renamed", description: `${original} is now ${state.name}.` });
    }
    onDone();
  });

  return (
    <form
      ref={formRef}
      noValidate
      className="flex flex-wrap items-start gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onDone();
      }}
    >
      <TextField
        label={`New name for ${category.name}`}
        labelClassName="sr-only"
        name="name"
        autoComplete="off"
        autoFocus
        maxLength={CATEGORY_MAX}
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={state.error}
        hint={
          category.expenseCount === 1
            ? "Its expense follows the new name."
            : category.expenseCount > 1
              ? `Its ${expenses(category.expenseCount)} follow the new name.`
              : undefined
        }
        className="min-w-0 flex-1 basis-48"
      />
      <div className="flex gap-2">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending} aria-disabled={pending}>
          Save
        </Button>
      </div>
    </form>
  );
}
