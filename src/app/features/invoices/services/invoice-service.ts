import { inject, Service } from '@angular/core';
import { InvoiceApi } from '../data-access/invoice-api';
import { Observable, map } from 'rxjs';
import { Invoice } from '../models/invoice.model';
import { InvoiceQuery } from '../models/invoice-query.model';

@Service()
export class InvoiceService {
  private readonly api = inject(InvoiceApi);

  loadInvoices(query: InvoiceQuery = {}): Observable<Invoice[]> {
    return this.api.getInvoices(query).pipe(map((res) => res.data));
  }

  loadInvoice(id: number): Observable<Invoice> {
    return this.api.getInvoice(id);
  }
}
