import { computed, Injectable } from '@angular/core';
import { Owner, Partners } from './models';
import { persistedSignal } from './persisted-signal';

const isPartners = (v: unknown): v is Partners => {
  const p = v as Partners;
  return typeof p?.p1?.name === 'string' && typeof p?.p2?.name === 'string';
};

@Injectable({ providedIn: 'root' })
export class PartnersStore {
  private readonly state = persistedSignal<Partners>(
    'pogs.v2.partners',
    () => ({ p1: { name: 'Pedong' }, p2: { name: 'Gingin' } }),
    isPartners,
  );

  readonly partners = this.state.asReadonly();

  /** Display label for each column. */
  readonly labels = computed<Record<Owner, string>>(() => {
    const { p1, p2 } = this.state();
    return { p1: p1.name || 'Partner 1', both: 'Both of us', p2: p2.name || 'Partner 2' };
  });

  /** One- or two-letter monogram for avatars. */
  readonly initials = computed<Record<Owner, string>>(() => {
    const l = this.labels();
    const first = (s: string) => s.trim().charAt(0).toUpperCase() || '?';
    return { p1: first(l.p1), both: first(l.p1) + first(l.p2), p2: first(l.p2) };
  });

  rename(who: 'p1' | 'p2', name: string): void {
    this.state.update((p) => ({ ...p, [who]: { ...p[who], name: name.slice(0, 24) } }));
  }
}
