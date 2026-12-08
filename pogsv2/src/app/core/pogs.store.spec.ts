import { TestBed } from '@angular/core/testing';
import { Pog } from './models';
import { groupByOwner, PogsStore, sortPogs } from './pogs.store';

const pog = (over: Partial<Pog>): Pog => ({
  id: crypto.randomUUID(), title: 't', notes: '', kind: 'task', owner: 'both',
  date: null, done: false, createdAt: 0, ...over,
});

describe('PogsStore', () => {
  let store: PogsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(PogsStore);
  });

  it('seeds items for all three columns', () => {
    const g = groupByOwner(store.items());
    expect(g.p1.length).toBeGreaterThan(0);
    expect(g.both.length).toBeGreaterThan(0);
    expect(g.p2.length).toBeGreaterThan(0);
  });

  it('adds, toggles, removes and undoes', () => {
    const p = store.add({ title: '  Buy milk ', notes: '', kind: 'task', owner: 'p1', date: '2026-12-07' });
    expect(p.title).toBe('Buy milk');
    expect(store.countsByDay().get('2026-12-07')?.p1).toBeGreaterThan(0);

    store.toggleDone(p.id);
    expect(store.byId().get(p.id)?.done).toBe(true);

    store.remove(p.id);
    expect(store.byId().has(p.id)).toBe(false);
    expect(store.lastRemoved()?.id).toBe(p.id);

    store.undoRemove();
    expect(store.byId().has(p.id)).toBe(true);
    expect(store.lastRemoved()).toBeNull();
  });

  it('persists to localStorage', () => {
    store.add({ title: 'Saved', notes: '', kind: 'note', owner: 'p2', date: null });
    TestBed.tick();
    expect(localStorage.getItem('pogs.v2.items')).toContain('Saved');
  });
});

describe('sortPogs', () => {
  it('puts open before done, dated before undated, earlier dates first', () => {
    const items = [
      pog({ title: 'done', done: true, date: '2026-01-01' }),
      pog({ title: 'someday' }),
      pog({ title: 'later', date: '2026-02-01' }),
      pog({ title: 'sooner', date: '2026-01-15' }),
    ];
    expect(items.sort(sortPogs).map((p) => p.title)).toEqual(['sooner', 'later', 'someday', 'done']);
  });
});
