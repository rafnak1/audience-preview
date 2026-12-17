// A fake REST backend that runs inside the browser, so the app needs no server.
// It answers two endpoints and passes every other request through unchanged.
// It is registered in app.config.ts via provideHttpClient(withInterceptors([...])).
//
//   GET /api/audiences/options
//     200 { regions: string[], interests: string[] }
//
//   GET /api/audiences/preview?minAge=18&maxAge=65[&region=Sul][&interests=Games&interests=Moda]
//     region     optional; one of the regions from /options
//     minAge     required integer, 18..100
//     maxAge     required integer, 18..100, >= minAge
//     interests  optional, repeatable; a member matches if they have ANY of them
//     200 { count: number, byRegion: { [region]: number } }
//     400 { error: string }      invalid parameters
//     503 { error: string }      random transient failure (FAIL_RATE)
//
// Latency is random (LATENCY_MS), so responses can come back in a different order
// from the requests. That is on purpose: the UI must cope with stale responses.

import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, mergeMap, throwError, timer, map } from 'rxjs';
import { INTERESTS, MEMBERS, REGIONS } from './members';

export const FAIL_RATE = 0.15;
export const LATENCY_MS = { min: 200, max: 1500 };

function latency(): number {
  return LATENCY_MS.min + Math.floor(Math.random() * (LATENCY_MS.max - LATENCY_MS.min));
}

function ok<T>(req: HttpRequest<unknown>, body: T): Observable<HttpResponse<T>> {
  return timer(latency()).pipe(
    map(() => new HttpResponse({ status: 200, url: req.urlWithParams, body })),
  );
}

function fail(
  req: HttpRequest<unknown>,
  status: number,
  statusText: string,
  message: string,
): Observable<never> {
  return timer(latency()).pipe(
    mergeMap(() =>
      throwError(
        () =>
          new HttpErrorResponse({
            status,
            statusText,
            url: req.urlWithParams,
            error: { error: message },
          }),
      ),
    ),
  );
}

function parseAge(raw: string | null): number | null {
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 18 && n <= 100 ? n : null;
}

export const fakeBackendInterceptor: HttpInterceptorFn = (req, next) => {
  const path = req.url.split('?')[0];

  if (req.method === 'GET' && path === '/api/audiences/options') {
    return ok(req, { regions: [...REGIONS], interests: [...INTERESTS] });
  }

  if (req.method === 'GET' && path === '/api/audiences/preview') {
    const p = req.params;
    const region = p.get('region');
    const minAge = parseAge(p.get('minAge'));
    const maxAge = parseAge(p.get('maxAge'));
    const interests = p.getAll('interests') ?? [];

    if (region !== null && !(REGIONS as readonly string[]).includes(region)) {
      return fail(req, 400, 'Bad Request', `Unknown region: ${region}`);
    }
    if (minAge === null || maxAge === null) {
      return fail(req, 400, 'Bad Request', 'minAge and maxAge must be integers between 18 and 100');
    }
    if (minAge > maxAge) {
      return fail(req, 400, 'Bad Request', 'minAge must be less than or equal to maxAge');
    }
    const unknown = interests.filter((i) => !(INTERESTS as readonly string[]).includes(i));
    if (unknown.length > 0) {
      return fail(req, 400, 'Bad Request', `Unknown interests: ${unknown.join(', ')}`);
    }
    if (Math.random() < FAIL_RATE) {
      return fail(req, 503, 'Service Unavailable', 'Audience service is temporarily unavailable');
    }

    const byRegion: Record<string, number> = Object.fromEntries(REGIONS.map((r) => [r, 0]));
    let count = 0;
    for (const m of MEMBERS) {
      if (region !== null && m.region !== region) continue;
      if (m.age < minAge || m.age > maxAge) continue;
      if (interests.length > 0 && !m.interests.some((i) => interests.includes(i))) continue;
      count++;
      byRegion[m.region]++;
    }
    return ok(req, { count, byRegion });
  }

  return next(req);
};
