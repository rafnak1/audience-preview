import { Component, inject } from '@angular/core';
import { AudienceApi, AudienceFilters, AudiencePreview } from './audience/audience-api';
import { toSignal } from '@angular/core/rxjs-interop';
import { FilterForm } from './audience/filter-form/filter-form';
import { catchError, debounceTime, distinctUntilChanged, map, merge, of, share, startWith, Subject, switchMap, withLatestFrom } from 'rxjs';
import { DecimalPipe, KeyValuePipe } from '@angular/common';

type PreviewState =
  | { status: 'loading' }
  | { status: 'success'; result: AudiencePreview }
  | { status: 'error' };

const filtersAreEqual = (previous: AudienceFilters, current: AudienceFilters): boolean => {
  let interestsAreEqual = true
  if (previous.interests.length === current.interests.length) {
    for (let i = 0; i < previous.interests.length; i++)
      if (previous.interests[i] !== current.interests[i])
        interestsAreEqual = false;
  } else {
    interestsAreEqual = false;
  }

  return previous.region === current.region && previous.minAge === current.minAge && previous.maxAge === current.maxAge && interestsAreEqual
}

@Component({
  imports: [FilterForm, DecimalPipe, KeyValuePipe],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly audienceApi = inject(AudienceApi);
  protected readonly options = toSignal(this.audienceApi.options());

  private readonly filters$ = new Subject<AudienceFilters>()
  private readonly dedupedFilters$ = this.filters$.pipe(
    debounceTime(300),
    distinctUntilChanged(filtersAreEqual),
    share(),
  )
  private readonly retry$ = new Subject<void>()
  private readonly retryFilters$ = this.retry$.pipe(
    withLatestFrom(this.dedupedFilters$),
    map(([, filters]) => filters)
  )
  private readonly requests$ = merge(this.dedupedFilters$, this.retryFilters$)
  
  protected onFiltersChange(filters: AudienceFilters): void {
    this.filters$.next(filters)
  }

  protected onRetry(): void {
    this.retry$.next()
  }

  protected readonly state = toSignal(
    this.requests$.pipe(
      switchMap(filters =>
        this.audienceApi.preview(filters).pipe(
          map((preview): PreviewState => ({status: 'success', result: preview})),
          startWith<PreviewState>({ status: 'loading' }),
          catchError(() => of<PreviewState>({ status: 'error' })),
        ),
      ),
    ), {initialValue: { status: 'loading' } as PreviewState}
  );
}
