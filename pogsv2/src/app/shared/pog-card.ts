import { Component, computed, inject, input } from '@angular/core';
import { todayKey } from '../core/dates';
import { Pog } from '../core/models';
import { PogsStore } from '../core/pogs.store';
import { UiStore } from '../core/ui.store';
import { FriendlyDatePipe } from './friendly-date.pipe';

@Component({
  selector: 'pog-card',
  imports: [FriendlyDatePipe],
  host: { role: 'listitem' },
  template: `
    <article class="card" [class.done]="pog().done" [class.note]="pog().kind === 'note'">
      @if (pog().kind === 'task') {
        <button
          class="check"
          type="button"
          [attr.aria-pressed]="pog().done"
          [attr.aria-label]="(pog().done ? 'Mark not done: ' : 'Mark done: ') + pog().title"
          (click)="store.toggleDone(pog().id)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" /></svg>
        </button>
      } @else {
        <span class="glyph" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M5 19h4L19 9l-4-4L5 15v4zM13.5 6.5l4 4" /></svg>
        </span>
      }

      <button class="body" type="button" (click)="ui.edit(pog().id)" [attr.aria-label]="'Edit ' + pog().title">
        <span class="title">{{ pog().title }}</span>
        @if (pog().notes) {
          <span class="notes">{{ pog().notes }}</span>
        }
        @if (showDate() && pog().date) {
          <span class="chip" [class.overdue]="overdue()">{{ pog().date | friendlyDate }}</span>
        }
      </button>

      <button class="delete" type="button" [attr.aria-label]="'Delete ' + pog().title" (click)="store.remove(pog().id)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
      </button>
    </article>
  `,
  styles: `
    :host { display: block; }
    .card {
      position: relative;
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: start;
      gap: 10px;
      padding: 12px 10px 12px 12px;
      border-radius: var(--radius-md);
      background: var(--card-bg);
      border: 1px solid var(--glass-edge);
      box-shadow: var(--card-shadow);
      transition: transform 0.2s var(--ease-spring), background 0.2s, opacity 0.2s;
      &:hover { background: var(--card-bg-hover); transform: translateY(-1px); }
      &.done { opacity: 0.55; .title { text-decoration: line-through; } }
    }
    .check, .glyph {
      width: 24px; height: 24px; margin-top: 1px;
      border-radius: 50%;
      display: grid; place-items: center;
      flex: none;
    }
    .check {
      border: 1.5px solid color-mix(in oklab, var(--accent) 70%, transparent);
      background: transparent;
      cursor: pointer;
      svg { width: 14px; height: 14px; stroke: white; stroke-width: 3; fill: none; opacity: 0; transform: scale(0.6); transition: 0.25s var(--ease-spring); }
      .done & { background: var(--accent); border-color: var(--accent); svg { opacity: 1; transform: none; } }
    }
    .glyph {
      background: color-mix(in oklab, var(--accent) 16%, transparent);
      svg { width: 14px; height: 14px; stroke: var(--accent); stroke-width: 2; fill: none; stroke-linejoin: round; }
    }
    .body {
      all: unset;
      cursor: pointer;
      min-width: 0;
      display: flex; flex-direction: column; gap: 4px;
      border-radius: 8px;
      &:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
    }
    .title { font-weight: 600; font-size: 15px; line-height: 1.3; overflow-wrap: anywhere; }
    .notes {
      color: var(--text-2); font-size: 13px; line-height: 1.4;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .chip {
      align-self: flex-start;
      margin-top: 2px;
      font-size: 11.5px; font-weight: 600;
      padding: 2px 8px; border-radius: 999px;
      color: var(--accent);
      background: color-mix(in oklab, var(--accent) 14%, transparent);
      &.overdue { color: var(--danger); background: color-mix(in oklab, var(--danger) 14%, transparent); }
    }
    .delete {
      width: 26px; height: 26px; border: 0; border-radius: 50%;
      background: transparent; color: var(--text-3); cursor: pointer;
      display: grid; place-items: center;
      opacity: 0; transition: opacity 0.15s, background 0.15s;
      svg { width: 14px; height: 14px; stroke: currentColor; stroke-width: 2.2; }
      &:hover { background: var(--fill); color: var(--text); }
      &:focus-visible { opacity: 1; outline: 2px solid var(--accent); }
    }
    .card:hover .delete { opacity: 1; }
    @media (hover: none) { .delete { opacity: 0.7; } }
  `,
})
export class PogCard {
  protected readonly store = inject(PogsStore);
  protected readonly ui = inject(UiStore);

  readonly pog = input.required<Pog>();
  readonly showDate = input(true);

  protected readonly overdue = computed(() => {
    const p = this.pog();
    return p.kind === 'task' && !p.done && !!p.date && p.date < todayKey();
  });
}
