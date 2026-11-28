import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { PersonSessionService } from '../session/person-session.service';
import { personNameInterceptor } from './person-name.interceptor';

describe('personNameInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: PersonSessionService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([personNameInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(PersonSessionService);
  });

  afterEach(() => backend.verify());

  it('sends a non-ASCII name percent-encoded', () => {
    session.set('Zoë 王');
    http.get('/api/v1/meetings').subscribe();
    const request = backend.expectOne('/api/v1/meetings').request;
    expect(request.headers.get('X-Person-Name')).toBe('Zo%C3%AB%20%E7%8E%8B');
  });

  it('adds nothing to other requests', () => {
    session.set('Sheba');
    http.get('/assets/x.json').subscribe();
    expect(backend.expectOne('/assets/x.json').request.headers.has('X-Person-Name')).toBe(false);
  });

  it('returns to the welcome page when the server says the name is missing', () => {
    session.set('Sheba');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    http.get('/api/v1/meetings').subscribe({ error: () => undefined });
    backend.expectOne('/api/v1/meetings').flush({ code: 'PERSON_NAME_MISSING' }, { status: 400, statusText: 'Bad' });

    expect(session.name()).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/welcome');
  });
});
