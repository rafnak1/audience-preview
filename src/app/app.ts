import { Component, inject } from '@angular/core';
import { AudienceApi, AudienceFilters } from './audience/audience-api';
import { toSignal } from '@angular/core/rxjs-interop';
import { FilterForm } from './audience/filter-form/filter-form';
import { Subject } from 'rxjs';

@Component({
  imports: [FilterForm],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly audienceApi = inject(AudienceApi);
  protected readonly options = toSignal(this.audienceApi.options());

  private readonly filters$ = new Subject<AudienceFilters>()

  protected onFiltersChange(filters: AudienceFilters): void {
    this.filters$.next(filters)
  }
}
