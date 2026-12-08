import { Component, inject } from '@angular/core';
import { PartnersStore } from '../core/partners.store';
import { UiStore } from '../core/ui.store';
import { Sheet } from './sheet';

@Component({
  selector: 'settings-sheet',
  imports: [Sheet],
  template: `
    <app-sheet heading="The two of you" (closed)="ui.settingsOpen.set(false)">
      <div class="rows">
        @for (who of ids; track who) {
          <label class="row" [style.--accent]="'var(--c-' + who + ')'">
            <span class="avatar" aria-hidden="true">{{ partners.initials()[who] }}</span>
            <span class="sr-only">{{ who === 'p1' ? 'Left column name' : 'Right column name' }}</span>
            <input
              [value]="partners.partners()[who].name"
              (input)="partners.rename(who, $any($event.target).value)"
              maxlength="24"
            />
            <span class="side">{{ who === 'p1' ? 'Left' : 'Right' }}</span>
          </label>
        }
      </div>
      <p class="hint">Shared pogs always sit in the middle. Everything is saved in this browser only.</p>
      <div class="actions"><button class="primary" type="button" (click)="ui.settingsOpen.set(false)">Done</button></div>
    </app-sheet>
  `,
  styles: `
    .rows { display: flex; flex-direction: column; gap: 10px; }
    .row {
      display: flex; align-items: center; gap: 12px; padding: 8px 12px 8px 8px;
      border-radius: var(--radius-md); background: var(--fill); border: 1px solid var(--glass-edge);
      &:focus-within { box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent) 35%, transparent); }
    }
    .avatar {
      width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; flex: none;
      color: white; font-weight: 700; background: var(--accent);
    }
    input { flex: 1; min-width: 0; border: 0; background: transparent; outline: none; font: inherit; font-size: 17px; font-weight: 600; color: var(--text); }
    .side { font-size: 12px; color: var(--text-3); }
    .hint { color: var(--text-2); font-size: 13px; margin: 14px 4px 18px; }
    .actions { display: flex; justify-content: flex-end; }
  `,
})
export class SettingsSheet {
  protected readonly partners = inject(PartnersStore);
  protected readonly ui = inject(UiStore);
  protected readonly ids = ['p1', 'p2'] as const;
}
