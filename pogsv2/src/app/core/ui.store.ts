import { Injectable, signal } from '@angular/core';
import { PogDraft } from './models';

export type EditorState =
  | { mode: 'edit'; id: string }
  | { mode: 'new'; preset: Partial<PogDraft> }
  | null;

/** Transient UI state shared across the shell and feature views. */
@Injectable({ providedIn: 'root' })
export class UiStore {
  readonly editor = signal<EditorState>(null);
  readonly settingsOpen = signal(false);
  /** Day the current view is focused on, used as the default for new pogs. */
  readonly contextDate = signal<string | null>(null);

  edit(id: string): void {
    this.editor.set({ mode: 'edit', id });
  }

  create(preset: Partial<PogDraft> = {}): void {
    this.editor.set({ mode: 'new', preset: { date: this.contextDate(), ...preset } });
  }

  closeEditor(): void {
    this.editor.set(null);
  }
}
