import { inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';

const formatters = new Map<string, Intl.NumberFormat>();

function formatterFor(locale: string, currency: string): Intl.NumberFormat {
  const key = `${locale}:${currency}`;
  let formatter = formatters.get(key);

  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });
    formatters.set(key, formatter);
  }

  return formatter;
}

@Pipe({
  name: 'money',
})
export class MoneyPipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);

  transform(amountMinor: number | null | undefined, currency: string): string {
    if (amountMinor == null) {
      return '';
    }

    const formatter = formatterFor(this.locale, currency);
    const exponent = formatter.resolvedOptions().maximumFractionDigits ?? 2;

    return formatter.format(amountMinor / 10 ** exponent);
  }
}
