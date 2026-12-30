import { inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  merge,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { InvoiceService } from '../services/invoice-service';
import { InvoicesApiActions, InvoicesPageActions } from './invoices.actions';
import { invoicesFeature } from './invoices.feature';
import { STATUS_ALL } from '../constants/filter';

export const loadInvoices = createEffect(
  (actions$ = inject(Actions), store = inject(Store), invoiceService = inject(InvoiceService)) => {
    // fires straight away
    const immediate$ = actions$.pipe(
      ofType(InvoicesPageActions.opened, InvoicesPageActions.statusFilterChanged),
    );

    // typing waits, so one request instead of one per keystroke
    const debounced$ = actions$.pipe(
      ofType(InvoicesPageActions.customerFilterChanged),
      debounceTime(400),
      distinctUntilChanged((a, b) => a.customerId === b.customerId),
    );

    return merge(immediate$, debounced$).pipe(
      // reducers run before effects, so the state read here is already up to date
      concatLatestFrom(() => [
        store.select(invoicesFeature.selectStatus),
        store.select(invoicesFeature.selectCustomerId),
      ]),
      switchMap(([, status, customerId]) =>
        invoiceService
          .loadInvoices({
            ...(customerId ? { customerId: Number(customerId) } : {}),
            ...(status !== STATUS_ALL ? { status } : {}),
          })
          .pipe(
            map((invoices) => InvoicesApiActions.loadSuccess({ invoices })),
            // inside the inner pipe: outside, one failure kills the effect for good
            catchError((err: HttpErrorResponse) =>
              of(InvoicesApiActions.loadFailure({ error: err.message })),
            ),
          ),
      ),
    );
  },
  { functional: true },
);

export const showLoadFailure = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(InvoicesApiActions.loadFailure),
      tap(({ error }) => console.error('[Invoices] load failed:', error)),
    ),
  { functional: true, dispatch: false }, // no action comes back out
);
