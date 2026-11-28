import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-nav-bar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav aria-label="Main">
      <a routerLink="/calendar" routerLinkActive="active" ariaCurrentWhenActive="page">Calendar</a>
      <a routerLink="/my-tasks" routerLinkActive="active" ariaCurrentWhenActive="page">My Tasks</a>
      <a routerLink="/previous" routerLinkActive="active" ariaCurrentWhenActive="page">Previous Meetings</a>
    </nav>
  `,
  styles: `
    nav { display: flex; gap: 28px; }
    a {
      padding-bottom: 4px;
      border-bottom: 2px solid transparent;
      color: var(--ink-soft);
      font-size: 14.5px;
      font-weight: 500;
      text-decoration: none;
    }
    a.active { color: var(--brand-dark); font-weight: 700; border-bottom-color: var(--brand); }
    @media (max-width: 720px) {
      nav { gap: 0; }
      a {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 56px;
        padding: 4px;
        text-align: center;
        font-size: 13px;
      }
    }
  `,
})
export class NavBar {}
