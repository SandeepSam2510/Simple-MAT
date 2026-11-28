import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from '../shared/toast/toast';
import { NavBar } from './nav-bar';
import { TopBar } from './top-bar';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, TopBar, NavBar, Toast],
  template: `
    <header>
      <app-top-bar />
      <app-nav-bar />
    </header>
    <main>
      <router-outlet />
    </main>
    <app-toast />
  `,
  styles: `
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      display: grid;
      grid-template-columns: auto 1fr auto;
      grid-template-areas: 'brand nav person';
      align-items: center;
      gap: 24px;
      padding: 14px 32px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    app-top-bar { display: contents; }
    app-nav-bar { grid-area: nav; justify-self: center; }
    main {
      max-width: 1100px;
      margin: 0 auto;
      padding: 32px;
    }
    @media (max-width: 720px) {
      header {
        grid-template-columns: 1fr auto;
        grid-template-areas: 'brand person';
        gap: 10px;
        padding: 10px 16px;
      }
      /* The navigation moves to a fixed bar at the bottom of the screen. */
      app-nav-bar {
        position: fixed;
        justify-self: stretch;
        left: 0;
        right: 0;
        bottom: 0;
        background: var(--surface);
        border-top: 1px solid var(--border);
      }
      main { padding: 18px 16px 88px; }
    }
  `,
})
export class AppShell {}
