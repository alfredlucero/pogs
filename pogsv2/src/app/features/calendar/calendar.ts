import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { addDays, fromKey, isDateKey, monthGrid, MonthRef, shiftMonth, todayKey } from '../../core/dates';
import { OWNERS } from '../../core/models';
import { PogsStore } from '../../core/pogs.store';
import { UiStore } from '../../core/ui.store';
import { FriendlyDatePipe } from '../../shared/friendly-date.pipe';
import { PogLanes } from '../../shared/pog-lanes';

const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Date(2024, 0, 7 + i).toLocaleDateString(undefined, { weekday: 'narrow' }),
);

/** Month grid; picking a day shows that day's three columns. The day lives in the URL. */
@Component({
  selector: 'app-calendar',
  imports: [PogLanes, FriendlyDatePipe],
  templateUrl: './calendar.html',
  styleUrls: ['../view.scss', './calendar.scss'],
})
export class Calendar {
  private readonly store = inject(PogsStore);
  private readonly ui = inject(UiStore);
  private readonly router = inject(Router);

  /** Bound from the `:date` route param (withComponentInputBinding). */
  readonly date = input<string>();

  protected readonly owners = OWNERS;
  protected readonly weekdays = WEEKDAYS;
  protected readonly today = todayKey();

  protected readonly selected = computed(() => {
    const d = this.date();
    return isDateKey(d) ? d : this.today;
  });

  /** Month on screen: follows the selected day, but can be paged independently. */
  protected readonly month = linkedSignal<MonthRef>(() => {
    const d = fromKey(this.selected());
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  protected readonly monthLabel = computed(() => {
    const { year, month } = this.month();
    return new Date(year, month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  });

  protected readonly grid = computed(() => monthGrid(this.month()));
  protected readonly counts = this.store.countsByDay;

  protected readonly dayItems = computed(() => {
    const day = this.selected();
    return this.store.items().filter((p) => p.date === day);
  });

  protected readonly longLabel = computed(() =>
    fromKey(this.selected()).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }),
  );

  constructor() {
    // New pogs created from the + button default to the selected day.
    effect((onCleanup) => {
      this.ui.contextDate.set(this.selected());
      onCleanup(() => this.ui.contextDate.set(null));
    });
  }

  protected select(key: string): void {
    this.router.navigate(['/calendar', key], { replaceUrl: true });
  }

  protected page(delta: number): void {
    this.month.update((m) => shiftMonth(m, delta));
  }

  protected step(days: number): void {
    this.select(addDays(this.selected(), days));
  }

  protected onGridKey(event: KeyboardEvent): void {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const delta = moves[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    this.step(delta);
    // Keep focus on the newly selected day once it renders.
    queueMicrotask(() =>
      requestAnimationFrame(() =>
        (document.querySelector('.day[aria-selected="true"]') as HTMLElement | null)?.focus(),
      ),
    );
  }
}
