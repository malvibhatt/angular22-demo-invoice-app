import { computed, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { debounceTime, distinctUntilChanged, pipe, switchMap, tap } from 'rxjs';
import { Invoice, InvoiceStatus } from '../models/invoice.model';
import { StatusFilter } from './invoices.actions';
import { InvoiceService } from '../services/invoice-service';
import { STATUS_ALL } from '../constants/filter';

// 1. State shape. A plain object, not EntityState: no ids/entities map here, so
//    the Part A vs Part B line count stays an honest comparison.
type InvoicesState = {
  invoices: Invoice[];
  loading: boolean;
  error: string | null;
  status: StatusFilter; // server-side
  customerId: string; // server-side
  search: string; // client-side
};

const initialState: InvoicesState = {
  invoices: [],
  loading: false,
  error: null,
  status: STATUS_ALL,
  customerId: '',
  search: '',
};

export const InvoiceStore = signalStore(
  // no providedIn, so the store is provided by whoever lists it in `providers`.
  // That is the one real loss vs Part A: lifetime is now the component, not the route.

  // 2. withState turns every key into a readonly signal: store.loading(), store.status() ...
  //    This is what replaces the generated selectors from createFeature.
  withState(initialState),

  // 3. withComputed replaces extraSelectors. Same memoization as createSelector,
  //    but no dependency list: signals track their own reads.
  withComputed(({ invoices, search }) => ({
    visibleInvoices: computed(() => {
      const query = search().trim().toLowerCase();
      // same array reference when empty, so totalsByCurrency keeps its cached value
      return query
        ? invoices().filter((invoice) => invoice.number.toLowerCase().includes(query))
        : invoices();
    }),
  })),

  // A second withComputed block, because totalsByCurrency reads visibleInvoices,
  // which only exists after the block above. Order is the dependency graph.
  withComputed(({ visibleInvoices }) => ({
    totalsByCurrency: computed(() => {
      const totals = new Map<string, number>();
      for (const invoice of visibleInvoices()) {
        totals.set(invoice.currency, (totals.get(invoice.currency) ?? 0) + invoice.amountMinor);
      }
      return [...totals].map(([currency, amountMinor]) => ({ currency, amountMinor }));
    }),
  })),

  // 4. withMethods replaces the actions, the reducer and the effects at once.
  withMethods((store, invoiceService = inject(InvoiceService)) => {
    // The async one. rxMethod is the effect: it owns a stream, so RxJS operators
    // still apply, and it unsubscribes with the store's injector.
    const load = rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        // reading state here is the Part A "reducers run before effects" trick:
        // the filter patches landed before this fetch starts
        switchMap(() => {
          const status = store.status();
          const customerId = store.customerId();

          return invoiceService
            .loadInvoices({
              ...(customerId ? { customerId: Number(customerId) } : {}),
              ...(status !== STATUS_ALL ? { status: status as InvoiceStatus } : {}),
            })
            .pipe(
              // tapResponse keeps the outer stream alive on error, the same job
              // the inner catchError did in Part A. Without it one failure is fatal.
              tapResponse({
                next: (invoices) => patchState(store, { invoices, loading: false }),
                error: (err: HttpErrorResponse) =>
                  patchState(store, { error: err.message, loading: false }),
              }),
            );
        }),
      ),
    );

    return {
      load,

      // Sync writers. Each one is an action plus its reducer case, collapsed.
      setStatus(status: StatusFilter): void {
        patchState(store, { status });
        load();
      },

      // Debounced writer: state updates on every keystroke so the input stays
      // responsive, but the fetch waits. Part A split this across a reducer case
      // and a debounceTime inside the effect.
      setCustomerId: rxMethod<string>(
        pipe(
          tap((customerId) => patchState(store, { customerId })),
          debounceTime(400),
          distinctUntilChanged(),
          tap(() => load()),
        ),
      ),

      // Client-side filter, so no fetch and no loading flag.
      setSearch(search: string): void {
        patchState(store, { search });
      },
    };
  }),

  // 5. withHooks replaces dispatching `opened()` from the component constructor.
  //    The store starts its own first load, so the page does not have to know.
  withHooks({
    onInit: ({ load }) => load(),
  }),
);
