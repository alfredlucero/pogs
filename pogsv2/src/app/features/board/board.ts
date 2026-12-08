import { Component, computed, inject, signal } from '@angular/core';
import { todayKey } from '../../core/dates';
import { Pog } from '../../core/models';
import { PogsStore } from '../../core/pogs.store';
import { PogLanes } from '../../shared/pog-lanes';

type Filter = 'all' | 'upcoming' | 'someday';

const FILTERS: { id: Filter; label: string; test: (p: Pog, today: string) => boolean }[] = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'upcoming', label: 'Upcoming', test: (p, t) => !!p.date && p.date >= t },
  { id: 'someday', label: 'Someday', test: (p) => !p.date },
];

/** Everything at a glance: three swipeable columns, filterable. */
@Component({
  selector: 'app-board',
  imports: [PogLanes],
  template: `
    <div class="toolbar">
      <div>
        <h1>Board</h1>
        <p class="sub">{{ openTotal() }} open across the two of you</p>
      </div>
      <div class="controls">
        <div class="segmented glass" role="radiogroup" aria-label="Filter">
          @for (f of filters; track f.id) {
            <button type="button" role="radio" [attr.aria-checked]="filter() === f.id" [class.on]="filter() === f.id" (click)="filter.set(f.id)">
              {{ f.label }}
            </button>
          }
        </div>
        <button type="button" class="toggle glass" [attr.aria-pressed]="showDone()" (click)="showDone.set(!showDone())">
          {{ showDone() ? 'Hide done' : 'Show done' }}
        </button>
      </div>
    </div>
    <pog-lanes class="lanes" [items]="visible()" [showDates]="true" />
  `,
  styleUrl: '../view.scss',
})
export class Board {
  private readonly store = inject(PogsStore);
  protected readonly filters = FILTERS;
  protected readonly filter = signal<Filter>('all');
  protected readonly showDone = signal(true);

  protected readonly visible = computed(() => {
    const today = todayKey();
    const { test } = FILTERS.find((f) => f.id === this.filter())!;
    const showDone = this.showDone();
    return this.store.items().filter((p) => test(p, today) && (showDone || !p.done));
  });

  protected readonly openTotal = computed(() => this.store.items().filter((p) => !p.done).length);
}
