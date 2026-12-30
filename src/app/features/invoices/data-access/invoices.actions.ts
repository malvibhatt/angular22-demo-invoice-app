import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Invoice, InvoiceStatus } from '../models/invoice.model';
import { STATUS_ALL } from '../constants/filter';
export type StatusFilter = InvoiceStatus | typeof STATUS_ALL;
export const InvoicesPageActions = createActionGroup({
  source: 'Invoices Page',
  events: {
    Opened: emptyProps(),
    'Status Filter Changed': props<{ status: StatusFilter }>(),
    'Customer Filter Changed': props<{ customerId: string }>(),
    'Search Changed': props<{ search: string }>(),
  },
});

export const InvoicesApiActions = createActionGroup({
  source: 'Invoices API',
  events: {
    'Load Success': props<{ invoices: Invoice[] }>(),
    'Load Failure': props<{ error: string }>(),
  },
});
