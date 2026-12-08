import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Owner, OWNERS, Pog } from '../core/models';
import { PartnersStore } from '../core/partners.store';
import { groupByOwner } from '../core/pogs.store';
import { PogColumn } from './pog-column';

/**
 * The three columns (partner 1 · shared · partner 2) in a horizontal,
 * scroll-snapping strip. On wide screens all three fit side by side; on
 * narrow screens you swipe between them or jump with the pills.
 */
@Component({
  selector: 'pog-lanes',
  imports: [PogColumn],
  template: `
    <nav class="pills glass" [class.static]="allVisible()" aria-label="Jump to column">
      @for (o of owners; track o; let i = $index) {
        <button
          type="button"
          [class.active]="!allVisible() && active() === i"
          [attr.aria-current]="!allVisible() && active() === i ? 'true' : null"
          [style.--accent]="'var(--c-' + o + ')'"
          (click)="scrollTo(i)"
        >
          <span class="dot" aria-hidden="true"></span>
          {{ partners.labels()[o] }}
          <span class="count">{{ openCounts()[o] }}</span>
        </button>
      }
    </nav>

    <div class="lanes" #scroller (scroll)="measure()" tabindex="0" aria-label="Columns, scroll horizontally">
      @for (o of owners; track o) {
        <pog-column class="lane" [owner]="o" [items]="grouped()[o]" [defaultDate]="defaultDate()" [showDates]="showDates()" />
      }
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 14px; min-height: 0; }
    .pills {
      align-self: center;
      display: flex; gap: 4px; padding: 4px;
      border-radius: 999px;
      max-width: 100%; overflow-x: auto; scrollbar-width: none;
      button {
        display: inline-flex; align-items: center; gap: 7px;
        border: 0; background: transparent; color: var(--text);
        font: inherit; font-size: 14px; font-weight: 600; white-space: nowrap;
        padding: 7px 12px; border-radius: 999px; cursor: pointer;
        transition: background 0.25s var(--ease-spring), color 0.2s;
        &:hover { background: var(--fill); }
        &.active { background: var(--accent); color: white; .dot { background: white; } .count { background: rgba(255,255,255,.25); color: white; } }
      }
      .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
      .count { font-size: 12px; min-width: 20px; padding: 1px 6px; border-radius: 999px; background: var(--fill); color: var(--text-2); }
    }
    .lanes {
      position: relative;
      flex: 1; min-height: 0;
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(300px, 1fr);
      gap: 16px;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-padding-inline: var(--gutter);
      /* Extra bottom room so column shadows aren't clipped by the scroller; the margin cancels it out. */
      padding: 4px var(--gutter) 48px;
      margin: 0 calc(-1 * var(--gutter)) -36px;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
      &:focus-visible { outline: none; }
    }
    .lane { scroll-snap-align: start; }
    @media (max-width: 1023px) {
      .lanes { grid-auto-columns: min(86vw, 420px); }
      .lane { scroll-snap-align: center; }
    }
  `,
})
export class PogLanes {
  protected readonly partners = inject(PartnersStore);
  protected readonly owners = OWNERS;

  readonly items = input.required<Pog[]>();
  readonly defaultDate = input<string | null>(null);
  readonly showDates = input(true);

  private readonly destroyRef = inject(DestroyRef);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');
  protected readonly active = signal(0);
  protected readonly allVisible = signal(true);

  protected readonly grouped = computed(() => groupByOwner(this.items()));
  protected readonly openCounts = computed(() => {
    const g = this.grouped();
    const open = (o: Owner) => g[o].filter((p) => !p.done).length;
    return { p1: open('p1'), both: open('both'), p2: open('p2') };
  });

  constructor() {
    afterNextRender(() => {
      const el = this.scroller().nativeElement;
      const ro = new ResizeObserver(() => this.measure());
      ro.observe(el);
      this.destroyRef.onDestroy(() => ro.disconnect());
      // On phones, open on the shared column so both partners see it first.
      if (el.scrollWidth > el.clientWidth + 1) this.scrollTo(1, 'instant');
    });
  }

  protected scrollTo(index: number, behavior: ScrollBehavior = 'smooth'): void {
    const el = this.scroller().nativeElement;
    const lane = el.children[index] as HTMLElement | undefined;
    if (!lane) return;
    el.scrollTo({ left: lane.offsetLeft - (el.clientWidth - lane.offsetWidth) / 2, behavior });
  }

  protected measure(): void {
    const el = this.scroller().nativeElement;
    const fits = el.scrollWidth <= el.clientWidth + 1;
    this.allVisible.set(fits);
    if (fits) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const dist = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center);
      if (dist < bestDist) [best, bestDist] = [i, dist];
    });
    this.active.set(best);
  }
}
