import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Invoice } from '../../models/invoice.model';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '../../../../shared/pipes/money-pipe';

@Component({
  imports: [RouterLink, MoneyPipe, DatePipe],
  selector: 'tr[app-invoice-row]',
  styleUrl: './invoice-row.scss',
  templateUrl: './invoice-row.html',
})
export class InvoiceRow {
  readonly invoice = input.required<Invoice>();
}
