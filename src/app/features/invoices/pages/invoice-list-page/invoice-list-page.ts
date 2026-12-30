import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { InvoiceRow } from '../../components/invoice-row/invoice-row';
import { MoneyPipe } from '../../../../shared/pipes/money-pipe';
import { InvoiceChart } from '../../components/invoice-chart/invoice-chart';
import { invoicesFeature } from '../../data-access/invoices.feature';
import { InvoicesPageActions, StatusFilter } from '../../data-access/invoices.actions';

@Component({
  imports: [InvoiceRow, MoneyPipe, InvoiceChart],
  selector: 'app-invoice-list-page',
  styleUrl: './invoice-list-page.scss',
  templateUrl: './invoice-list-page.html',
})
export class InvoiceListPage {
  private readonly store = inject(Store);

  readonly invoices = this.store.selectSignal(invoicesFeature.selectVisibleInvoices);
  readonly allInvoices = this.store.selectSignal(invoicesFeature.selectAll);
  readonly totalsByCurrency = this.store.selectSignal(invoicesFeature.selectTotalsByCurrency);
  readonly loading = this.store.selectSignal(invoicesFeature.selectLoading);
  readonly error = this.store.selectSignal(invoicesFeature.selectError);
  readonly status = this.store.selectSignal(invoicesFeature.selectStatus);
  readonly customerId = this.store.selectSignal(invoicesFeature.selectCustomerId);
  readonly search = this.store.selectSignal(invoicesFeature.selectSearch);

  constructor() {
    this.store.dispatch(InvoicesPageActions.opened());
  }

  onStatusChange(event: Event) {
    const status = (event.target as HTMLSelectElement).value as StatusFilter;
    this.store.dispatch(InvoicesPageActions.statusFilterChanged({ status }));
  }

  onCustomerChange(event: Event) {
    const customerId = (event.target as HTMLInputElement).value;
    this.store.dispatch(InvoicesPageActions.customerFilterChanged({ customerId }));
  }

  onSearchChange(event: Event) {
    const search = (event.target as HTMLInputElement).value;
    this.store.dispatch(InvoicesPageActions.searchChanged({ search }));
  }
}
