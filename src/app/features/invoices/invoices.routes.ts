import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { invoicesFeature } from './data-access/invoices.feature';
import * as invoicesEffects from './data-access/invoices.effects';

export const INVOICE_ROUTES: Routes = [
  {
    path: '',
    // on the parent, so both pages share one slice and filters survive navigation
    providers: [provideState(invoicesFeature), provideEffects(invoicesEffects)],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/invoice-list-page/invoice-list-page').then((m) => m.InvoiceListPage),
      },
      {
        // before ':id', or 'signals' is read as an invoice id
        path: 'signals',
        loadComponent: () =>
          import('./pages/invoice-list-signals-page/invoice-list-signals-page').then(
            (m) => m.InvoiceListSignalsPage,
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./pages/invoice-detail-page/invoice-detail-page').then(
            (m) => m.InvoiceDetailPage,
          ),
      },
    ],
  },
];
