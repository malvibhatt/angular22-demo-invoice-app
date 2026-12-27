import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InvoiceChart } from './invoice-chart';
import { Invoice } from '../../models/invoice.model';

describe('InvoiceChart', () => {
  let component: InvoiceChart;
  let fixture: ComponentFixture<InvoiceChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvoiceChart],
    }).compileComponents();

    fixture = TestBed.createComponent(InvoiceChart);
    fixture.componentRef.setInput('invoices', [] as Invoice[]);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
