import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Invoice, InvoiceListResponse } from '../models/invoice.model';
import { toHttpParams } from '../../../shared/utils/query-params';
import { InvoiceQuery } from '../models/invoice-query.model';

@Service()
export class InvoiceApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api.freakintegration.com/v1/invoices';

  getInvoices(query: InvoiceQuery = {}): Observable<InvoiceListResponse> {
    const { page = 1, pageSize = 50, ...rest } = query;
    return this.http.get<InvoiceListResponse>(this.baseUrl, {
      params: toHttpParams({ page, pageSize, ...rest }),
    });
  }

  getInvoice(id: number): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.baseUrl}/${id}`);
  }
}
