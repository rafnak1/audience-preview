import { Component, DestroyRef, inject, input, OnInit, output } from '@angular/core';
import { AudienceFilters, AudienceOptions } from '../audience-api';
import { AbstractControl, FormControl, FormControlOptions, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { asapScheduler, filter, map, observeOn, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


const controlIntegerValidator: ValidatorFn = (control: AbstractControl) => (control.value == null || Number.isInteger(control.value)) ? null : { notInteger: true }
const controlMinMaxAgeValidator: ValidatorFn = (group: AbstractControl) => {
  const minAge: number = group.get('minAge')?.value
  const maxAge: number = group.get('maxAge')?.value
  return (minAge == null || maxAge == null || minAge <= maxAge) ? null : { minGreaterThanMax: true }
}
const ageFormControlOpts = { nonNullable: true, validators: [Validators.required, Validators.min(18), Validators.max(100), controlIntegerValidator] } satisfies FormControlOptions

type FormFilters = { region: string | null, minAge: number, maxAge: number, interests: Record<string, boolean> }
const formFiltersToAudienceFilters = (value: FormFilters): AudienceFilters => {
  return {
    ...(value.region !== null && {region: value.region}),
    minAge: value.minAge,
    maxAge: value.maxAge,
    interests: Object.entries(value.interests).filter(([, checked]) => checked).map(([interest, ]) => interest)
  }
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-filter-form',
  styleUrl: './filter-form.css',
  templateUrl: './filter-form.html',
})
export class FilterForm implements OnInit{
  public readonly options = input.required<AudienceOptions>();
  public readonly filtersChange = output<AudienceFilters>();

  protected readonly form = new FormGroup({
    region: new FormControl<string | null>(null),
    minAge: new FormControl(18, ageFormControlOpts),
    maxAge: new FormControl(100, ageFormControlOpts),
    interests: new FormGroup<Record<string, FormControl<boolean>>>({})
  }, controlMinMaxAgeValidator)

  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    for (const interest of this.options().interests) {
      this.form.controls.interests.addControl(interest, new FormControl(false, {nonNullable: true}))
    }

    this.form.valueChanges.pipe(
      startWith(null),
      filter(() => this.form.valid),
      map(() => formFiltersToAudienceFilters(this.form.getRawValue())),
      observeOn(asapScheduler),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(filters => this.filtersChange.emit(filters))
  }
}