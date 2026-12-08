import {
  BedDouble,
  Car,
  Clapperboard,
  House,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Utensils,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { createElement } from "react";
import { cn } from "@/lib/cn";

/** The predefined categories (spec). Anything else is a custom category. */
const ICONS: Record<string, LucideIcon> = {
  "Food & Drink": Utensils,
  Transport: Car,
  Accommodation: BedDouble,
  Housing: House,
  Entertainment: Clapperboard,
  Shopping: ShoppingBag,
  Utilities: Zap,
  Groceries: ShoppingCart,
  Other: Tag,
};

export function categoryIcon(category: string): LucideIcon {
  return ICONS[category] ?? Tag;
}

/**
 * A subtle category indicator: an icon in a small tile. Decorative, since the
 * category name is given in text nearby (or in the expanded detail).
 */
export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-bg-secondary text-text-secondary",
        className,
      )}
    >
      {createElement(categoryIcon(category), { className: "size-4" })}
    </span>
  );
}
