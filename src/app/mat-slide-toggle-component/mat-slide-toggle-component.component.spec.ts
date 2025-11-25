import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MatSlideToggleComponentComponent } from './mat-slide-toggle-component.component';

describe('MatSlideToggleComponentComponent', () => {
  let component: MatSlideToggleComponentComponent;
  let fixture: ComponentFixture<MatSlideToggleComponentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MatSlideToggleComponentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MatSlideToggleComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
