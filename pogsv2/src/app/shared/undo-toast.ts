import { Component, effect, inject } from '@angular/core';
import { PogsStore } from '../core/pogs.store';

/** "Deleted · Undo" toast shown for a few seconds after a delete. */
@Component({
  selector: 'undo-toast',
  template: `
    @if (store.lastRemoved(); as pog) {
      <div class="toast glass" role="status">
        <span class="text">Deleted “{{ pog.title }}”</span>
        <button type="button" (click)="store.undoRemove()">Undo</button>
      </div>
    }
  `,
  styles: `
    :host { position: fixed; left: 50%; bottom: calc(96px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 40; }
    .toast {
      display: flex; align-items: center; gap: 14px;
      padding: 8px 8px 8px 18px; border-radius: 999px; max-width: calc(100vw - 32px);
      background: var(--glass-strong);
      animation: in 0.35s var(--ease-spring);
    }
    .text { font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; position: relative; }
    button {
      border: 0; border-radius: 999px; padding: 7px 14px; cursor: pointer; position: relative;
      font: inherit; font-weight: 700; font-size: 14px; color: white; background: var(--c-both);
    }
    @keyframes in { from { opacity: 0; transform: translateY(12px) scale(0.96); } }
  `,
})
export class UndoToast {
  protected readonly store = inject(PogsStore);

  constructor() {
    effect((onCleanup) => {
      if (!this.store.lastRemoved()) return;
      const t = setTimeout(() => this.store.dismissUndo(), 5000);
      onCleanup(() => clearTimeout(t));
    });
  }
}
