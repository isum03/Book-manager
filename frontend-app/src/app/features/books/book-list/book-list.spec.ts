import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookManagerComponent } from './book-list';

describe('BookManagerComponent', () => {
  let component: BookManagerComponent;
  let fixture: ComponentFixture<BookManagerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookManagerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookManagerComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
