import { TestBed } from '@angular/core/testing';
import { AudienceApi } from './audience-api';

describe('AudienceApi', () => {
  let service: AudienceApi;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AudienceApi);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
