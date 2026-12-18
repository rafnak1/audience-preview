import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterForm } from './filter-form';

describe('FilterForm', () => {
  let component: FilterForm;
  let fixture: ComponentFixture<FilterForm>;

  async function setInput(name: string, value: string) {
    const input: HTMLInputElement = fixture.nativeElement.querySelector(`input[formControlName="${name}"]`)
    input.value = value
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterForm],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterForm);
    fixture.componentRef.setInput('options', {
      regions: ['Norte', 'Leste'],
      interests: ['Viagem', 'Videogames'],
    });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

it('shows an error and emits nothing when minAge > maxAge', async () => {
  const emitted = vi.fn();
  component.filtersChange.subscribe(emitted);

  await setInput('minAge', '70')
  expect(emitted).toHaveBeenCalledWith(expect.objectContaining({ minAge: 70, maxAge: 100 }));
  emitted.mockClear()

  await setInput('maxAge', '30')
  expect(emitted).not.toHaveBeenCalled()
  expect(fixture.nativeElement.textContent).toContain('A idade mínima não pode ser maior que a máxima.')
});
});
