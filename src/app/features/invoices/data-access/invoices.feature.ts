import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { Invoice } from '../models/invoice.model';
import { InvoicesApiActions, InvoicesPageActions, StatusFilter } from './invoices.actions';
import { STATUS_ALL } from '../constants/filter';

// 1. State shape. Extend EntityState to get { ids, entities } for free.
export interface InvoicesState extends EntityState<Invoice> {
  loading: boolean;
  error: string | null;
  status: StatusFilter; // server-side
  customerId: string; // server-side
  search: string; // client-side
}

// 2. The adapter. No sortComparer: the server decides the order.
const invoiceAdapter = createEntityAdapter<Invoice>();

// 3. Initial state. getInitialState merges your fields onto { ids: [], entities: {} }.
const initialState: InvoicesState = invoiceAdapter.getInitialState({
  loading: false,
  error: null,
  status: STATUS_ALL,
  customerId: '',
  search: '',
});

export const invoicesFeature = createFeature({
  name: 'invoices', // the key in the global state tree

  reducer: createReducer(
    initialState,

    on(InvoicesPageActions.opened, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),

    on(InvoicesPageActions.statusFilterChanged, (state, { status }) => ({
      ...state,
      status,
      loading: true,
    })),

    on(InvoicesPageActions.customerFilterChanged, (state, { customerId }) => ({
      ...state,
      customerId,
      loading: true,
    })),

    // client-side filter, so no fetch and no loading flag
    on(InvoicesPageActions.searchChanged, (state, { search }) => ({
      ...state,
      search,
    })),

    on(InvoicesApiActions.loadSuccess, (state, { invoices }) =>
      invoiceAdapter.setAll(invoices, { ...state, loading: false, error: null }),
    ),

    on(InvoicesApiActions.loadFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error: error,
    })),
  ),

  // 4. Derived readers. selectLoading, selectError, selectStatus, selectCustomerId
  //    and selectSearch are generated from the state keys.
  extraSelectors: ({ selectInvoicesState, selectSearch }) => {
    const { selectAll, selectEntities, selectIds, selectTotal } =
      invoiceAdapter.getSelectors(selectInvoicesState);

    const selectVisibleInvoices = createSelector(selectAll, selectSearch, (invoices, search) => {
      const query = search.trim().toLowerCase();
      // same reference when empty, so downstream selectors keep their cache
      return query
        ? invoices.filter((invoice) => invoice.number.toLowerCase().includes(query))
        : invoices;
    });

    const selectTotalsByCurrency = createSelector(selectVisibleInvoices, (invoices) => {
      const totals = new Map<string, number>();
      for (const invoice of invoices) {
        totals.set(invoice.currency, (totals.get(invoice.currency) ?? 0) + invoice.amountMinor);
      }
      return [...totals].map(([currency, amountMinor]) => ({ currency, amountMinor }));
    });

    return {
      selectAll,
      selectEntities,
      selectIds,
      selectEntityCount: selectTotal, // renamed: the adapter's selectTotal is a count
      selectVisibleInvoices,
      selectTotalsByCurrency,
    };
  },
});
