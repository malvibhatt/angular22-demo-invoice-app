/*
Purpose: build params without the empty ones
*/

import { HttpParams } from '@angular/common/http';

export function toHttpParams(
  query: Record<string, string | number | undefined | null>,
): HttpParams {
  let params = new HttpParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params = params.set(key, value);
    }
  }

  return params;
}
