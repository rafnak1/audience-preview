import { TestBed } from '@angular/core/testing';
import { AudienceApi, AudienceFilters, AudiencePreview } from './audience-api';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

describe('AudienceApi', () => {
  let service: AudienceApi;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AudienceApi);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('omits region when it is not set', () => {
    const filters: AudienceFilters = {
      minAge: 20, maxAge: 30, interests: ['Viagens', 'Moda']
    }

    let result: AudiencePreview | undefined;
    service.preview(filters).subscribe(r => (result = r));

    const req = httpTesting.expectOne(r => r.url === '/api/audiences/preview');
    expect(req.request.params.has('region')).toBe(false);
    expect(req.request.params.getAll('interests')).toEqual(['Viagens', 'Moda']);

    const audiencePreview = {count: 100, byRegion: {Sul: 50, Norte: 50}}
    req.flush(audiencePreview);
    expect(result).toEqual(audiencePreview);
  })

  it('omits region when it is undefined', () => {
    const filters: AudienceFilters = {
      minAge: 20, maxAge: 30, interests: ['Viagens', 'Moda'], region: undefined
    }

    let result: AudiencePreview | undefined;
    service.preview(filters).subscribe(r => (result = r));

    const req = httpTesting.expectOne(r => r.url === '/api/audiences/preview');
    expect(req.request.params.has('region')).toBe(false);
    expect(req.request.params.getAll('interests')).toEqual(['Viagens', 'Moda']);

    const audiencePreview = {count: 100, byRegion: {Sul: 50, Norte: 50}}
    req.flush(audiencePreview);
    expect(result).toEqual(audiencePreview);
  })

  it('gets the requested region', () => {
    const filters: AudienceFilters = {
      minAge: 20, maxAge: 30, interests: ['Viagens', 'Moda'], region: 'Sul'
    }

    let result: AudiencePreview | undefined;
    service.preview(filters).subscribe(r => (result = r));

    const req = httpTesting.expectOne(r => r.url === '/api/audiences/preview');
    expect(req.request.params.get('region')).toBe('Sul');
    expect(req.request.params.getAll('interests')).toEqual(['Viagens', 'Moda']);

    const audiencePreview = {count: 50, byRegion: {Sul: 50, Norte: 0}}
    req.flush(audiencePreview);
    expect(result).toEqual(audiencePreview);
  })

});
