"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import {
  filterQuery,
  isFiltering,
  NO_FILTER,
  type ActivityFilter,
  type DatePreset,
  type FilterChip,
  type MemberRole,
} from "@/lib/domain/filters";

const ROLE_LABELS: Record<MemberRole, string> = {
  either: "Paid or included",
  paid: "Paid",
  included: "Included",
};

/**
 * Filters for the group's activity: category, date range and member, which
 * combine. They live in the URL, so Back and shared links keep them; each
 * change replaces the URL and the server sends the filtered list. Active
 * filters show as removable chips, and the count is announced.
 */
export function ActivityFilters({
  basePath,
  filter,
  categories,
  members,
  presets,
  chips,
  shown,
  total,
  paymentsHidden,
}: {
  /** The group page, without a query string. */
  basePath: string;
  filter: ActivityFilter;
  categories: string[];
  members: Array<{ id: string; label: string }>;
  presets: DatePreset[];
  /** The active filters in words, one chip each, in the order category, date, member. */
  chips: FilterChip[];
  /** Matching expenses, and all of the group's expenses. */
  shown: number;
  total: number;
  /** Payments have no category, so a category filter hides them. */
  paymentsHidden: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Shows the new choice straight away while the filtered list loads.
  const [current, setCurrent] = useOptimistic(filter);
  const [customRange, setCustomRange] = useState(false);

  function apply(next: ActivityFilter) {
    startTransition(() => {
      setCurrent(next);
      router.replace(`${basePath}${filterQuery(next)}`, { scroll: false });
    });
  }

  const preset = presets.find((p) => p.from === current.from && p.to === current.to);
  const hasRange = Boolean(current.from || current.to);
  const dateValue = customRange || (hasRange && !preset) ? "custom" : preset ? preset.from : "any";

  function remove(key: FilterChip["key"]) {
    if (key === "category") apply({ ...current, category: null });
    if (key === "date") {
      setCustomRange(false);
      apply({ ...current, from: null, to: null });
    }
    if (key === "member") apply({ ...current, member: null, role: "either" });
  }

  return (
    <search aria-label="Filter activity" className={cn("px-1 pb-3 transition-opacity", pending && "opacity-70")}>
      {/*
        On phones the row scrolls sideways rather than stacking into a tall block; wider screens wrap.
        `relative` keeps the visually hidden (absolutely positioned) labels inside the scrolling row.
      */}
      <div className="relative -mx-1 flex items-start gap-2 overflow-x-auto px-1 pt-0.5 pb-1 sm:flex-wrap sm:overflow-visible">
        <SelectField
          label="Category"
          labelClassName="sr-only"
          className="shrink-0"
          value={current.category ?? ""}
          onChange={(event) => apply({ ...current, category: event.target.value || null })}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Date"
          labelClassName="sr-only"
          className="shrink-0"
          value={dateValue}
          onChange={(event) => {
            const value = event.target.value;
            if (value === "custom") {
              setCustomRange(true);
              return;
            }
            setCustomRange(false);
            const chosen = presets.find((p) => p.from === value);
            apply({ ...current, from: chosen?.from ?? null, to: chosen?.to ?? null });
          }}
        >
          <option value="any">Any time</option>
          {presets.map((p) => (
            <option key={p.from} value={p.from}>
              {p.label}
            </option>
          ))}
          <option value="custom">Custom range…</option>
        </SelectField>

        <SelectField
          label="Member"
          labelClassName="sr-only"
          className="shrink-0"
          value={current.member ?? ""}
          onChange={(event) => apply({ ...current, member: event.target.value || null })}
        >
          <option value="">Anyone</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.label}
            </option>
          ))}
        </SelectField>

        {current.member && (
          <SelectField
            label="How they took part"
            labelClassName="sr-only"
            className="shrink-0"
            value={current.role}
            onChange={(event) => apply({ ...current, role: event.target.value as MemberRole })}
          >
            {(Object.keys(ROLE_LABELS) as MemberRole[]).map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </SelectField>
        )}
      </div>

      {dateValue === "custom" && (
        <div className="mt-2 grid max-w-md grid-cols-2 gap-3">
          <TextField
            label="From"
            type="date"
            value={current.from ?? ""}
            max={current.to ?? undefined}
            onChange={(event) => apply({ ...current, from: event.target.value || null })}
          />
          <TextField
            label="To"
            type="date"
            value={current.to ?? ""}
            min={current.from ?? undefined}
            onChange={(event) => apply({ ...current, to: event.target.value || null })}
          />
        </div>
      )}

      {/* Announced, so changing a filter says what it did. */}
      <div aria-live="polite" className="mt-2">
        {isFiltering(filter) && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-text-secondary">
              Showing <span className="figures text-text-primary">{shown}</span> of{" "}
              <span className="figures">{total}</span> {total === 1 ? "expense" : "expenses"}
              {paymentsHidden && <>. Payments are hidden while filtering by category</>}.
            </p>
            <ul className="flex flex-wrap gap-1.5" aria-label="Active filters">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={() => remove(chip.key)}
                    aria-label={`Remove filter: ${chip.label}`}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-surface py-0.5 pr-2 pl-3 text-sm transition-colors hover:border-text-tertiary pointer-coarse:min-h-11"
                  >
                    {chip.label}
                    <X aria-hidden="true" className="size-3.5 text-text-secondary" />
                  </button>
                </li>
              ))}
            </ul>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCustomRange(false);
                apply(NO_FILTER);
              }}
            >
              Clear all
            </Button>
          </div>
        )}
      </div>
    </search>
  );
}
