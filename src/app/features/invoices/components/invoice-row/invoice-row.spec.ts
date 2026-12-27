import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { InvoiceRow } from './invoice-row';
import { Invoice } from '../../models/invoice.model';

describe('InvoiceRow', () => {
  let component: InvoiceRow;
  let fixture: ComponentFixture<InvoiceRow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvoiceRow],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(InvoiceRow);
    fixture.componentRef.setInput('invoice', {
      id: 1,
      customerId: 3,
      number: 'INV-2026-0001',
      amountMinor: 698299,
      currency: 'USD',
      status: 'draft',
      issuedAt: '2026-03-31T09:00:00Z',
      dueAt: '2026-04-30T09:00:00Z',
    } satisfies Invoice);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
