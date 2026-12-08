import { Component, input, output } from '@angular/core';

/** Glass modal sheet: bottom sheet on phones, centered card on larger screens. */
@Component({
  selector: 'app-sheet',
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `
    <div class="scrim" (click)="closed.emit()" aria-hidden="true"></div>
    <div class="sheet glass" role="dialog" aria-modal="true" [attr.aria-label]="heading()">
      <span class="grabber" aria-hidden="true"></span>
      <h2>{{ heading() }}</h2>
      <ng-content />
    </div>
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; }
    .scrim { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.25); animation: fade 0.2s ease-out; }
    .sheet {
      width: min(480px, calc(100vw - 32px));
      max-height: calc(100dvh - 48px); overflow-y: auto;
      padding: 22px;
      border-radius: var(--radius-xl);
      background: var(--glass-strong);
      animation: pop 0.35s var(--ease-spring);
    }
    h2 { margin: 0 0 18px; font-size: 22px; letter-spacing: -0.4px; position: relative; }
    .grabber { display: none; }
    @media (max-width: 640px) {
      :host { place-items: end stretch; }
      .sheet {
        width: auto; margin: 0 8px 8px; padding-top: 10px;
        border-radius: var(--radius-xl);
        animation: rise 0.4s var(--ease-spring);
      }
      .grabber { display: block; width: 36px; height: 5px; border-radius: 3px; background: var(--text-3); margin: 0 auto 14px; }
    }
    @keyframes fade { from { opacity: 0; } }
    @keyframes pop { from { opacity: 0; transform: scale(0.94) translateY(8px); } }
    @keyframes rise { from { transform: translateY(100%); } }
  `,
})
export class Sheet {
  readonly heading = input.required<string>();
  readonly closed = output<void>();
}
