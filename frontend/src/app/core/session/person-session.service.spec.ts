import { TestBed } from '@angular/core/testing';
import { PersonSessionService } from './person-session.service';

describe('PersonSessionService', () => {
  beforeEach(() => sessionStorage.clear());

  it('keeps the name in sessionStorage and removes it on clear', () => {
    const service = TestBed.inject(PersonSessionService);
    service.set('Sheba');
    expect(service.name()).toBe('Sheba');
    expect(sessionStorage.getItem('mat.personName')).toBe('Sheba');
    expect(localStorage.getItem('mat.personName')).toBeNull();

    service.clear();
    expect(service.name()).toBeNull();
    expect(sessionStorage.getItem('mat.personName')).toBeNull();
  });

  it('restores the name after a reload', () => {
    sessionStorage.setItem('mat.personName', 'Rahul');
    expect(TestBed.inject(PersonSessionService).name()).toBe('Rahul');
  });

  it('still works when storage is blocked', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const service = TestBed.inject(PersonSessionService);
    service.set('John');
    expect(service.name()).toBe('John');
    spy.mockRestore();
  });
});
