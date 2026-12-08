import { Component, computed, inject, input, signal } from '@angular/core';
import { Owner, Pog, PogKind } from '../core/models';
import { PartnersStore } from '../core/partners.store';
import { PogsStore } from '../core/pogs.store';
import { PogCard } from './pog-card';

@Component({
  selector: 'pog-column',
  imports: [PogCard],
  host: { '[style.--accent]': "'var(--c-' + owner() + ')'" },
  template: `
    <section class="column glass" [attr.aria-labelledby]="headingId()">
      <header>
        <span class="avatar" [class.shared]="owner() === 'both'" aria-hidden="true">{{ partners.initials()[owner()] }}</span>
        <div class="heading">
          <h2 [id]="headingId()">{{ partners.labels()[owner()] }}</h2>
          <p>{{ openCount() }} open · {{ items().length - openCount() }} done</p>
        </div>
      </header>

      <form class="quick-add" (submit)="add($event)">
        <button
          type="button"
          class="kind"
          [attr.aria-label]="'Type: ' + kind() + '. Switch type'"
          [title]="kind() === 'task' ? 'Adding a task' : 'Adding a note'"
          (click)="kind.set(kind() === 'task' ? 'note' : 'task')"
        >
          @if (kind() === 'task') {
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /></svg>
          } @else {
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19h4L19 9l-4-4L5 15v4z" /></svg>
          }
        </button>
        <input
          [value]="draft()"
          (input)="draft.set($any($event.target).value)"
          [placeholder]="kind() === 'task' ? 'Add a task…' : 'Add a note…'"
          [attr.aria-label]="'Add to ' + partners.labels()[owner()]"
          maxlength="120"
        />
        <button type="submit" class="add" [disabled]="!draft().trim()" aria-label="Add">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
      </form>

      <div class="list" role="list">
        @for (pog of items(); track pog.id) {
          <pog-card [pog]="pog" [showDate]="showDates()" />
        } @empty {
          <p class="empty">Nothing here yet.</p>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; min-height: 0; }
    .column {
      height: 100%;
      display: flex; flex-direction: column; gap: 14px;
      padding: 16px;
      border-radius: var(--radius-lg);
      min-height: 0;
      &::after {
        /* accent wash along the top edge */
        content: ''; position: absolute; inset: 0 0 auto 0; height: 120px; pointer-events: none;
        border-radius: inherit;
        background: radial-gradient(120% 100% at 50% 0%, color-mix(in oklab, var(--accent) 22%, transparent), transparent 70%);
      }
    }
    header { display: flex; align-items: center; gap: 12px; position: relative; z-index: 1; }
    .avatar {
      width: 40px; height: 40px; border-radius: 50%; flex: none;
      display: grid; place-items: center;
      font-weight: 700; font-size: 16px; color: white;
      background: linear-gradient(145deg, color-mix(in oklab, var(--accent) 80%, white), var(--accent));
      box-shadow: inset 0 1px 1px rgba(255,255,255,.6), 0 4px 12px color-mix(in oklab, var(--accent) 35%, transparent);
      &.shared { font-size: 13px; letter-spacing: -0.5px; }
    }
    h2 { margin: 0; font-size: 19px; font-weight: 700; letter-spacing: -0.3px; }
    .heading p { margin: 2px 0 0; color: var(--text-2); font-size: 12.5px; }
    .quick-add {
      position: relative; z-index: 1;
      display: flex; align-items: center; gap: 6px;
      padding: 5px;
      border-radius: 999px;
      background: var(--fill);
      border: 1px solid var(--glass-edge);
      &:focus-within { box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent) 35%, transparent); }
      input {
        flex: 1; min-width: 0; border: 0; background: transparent; outline: none;
        font: inherit; font-size: 15px; color: var(--text); padding: 6px 2px;
        &::placeholder { color: var(--text-3); }
      }
    }
    .kind, .add {
      width: 32px; height: 32px; border-radius: 50%; border: 0; flex: none;
      display: grid; place-items: center; cursor: pointer;
      svg { width: 16px; height: 16px; fill: none; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
    }
    .kind { background: transparent; svg { stroke: var(--accent); } &:hover { background: var(--fill); } }
    .add {
      background: var(--accent); svg { stroke: white; }
      transition: transform 0.2s var(--ease-spring), opacity 0.2s;
      &:disabled { opacity: 0.35; cursor: default; }
      &:not(:disabled):active { transform: scale(0.9); }
    }
    .list {
      position: relative; z-index: 1;
      display: flex; flex-direction: column; gap: 8px;
      overflow-y: auto; min-height: 0; flex: 1;
      margin: 0 -6px; padding: 2px 6px 6px;
      scrollbar-width: thin;
    }
    .empty { color: var(--text-3); text-align: center; font-size: 14px; margin: 24px 0; }
  `,
})
export class PogColumn {
  protected readonly partners = inject(PartnersStore);
  private readonly store = inject(PogsStore);

  readonly owner = input.required<Owner>();
  readonly items = input.required<Pog[]>();
  /** Date assigned to pogs added from this column (null = someday). */
  readonly defaultDate = input<string | null>(null);
  readonly showDates = input(true);

  protected readonly draft = signal('');
  protected readonly kind = signal<PogKind>('task');
  protected readonly openCount = computed(() => this.items().filter((p) => !p.done).length);
  protected readonly headingId = computed(() => `col-${this.owner()}`);

  protected add(event: Event): void {
    event.preventDefault();
    const title = this.draft().trim();
    if (!title) return;
    this.store.add({ title, notes: '', kind: this.kind(), owner: this.owner(), date: this.defaultDate() });
    this.draft.set('');
  }
}
