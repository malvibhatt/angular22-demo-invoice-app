import { Component, inject, input, numberAttribute } from '@angular/core';
import { InvoiceService } from '../../services/invoice-service';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '../../../../shared/pipes/money-pipe';

@Component({
  imports: [RouterLink, MoneyPipe],
  selector: 'app-invoice-detail-page',
  styleUrl: './invoice-detail-page.scss',
  templateUrl: './invoice-detail-page.html',
})
export class InvoiceDetailPage {
  private readonly invoiceService = inject(InvoiceService);

  readonly id = input.required({ transform: numberAttribute });
  readonly invoice = toSignal(
    toObservable(this.id).pipe(switchMap((id) => this.invoiceService.loadInvoice(id))),
  );
}
