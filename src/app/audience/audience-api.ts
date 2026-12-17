import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

export interface AudienceOptions {
  regions: string[];
  interests: string[];
}


export interface AudienceFilters {
  region?: string;
  minAge: number;
  maxAge: number;
  interests: string[];
}

@Service()
export class AudienceApi {
  private readonly http = inject(HttpClient);
  options(): Observable<AudienceOptions> {
    return this.http.get<AudienceOptions>('/api/audiences/options');
  }
}