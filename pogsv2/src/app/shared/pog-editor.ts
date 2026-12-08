import { afterNextRender, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Owner, OWNERS, PogDraft, PogKind } from '../core/models';
import { PartnersStore } from '../core/partners.store';
import { PogsStore } from '../core/pogs.store';
import { UiStore } from '../core/ui.store';
import { Sheet } from './sheet';

/** Create or edit a pog. Rendered only while `UiStore.editor()` is set. */
@Component({
  selector: 'pog-editor',
  imports: [Sheet],
  template: `
    <app-sheet [heading]="isNew() ? 'New pog' : 'Edit pog'" (closed)="ui.closeEditor()">
      <form (submit)="save($event)" [style.--accent]="'var(--c-' + owner() + ')'">
        <div class="segmented" role="radiogroup" aria-label="Type">
          @for (k of kinds; track k) {
            <button type="button" role="radio" [attr.aria-checked]="kind() === k" [class.on]="kind() === k" (click)="kind.set(k)">
              {{ k === 'task' ? 'Task' : 'Note' }}
            </button>
          }
        </div>

        <label class="field">
          <span>Title</span>
          <input #titleInput [value]="title()" (input)="title.set($any($event.target).value)" maxlength="120" required />
        </label>

        <label class="field">
          <span>Notes</span>
          <textarea rows="3" [value]="notes()" (input)="notes.set($any($event.target).value)" maxlength="1000"></textarea>
        </label>

        <fieldset class="field">
          <legend>For</legend>
          <div class="segmented owners" role="radiogroup" aria-label="For">
            @for (o of owners; track o) {
              <button
                type="button"
                role="radio"
                [attr.aria-checked]="owner() === o"
                [class.on]="owner() === o"
                [style.--accent]="'var(--c-' + o + ')'"
                (click)="owner.set(o)"
              >
                {{ partners.labels()[o] }}
              </button>
            }
          </div>
        </fieldset>

        <div class="field">
          <label for="pog-date">Date</label>
          <div class="date-row">
            <input id="pog-date" type="date" [value]="date() ?? ''" (input)="date.set($any($event.target).value || null)" />
            @if (date()) {
              <button type="button" class="ghost" (click)="date.set(null)">Someday</button>
            }
          </div>
        </div>

        <div class="actions">
          @if (!isNew()) {
            <button type="button" class="ghost danger" (click)="remove()">Delete</button>
          }
          <span class="spacer"></span>
          <button type="button" class="ghost" (click)="ui.closeEditor()">Cancel</button>
          <button type="submit" class="primary" [disabled]="!title().trim()">{{ isNew() ? 'Add' : 'Save' }}</button>
        </div>
      </form>
    </app-sheet>
  `,
  styles: `
    form { display: flex; flex-direction: column; gap: 16px; }
    .field {
      display: flex; flex-direction: column; gap: 6px; border: 0; padding: 0; margin: 0;
      > span, > legend, > label { font-size: 13px; font-weight: 600; color: var(--text-2); padding: 0 4px; margin-bottom: 6px; }
    }
    input, textarea {
      font: inherit; font-size: 16px; color: var(--text);
      background: var(--fill); border: 1px solid var(--glass-edge);
      border-radius: var(--radius-sm); padding: 11px 14px; outline: none; resize: vertical;
      &:focus { box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent) 35%, transparent); }
    }
    input[type='date'] { flex: 1; color-scheme: light dark; }
    .date-row { display: flex; gap: 8px; align-items: center; }
    .segmented {
      display: flex; padding: 3px; gap: 2px; border-radius: 12px; background: var(--fill);
      button {
        flex: 1; border: 0; background: transparent; color: var(--text); font: inherit; font-size: 14px; font-weight: 600;
        padding: 8px 10px; border-radius: 9px; cursor: pointer; transition: 0.2s var(--ease-spring);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        &.on { background: var(--card-bg); box-shadow: 0 1px 4px rgba(0,0,0,.12); }
      }
      &.owners button.on { background: var(--accent); color: white; }
    }
    .actions { display: flex; gap: 8px; align-items: center; margin-top: 4px; }
    .spacer { flex: 1; }
  `,
})
export class PogEditor {
  protected readonly ui = inject(UiStore);
  protected readonly partners = inject(PartnersStore);
  private readonly store = inject(PogsStore);
  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');

  protected readonly owners = OWNERS;
  protected readonly kinds: PogKind[] = ['task', 'note'];

  // Snapshot the pog being edited (or the preset) into local draft signals.
  private readonly initial = this.resolveInitial();
  protected readonly isNew = computed(() => this.ui.editor()?.mode === 'new');
  protected readonly title = signal(this.initial.title);
  protected readonly notes = signal(this.initial.notes);
  protected readonly kind = signal<PogKind>(this.initial.kind);
  protected readonly owner = signal<Owner>(this.initial.owner);
  protected readonly date = signal<string | null>(this.initial.date);

  constructor() {
    afterNextRender(() => this.titleInput()?.nativeElement.focus());
  }

  protected save(event: Event): void {
    event.preventDefault();
    const draft: PogDraft = {
      title: this.title().trim(),
      notes: this.notes().trim(),
      kind: this.kind(),
      owner: this.owner(),
      date: this.date(),
    };
    if (!draft.title) return;
    const state = this.ui.editor();
    if (state?.mode === 'edit') this.store.update(state.id, draft);
    else this.store.add(draft);
    this.ui.closeEditor();
  }

  protected remove(): void {
    const state = this.ui.editor();
    if (state?.mode === 'edit') this.store.remove(state.id);
    this.ui.closeEditor();
  }

  private resolveInitial(): PogDraft {
    const blank: PogDraft = { title: '', notes: '', kind: 'task', owner: 'both', date: null };
    const state = this.ui.editor();
    if (state?.mode === 'edit') {
      const pog = this.store.byId().get(state.id);
      return pog ? { title: pog.title, notes: pog.notes, kind: pog.kind, owner: pog.owner, date: pog.date } : blank;
    }
    return { ...blank, ...state?.preset };
  }
}
