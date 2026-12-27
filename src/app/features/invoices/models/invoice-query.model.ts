import { InvoiceStatus } from './invoice.model';

export interface InvoiceQuery {
  page?: number;
  pageSize?: number;
  customerId?: number;
  currency?: string;
  status?: InvoiceStatus;
}
