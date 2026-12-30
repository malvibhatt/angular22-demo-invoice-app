import { Component, inject } from '@angular/core';
import { InvoiceRow } from '../../components/invoice-row/invoice-row';
import { MoneyPipe } from '../../../../shared/pipes/money-pipe';
import { InvoiceChart } from '../../components/invoice-chart/invoice-chart';
import { InvoiceStore } from '../../data-access/invoice.store';
import { StatusFilter } from '../../data-access/invoices.actions';

@Component({
  imports: [InvoiceRow, MoneyPipe, InvoiceChart],
  selector: 'app-invoice-list-signals-page',
  // reuses the Part A stylesheet, so the comparison is about state only
  styleUrl: '../invoice-list-page/invoice-list-page.scss',
  templateUrl: './invoice-list-signals-page.html',
  // the store's lifetime is this component. Leaving the page destroys it.
  providers: [InvoiceStore],
})
export class InvoiceListSignalsPage {
  // no selectSignal lines, no dispatch, no constructor. The whole bridge is one inject.
  readonly store = inject(InvoiceStore);

  onStatusChange(event: Event) {
    this.store.setStatus((event.target as HTMLSelectElement).value as StatusFilter);
  }

  onCustomerChange(event: Event) {
    this.store.setCustomerId((event.target as HTMLInputElement).value);
  }

  onSearchChange(event: Event) {
    this.store.setSearch((event.target as HTMLInputElement).value);
  }
}
