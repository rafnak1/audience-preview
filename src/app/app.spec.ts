import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { AudienceApi, AudienceOptions } from './audience/audience-api';
import { Observable, of } from 'rxjs';

class AudienceApiMock {
  options(): Observable<AudienceOptions> {
    return of({ regions: ['Sul', 'Nordeste'], interests: ['Costura', 'Futebol'] });
  }
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: AudienceApi, useClass: AudienceApiMock }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Prévia de audiência');
  });

  it('should render items', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    const regions = Array.from(
      compiled.querySelectorAll('[data-testid="regions"] li'),
      (li) => li.textContent?.trim(),
    );
    expect(regions).toEqual(['Sul', 'Nordeste']);

    const interests = Array.from(
      compiled.querySelectorAll('[data-testid="interests"] li'),
      (li) => li.textContent?.trim(),
    );
    expect(interests).toEqual(['Costura', 'Futebol']);
  });
});
