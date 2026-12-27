import { Routes } from '@angular/router';

export const INVOICE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/invoice-list-page/invoice-list-page').then((m) => m.InvoiceListPage),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/invoice-detail-page/invoice-detail-page').then((m) => m.InvoiceDetailPage),
  },
];
