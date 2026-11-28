import { Routes } from '@angular/router';
import { nameChildGuard, nameGuard } from './core/session/name.guard';

export const routes: Routes = [
  {
    path: 'welcome',
    title: 'Welcome · Meeting Action Tracker',
    loadComponent: () => import('./features/name-entry/name-entry-page').then((m) => m.NameEntryPage),
  },
  {
    path: '',
    canActivate: [nameGuard],
    canActivateChild: [nameChildGuard],
    loadComponent: () => import('./layout/app-shell').then((m) => m.AppShell),
    children: [
      {
        path: 'calendar',
        title: 'Calendar · Meeting Action Tracker',
        loadComponent: () => import('./features/calendar/calendar-page').then((m) => m.CalendarPage),
      },
      {
        path: 'meetings/:id',
        title: 'Meeting · Meeting Action Tracker',
        loadComponent: () =>
          import('./features/meeting-details/meeting-details-page').then((m) => m.MeetingDetailsPage),
      },
      {
        path: 'my-tasks',
        title: 'My Tasks · Meeting Action Tracker',
        loadComponent: () => import('./features/my-tasks/my-tasks-page').then((m) => m.MyTasksPage),
      },
      {
        path: 'previous',
        title: 'Previous Meetings · Meeting Action Tracker',
        loadComponent: () =>
          import('./features/previous-meetings/previous-meetings-page').then((m) => m.PreviousMeetingsPage),
      },
      { path: '', pathMatch: 'full', redirectTo: 'calendar' },
    ],
  },
  { path: '**', redirectTo: 'calendar' },
];
