import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { InvoiceService } from '../../services/invoice-service';
import { Invoice, InvoiceStatus } from '../../models/invoice.model';
import { InvoiceRow } from '../../components/invoice-row/invoice-row';
import { MoneyPipe } from '../../../../shared/pipes/money-pipe';
import { InvoiceChart } from '../../components/invoice-chart/invoice-chart';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
const STATUS_ALL = 'All';
@Component({
  imports: [InvoiceRow, MoneyPipe, InvoiceChart],
  selector: 'app-invoice-list-page',
  styleUrl: './invoice-list-page.scss',
  templateUrl: './invoice-list-page.html',
})
export class InvoiceListPage {
  private readonly invoiceService = inject(InvoiceService);
  readonly statusQuery = signal<InvoiceStatus | typeof STATUS_ALL>(STATUS_ALL);
  readonly customerQuery = signal('');
  private readonly status$ = toObservable(this.statusQuery).pipe(distinctUntilChanged());
  private readonly customerId$ = toObservable(this.customerQuery).pipe(
    debounceTime(400),
    distinctUntilChanged(),
  );

  private readonly invoices = toSignal(
    combineLatest([this.status$, this.customerId$]).pipe(
      switchMap(([status, customerId]) =>
        this.invoiceService
          .loadInvoices({
            ...(customerId ? { customerId: Number(customerId) } : {}),
            ...(status !== STATUS_ALL ? { status } : {}),
          })
          .pipe(catchError(() => of([] as Invoice[]))),
      ),
    ),
    { initialValue: [] as Invoice[] },
  );

  readonly totalsByCurrency = computed(() => {
    const totals = new Map<string, number>();
    for (const invoice of this.invoices()) {
      totals.set(invoice.currency, (totals.get(invoice.currency) ?? 0) + invoice.amountMinor);
    }
    return [...totals].map(([currency, amountMinor]) => ({ currency, amountMinor }));
  });
}
