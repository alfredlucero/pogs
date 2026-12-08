import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'board' },
  { path: 'board', title: 'Board · pogs', loadComponent: () => import('./features/board/board').then((m) => m.Board) },
  {
    path: 'calendar',
    title: 'Calendar · pogs',
    loadComponent: () => import('./features/calendar/calendar').then((m) => m.Calendar),
  },
  {
    path: 'calendar/:date',
    title: 'Calendar · pogs',
    loadComponent: () => import('./features/calendar/calendar').then((m) => m.Calendar),
  },
  { path: '**', redirectTo: 'board' },
];
