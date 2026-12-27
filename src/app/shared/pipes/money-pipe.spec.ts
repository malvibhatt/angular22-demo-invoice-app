import { TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { MoneyPipe } from './money-pipe';

describe('MoneyPipe', () => {
  function pipeFor(locale: string): MoneyPipe {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [MoneyPipe, { provide: LOCALE_ID, useValue: locale }],
    });
    return TestBed.inject(MoneyPipe);
  }

  it('formats minor units as currency', () => {
    expect(pipeFor('en-US').transform(698299, 'USD')).toBe('$6,982.99');
  });

  it('handles a zero-decimal currency', () => {
    expect(pipeFor('en-US').transform(1500, 'JPY')).toBe('¥1,500');
  });

  it('returns an empty string for null', () => {
    expect(pipeFor('en-US').transform(null, 'USD')).toBe('');
  });
});
