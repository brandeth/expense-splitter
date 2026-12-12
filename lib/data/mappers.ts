import type { CustomCategory, Expense, Group, Member, RecurringFrequency, Settlement, SplitType } from "@/lib/domain/types";

/**
 * Pure conversions between database rows and domain types. No Supabase client
 * here, so they're unit-tested without a database.
 */

// ---------------------------------------------------------------------------
// Rows, as selected by lib/data/groups.ts
// ---------------------------------------------------------------------------

export type MemberRow = {
  id: string;
  user_id: string | null;
  name: string;
  email: string | null;
  avatar_color: string;
  position: number;
  removed_at?: string | null;
};

export type SplitRow = {
  member_id: string;
  amount: number;
  shares: number | null;
  percentage: number | null;
};

export type ExpenseRow = {
  id: string;
  description: string;
  amount: number;
  currency: string;
  exchange_rate: number;
  exchange_rate_overridden: boolean;
  paid_by: string;
  split_type: string;
  spent_at: string;
  category: string;
  notes: string | null;
  recurring: string | null;
  splits: SplitRow[];
};

export type SettlementRow = {
  id: string;
  from_member: string;
  to_member: string;
  amount: number;
  currency: string;
  exchange_rate: number;
  settled_at: string;
};

export type GroupRow = {
  id: string;
  name: string;
  description: string;
  currency: string;
  created_at: string;
  created_by?: string | null;
  members: MemberRow[];
  expenses: ExpenseRow[];
  settlements: SettlementRow[];
  categories?: CategoryRow[];
};

export type CategoryRow = { id: string; name: string };

// ---------------------------------------------------------------------------
// Rows -> domain
// ---------------------------------------------------------------------------

export function toDomainMember(row: MemberRow): Member {
  return {
    id: row.id,
    name: row.name,
    ...(row.email ? { email: row.email } : {}),
    avatarColor: row.avatar_color,
    ...(row.user_id ? { userId: row.user_id } : {}),
    ...(row.removed_at ? { removedAt: row.removed_at } : {}),
  };
}

/**
 * Members come back in `position` order, which is the member order the
 * rounding rule uses. Splits are put in the same order, oldest expense first.
 */
export function toDomainGroup(row: GroupRow): Group {
  const members = [...row.members].sort((a, b) => a.position - b.position);
  const order = new Map(members.map((member, index) => [member.id, index]));
  const byMemberOrder = (a: SplitRow, b: SplitRow) =>
    (order.get(a.member_id) ?? Infinity) - (order.get(b.member_id) ?? Infinity);

  const expenses: Expense[] = [...row.expenses]
    .sort((a, b) => a.spent_at.localeCompare(b.spent_at))
    .map((expense) => ({
      id: expense.id,
      description: expense.description,
      amount: expense.amount,
      currency: expense.currency,
      exchangeRate: Number(expense.exchange_rate),
      ...(expense.exchange_rate_overridden ? { exchangeRateOverridden: true } : {}),
      paidBy: expense.paid_by,
      splitType: expense.split_type as SplitType,
      splits: [...expense.splits].sort(byMemberOrder).map((split) => ({
        memberId: split.member_id,
        amount: split.amount,
        ...(split.shares != null ? { shares: Number(split.shares) } : {}),
        ...(split.percentage != null ? { percentage: Number(split.percentage) } : {}),
      })),
      date: expense.spent_at,
      category: expense.category,
      ...(expense.notes ? { notes: expense.notes } : {}),
      ...(expense.recurring ? { recurring: expense.recurring as RecurringFrequency } : {}),
    }));

  const settlements: Settlement[] = [...row.settlements]
    .sort((a, b) => a.settled_at.localeCompare(b.settled_at))
    .map((settlement) => ({
      id: settlement.id,
      from: settlement.from_member,
      to: settlement.to_member,
      amount: settlement.amount,
      currency: settlement.currency,
      exchangeRate: Number(settlement.exchange_rate),
      date: settlement.settled_at,
    }));

  const categories: CustomCategory[] = [...(row.categories ?? [])]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((category) => ({ id: category.id, name: category.name }));

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    currency: row.currency,
    createdAt: row.created_at,
    ...(row.created_by ? { createdBy: row.created_by } : {}),
    members: members.map(toDomainMember),
    expenses,
    settlements,
    ...(categories.length > 0 ? { categories } : {}),
  };
}

