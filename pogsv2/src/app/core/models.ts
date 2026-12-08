/** Who a pog belongs to. `both` is the shared middle column. */
export type Owner = 'p1' | 'both' | 'p2';

/** Column order, left to right: partner 1, shared, partner 2. */
export const OWNERS: readonly Owner[] = ['p1', 'both', 'p2'];

export type PogKind = 'task' | 'note';

/** A single task or note. */
export interface Pog {
  id: string;
  title: string;
  notes: string;
  kind: PogKind;
  owner: Owner;
  /** Local calendar day as `YYYY-MM-DD`, or null for "someday". */
  date: string | null;
  done: boolean;
  createdAt: number;
}

export type PogDraft = Pick<Pog, 'title' | 'notes' | 'kind' | 'owner' | 'date'>;

export interface Partner {
  name: string;
}

export type Partners = Record<'p1' | 'p2', Partner>;
