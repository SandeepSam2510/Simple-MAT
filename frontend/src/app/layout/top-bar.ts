import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PersonSessionService } from '../core/session/person-session.service';
import { Avatar } from '../shared/avatar/avatar';

@Component({
  selector: 'app-top-bar',
  imports: [Avatar],
  template: `
    <div class="brand">
      <span class="mark" aria-hidden="true">M</span>
      <span>Meeting Action Tracker</span>
    </div>
    @if (session.name(); as name) {
      <div class="person">
        <app-avatar [name]="name" />
        <div class="who">
          <div class="name" data-testid="current-person">{{ name }}</div>
          <button type="button" class="link-btn" (click)="switchPerson()">Not you? Switch</button>
        </div>
      </div>
    }
  `,
  styles: `
    .brand {
      grid-area: brand;
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 18px;
    }
    .mark {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background: var(--brand);
      color: #fff;
      font-size: 14px;
    }
    .person { grid-area: person; display: flex; align-items: center; gap: 10px; min-width: 0; }
    .who { min-width: 0; }
    .name {
      max-width: 140px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 14px;
      font-weight: 600;
    }
    @media (max-width: 720px) {
      .brand { font-size: 14px; }
      .name { max-width: 90px; }
    }
  `,
})
export class TopBar {
  protected readonly session = inject(PersonSessionService);
  private readonly router = inject(Router);

  protected switchPerson(): void {
    this.session.clear();
    void this.router.navigateByUrl('/welcome');
  }
}
