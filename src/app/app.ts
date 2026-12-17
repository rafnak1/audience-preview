import { Component, inject } from '@angular/core';
import { AudienceApi, AudienceFilters } from './audience/audience-api';
import { toSignal } from '@angular/core/rxjs-interop';
import { FilterForm } from './audience/filter-form/filter-form';

@Component({
  imports: [FilterForm],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly audienceApi = inject(AudienceApi);
  protected readonly options = toSignal(this.audienceApi.options());
  protected onFiltersChange(filters: AudienceFilters): void {
    console.log(filters)
  }
}