// ---------------------------------------------------------------------------
// Domain -> import payload (expense_splitter.import_groups)
// ---------------------------------------------------------------------------

export type ImportPayload = {
  groups: Array<{ id: string; name: string; description: string; currency: string; created_at: string }>;
  members: Array<{
    id: string;
    group_id: string;
    user_id: string | null;
    name: string;
    email: string | null;
    avatar_color: string;
    position: number;
  }>;
  expenses: Array<{
    id: string;
    group_id: string;
    description: string;
    amount: number;
    currency: string;
    exchange_rate: number;
    paid_by: string;
    split_type: SplitType;
    spent_at: string;
    category: string;
    notes: string | null;
    recurring: RecurringFrequency | null;
  }>;
  splits: Array<{
    group_id: string;
    expense_id: string;
    member_id: string;
    amount: number;
    shares: number | null;
    percentage: number | null;
  }>;
  settlements: Array<{
    id: string;
    group_id: string;
    from_member: string;
    to_member: string;
    amount: number;
    currency: string;
    exchange_rate: number;
    settled_at: string;
  }>;
};

export type ImportOptions = {
  /** The account to link to the first member of every group ("you"). */
  userId: string;
  /** New row id. Defaults to crypto.randomUUID. */
  newId?: () => string;
};

/**
 * Copies groups into an import payload with fresh ids, so the same sample
 * groups can be imported for many users. The first member of each group is
 * linked to `userId`.
 */
export function buildImportPayload(groups: Group[], { userId, newId = () => crypto.randomUUID() }: ImportOptions) {
  const payload: ImportPayload = { groups: [], members: [], expenses: [], splits: [], settlements: [] };

  for (const group of groups) {
    const groupId = newId();
    const memberIds = new Map(group.members.map((member) => [member.id, newId()]));
    const memberId = (id: string) => {
      const mapped = memberIds.get(id);
      if (!mapped) throw new Error(`${group.name}: unknown member "${id}"`);
      return mapped;
    };

    payload.groups.push({
      id: groupId,
      name: group.name,
      description: group.description,
      currency: group.currency,
      created_at: group.createdAt,
    });

    group.members.forEach((member, position) => {
      payload.members.push({
        id: memberId(member.id),
        group_id: groupId,
        user_id: position === 0 ? userId : null,
        name: member.name,
        email: member.email ?? null,
        avatar_color: member.avatarColor,
        position,
      });
    });

    for (const expense of group.expenses) {
      const expenseId = newId();
      payload.expenses.push({
        id: expenseId,
        group_id: groupId,
        description: expense.description,
        amount: expense.amount,
        currency: expense.currency,
        exchange_rate: expense.exchangeRate,
        paid_by: memberId(expense.paidBy),
        split_type: expense.splitType,
        spent_at: expense.date,
        category: expense.category,
        notes: expense.notes ?? null,
        recurring: expense.recurring ?? null,
      });
      for (const split of expense.splits) {
        payload.splits.push({
          group_id: groupId,
          expense_id: expenseId,
          member_id: memberId(split.memberId),
          amount: split.amount,
          shares: split.shares ?? null,
          percentage: split.percentage ?? null,
        });
      }
    }

    for (const settlement of group.settlements) {
      payload.settlements.push({
        id: newId(),
        group_id: groupId,
        from_member: memberId(settlement.from),
        to_member: memberId(settlement.to),
        amount: settlement.amount,
        currency: settlement.currency,
        exchange_rate: settlement.exchangeRate,
        settled_at: settlement.date,
      });
    }
  }

  return payload;
}
