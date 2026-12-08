import { computed, Injectable, signal } from '@angular/core';
import { addDays, todayKey } from './dates';
import { Owner, OWNERS, Pog, PogDraft } from './models';
import { persistedSignal } from './persisted-signal';

const isPogList = (v: unknown): v is Pog[] =>
  Array.isArray(v) &&
  v.every((p) => typeof p?.id === 'string' && OWNERS.includes(p?.owner) && typeof p?.title === 'string');

/** Open tasks first, then by date (undated last), then newest first. */
export function sortPogs(a: Pog, b: Pog): number {
  if (a.done !== b.done) return a.done ? 1 : -1;
  if (a.date !== b.date) {
    if (a.date === null) return 1;
    if (b.date === null) return -1;
    return a.date < b.date ? -1 : 1;
  }
  return b.createdAt - a.createdAt;
}

export function groupByOwner(items: readonly Pog[]): Record<Owner, Pog[]> {
  const out: Record<Owner, Pog[]> = { p1: [], both: [], p2: [] };
  for (const p of items) out[p.owner].push(p);
  for (const o of OWNERS) out[o].sort(sortPogs);
  return out;
}

@Injectable({ providedIn: 'root' })
export class PogsStore {
  private readonly state = persistedSignal<Pog[]>('pogs.v2.items', seed, isPogList);
  private readonly removed = signal<Pog | null>(null);

  readonly items = this.state.asReadonly();
  /** The most recently deleted pog, kept so it can be restored. */
  readonly lastRemoved = this.removed.asReadonly();

  readonly byId = computed(() => new Map(this.state().map((p) => [p.id, p])));

  /** Per-day counts for calendar dots. */
  readonly countsByDay = computed(() => {
    const map = new Map<string, Record<Owner, number>>();
    for (const p of this.state()) {
      if (!p.date) continue;
      const c = map.get(p.date) ?? { p1: 0, both: 0, p2: 0 };
      c[p.owner]++;
      map.set(p.date, c);
    }
    return map;
  });

  add(draft: PogDraft): Pog {
    const pog: Pog = {
      ...draft,
      title: draft.title.trim(),
      notes: draft.notes.trim(),
      id: crypto.randomUUID(),
      done: false,
      createdAt: Date.now(),
    };
    this.state.update((list) => [pog, ...list]);
    return pog;
  }

  update(id: string, patch: Partial<Omit<Pog, 'id' | 'createdAt'>>): void {
    this.state.update((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  toggleDone(id: string): void {
    this.state.update((list) => list.map((p) => (p.id === id ? { ...p, done: !p.done } : p)));
  }

  remove(id: string): void {
    const pog = this.byId().get(id);
    if (!pog) return;
    this.removed.set(pog);
    this.state.update((list) => list.filter((p) => p.id !== id));
  }

  undoRemove(): void {
    const pog = this.removed();
    if (!pog) return;
    this.removed.set(null);
    this.state.update((list) => (list.some((p) => p.id === pog.id) ? list : [pog, ...list]));
  }

  dismissUndo(): void {
    this.removed.set(null);
  }
}

function seed(): Pog[] {
  const t = todayKey();
  const now = Date.now();
  const mk = (
    owner: Owner,
    title: string,
    date: string | null,
    kind: Pog['kind'] = 'task',
    notes = '',
    done = false,
  ): Pog => ({ id: crypto.randomUUID(), owner, title, date, kind, notes, done, createdAt: now });
  return [
    mk('p1', 'Renew car registration', addDays(t, 2)),
    mk('p1', 'Gym, leg day', t, 'task', '', true),
    mk('p1', 'Gift ideas for G', null, 'note', 'Pottery class? That ramen cookbook?'),
    mk('both', 'Date night', addDays(t, 3), 'task', 'Try the new Thai place on 4th'),
    mk('both', 'Groceries', t, 'task', 'Eggs, rice, spinach, coffee beans'),
    mk('both', 'Plan spring trip', null, 'note', 'Kyoto vs. Lisbon? Look at flights in Jan.'),
    mk('both', 'Pay rent', addDays(t, 7)),
    mk('p2', 'Dentist appointment', addDays(t, 1), 'task', '10:30am'),
    mk('p2', 'Call Mom', t),
    mk('p2', 'Books to read', null, 'note', 'Tomorrow, and Tomorrow, and Tomorrow'),
  ];
}
