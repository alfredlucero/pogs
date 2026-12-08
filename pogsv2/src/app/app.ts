import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PartnersStore } from './core/partners.store';
import { UiStore } from './core/ui.store';
import { PogEditor } from './shared/pog-editor';
import { SettingsSheet } from './shared/settings-sheet';
import { UndoToast } from './shared/undo-toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, PogEditor, SettingsSheet, UndoToast],
  template: `
    <div class="backdrop" aria-hidden="true"><i></i><i></i><i></i></div>

    <header class="topbar glass">
      <a class="brand" routerLink="/board" aria-label="pogs home">
        <span class="mark" aria-hidden="true"></span>
        pogs
      </a>
      <button type="button" class="couple" (click)="ui.settingsOpen.set(true)" aria-label="Edit partner names">
        <span class="av p1" aria-hidden="true">{{ partners.initials().p1 }}</span>
        <span class="av p2" aria-hidden="true">{{ partners.initials().p2 }}</span>
        <span class="names">{{ partners.labels().p1 }} &amp; {{ partners.labels().p2 }}</span>
      </button>
    </header>

    <main>
      <router-outlet />
    </main>

    <nav class="tabbar glass" aria-label="Views">
      <a routerLink="/board" routerLinkActive="active" ariaCurrentWhenActive="page">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="9.5" y="4" width="5" height="16" rx="1.5" /><rect x="16" y="4" width="5" height="16" rx="1.5" /></svg>
        <span>Board</span>
      </a>
      <a routerLink="/calendar" routerLinkActive="active" ariaCurrentWhenActive="page">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
        <span>Calendar</span>
      </a>
    </nav>
    <button type="button" class="fab glass" aria-label="New pog" (click)="ui.create()">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
    </button>

    <undo-toast />
    @if (ui.editor()) {
      <pog-editor />
    }
    @if (ui.settingsOpen()) {
      <settings-sheet />
    }
  `,
  styleUrl: './app.scss',
})
export class App {
  protected readonly partners = inject(PartnersStore);
  protected readonly ui = inject(UiStore);
}
