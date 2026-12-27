# Angular 22 Invoice Demo

A small invoice application built as a hands-on way to understand modern Angular, one concept at a time.

Rather than a finished product, this is a teaching app. Each phase takes one group of Angular topics, builds something real with them against a live API, and lands as its own commit. Reading the commits in order is the point: you can see each concept arrive, what it replaced, and why.

## What it does

Lists invoices from a public dummy API, filters them by status and customer, shows totals grouped by currency, charts the breakdown by status, and opens a detail page per invoice.

The data comes from the [Freak Integration dummy invoices API](https://freakintegration.com/dummy-api/invoices) (`https://api.freakintegration.com/v1/invoices`). No API key, no setup. Two quirks of that API shape the code in useful ways:

- It has **no free-text search parameter**. Supported filters are `page`, `pageSize`, `sort`, `customerId`, `currency` and `status` only. The customer filter is therefore a numeric ID, not a text search.
- Invoices arrive in **three currencies** (USD, GBP, EUR) with amounts in **minor units** (`amountMinor: 698299` means 6982.99). Totals are grouped per currency rather than summed into one meaningless number.

## Stack

- Angular 22 (standalone components, built-in control flow, signals)
- **Zoneless.** `zone.js` is not a dependency. Angular 22 creates zoneless apps by default, so no `provideZonelessChangeDetection()` call is needed.
- **OnPush by default.** From Angular 22, `ChangeDetectionStrategy.OnPush` is the baseline. The old `Default` is now `Eager` and the `Default` name is deprecated.
- TypeScript, SCSS, Prettier
- Vitest with jsdom for unit tests
- ApexCharts via `ng-apexcharts`

## Running it

The Angular CLI needs Node v22.22.3+, v24.15.0+ or v26.0.0+.

```bash
npm install
npm start          # dev server on http://localhost:4200
npm run build      # production build into dist/
npm test           # unit tests
```

## Concepts by phase

| Phase | Topics                                                | What gets built                                                                            |
| ----- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1     | Angular core: signals, change detection, lazy loading | Signal-driven invoice list, lazy detail route, deferred chart                              |
| 2     | State management: NgRx Store and SignalStore          | The invoices feature in NgRx, then rebuilt with SignalStore to compare                     |
| 3     | Performance and browser fundamentals                  | Lighthouse report and a Performance trace, with one real problem fixed                     |
| 4     | Micro-frontends                                       | A shell with two remotes using Native Federation                                           |
| 5     | Security and testing                                  | Unit tests for components and effects, plus a Playwright end-to-end test                   |
| 6     | Standards, design systems, accessibility, i18n        | An accessible shared component in a library, with a Storybook story                        |
| 7     | Frontend architecture                                 | Folder structure, feature boundaries, smart vs presentational components, upgrade strategy |

Later phases build on the same app, so nothing is thrown away.

## Phase 1: Angular core

Topics covered, and where to look for each.

**Change detection.** How Angular keeps the DOM in sync with data, what marks a component dirty, and why OnPush skips work. Since OnPush is now the default, the interesting question is the reverse one: when would you opt a component into `Eager`.

**Zoneless Angular.** What replaces Zone.js as the signal that something changed, and what breaks without it. Mutating a plain class property inside a callback no longer updates anything, because nothing tells Angular about it.

**Signals.** `signal` for state, `computed` for anything derived, `effect` reserved for genuine side effects. [`invoice-list-page.ts`](src/app/features/invoices/pages/invoice-list-page/invoice-list-page.ts) holds the filter state in signals and derives the currency totals with a `computed`. [`invoice-row.ts`](src/app/features/invoices/components/invoice-row/invoice-row.ts) takes a signal input with `input.required<Invoice>()`.

**Signals with RxJS.** Signals hold a value now; observables model events over time. The list page keeps filter state in signals, converts to a stream with `toObservable`, applies `debounceTime` and `switchMap` so typing is throttled and stale requests are cancelled, then converts back with `toSignal`. Two filter sources with different timing requirements are merged with `combineLatest`, so the dropdown responds instantly while typing is debounced.

**The in-place mutation trap.** Signal inputs compare with `Object.is`, so changing a property on an existing object is invisible to the child component. The data updates, the screen does not, and touching anything unrelated appears to "fix" it. The cure is an immutable update: build a new object for the row that changed and pass the rest through untouched.

**Lazy loading, at three levels.**

- Routes: [`app.routes.ts`](src/app/app.routes.ts) loads the invoices feature with `loadChildren`, and [`invoices.routes.ts`](src/app/features/invoices/invoices.routes.ts) loads each page with `loadComponent`.
- Template: the chart sits behind `@defer (on viewport)` with a fixed-size `@placeholder`, so the layout does not shift when it arrives.
- Prefetching: `prefetch on idle` fetches the code early but still renders on the trigger.

Worth knowing: **code splitting and lazy loading are different things.** Splitting is a build-time decision to emit several files; lazy loading is a runtime decision about when to fetch one. `ng-apexcharts` already code-splits ApexCharts internally, so `@defer` did not create a new chunk here. What it changed was _when_ that existing chunk gets requested, which shows up in the Network panel and not in the build output.

**Built-in control flow.** `@if`, `@for` with `track`, and `@empty`. Tracking by a stable ID lets Angular keep the DOM rows that did not change instead of rebuilding the list.

**Routing details.** `withComponentInputBinding()` binds route params straight to component inputs, so the detail page declares `id = input.required({ transform: numberAttribute })` instead of injecting `ActivatedRoute`. The transform is there because route params always arrive as strings.

Navigating from `/invoices/1` to `/invoices/2` reuses the same component instance, so `ngOnInit` does not run again. Fetching in a lifecycle hook would leave the first invoice on screen forever. The detail page drives its request from the `id` signal instead, so a param change refetches.

## Project structure

```
src/app/
  core/                 app-wide concerns: interceptors, layout, error handling
  features/invoices/
    components/         presentational pieces (row, chart, filters, summary)
    data-access/        HTTP layer, one method per endpoint
    models/             Invoice, InvoiceQuery and response types
    pages/              routed views
    services/           feature logic, maps API shapes to domain shapes
  shared/
    pipes/              MoneyPipe
    ui/                 reusable presentational components
    utils/              query param helpers
```

Two layers sit between the component and the network on purpose. `data-access` knows URLs and response envelopes; `services` exposes domain types so no component needs to know the API wraps results in `data`.

## Notes worth keeping

- `MoneyPipe` formats minor units with `Intl.NumberFormat` and derives the decimal exponent from the currency rather than dividing by 100. Not every currency has two decimal places: JPY has none, KWD has three.
- `HttpParams` is immutable. `params.set()` returns a new instance, so the result has to be reassigned.
- An empty `customerId` is a 400 from this API, not an ignored parameter, so empty values are stripped before the request is built.
- `catchError` belongs **inside** the `switchMap`, not after it. An error reaching the outer stream kills it permanently and the filter silently stops working.
- `toSignal` needs an `initialValue` whenever the source cannot emit synchronously. `requireSync: true` would throw at runtime against any chain containing a `debounceTime`.
