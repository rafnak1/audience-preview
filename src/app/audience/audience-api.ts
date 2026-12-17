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

export interface AudiencePreview {
  count: number;
  byRegion: Record<string, number>;
}

@Service()
export class AudienceApi {
  private readonly http = inject(HttpClient);
  
  options(): Observable<AudienceOptions> {
    return this.http.get<AudienceOptions>('/api/audiences/options');
  }

  preview(filters: AudienceFilters): Observable<AudiencePreview> {
    const {region, ...rest} = filters;
    return this.http.get<AudiencePreview>('/api/audiences/preview', {
      params: {
        ...(region != null && {region}),
        ...rest
      }
    }) 
  }
}