/**
 * settleBeta.ts
 *
 * An observer who rides with a row or with the test charge can be left with a relative speed
 * near 1e-17 by rounding. The labels must then say that it is at rest, not give it a direction.
 */

/** Far above rounding error, and far below the smallest speed the controls can produce. */
const AT_REST_BETA = 1e-9;

export const settleBeta = (beta: number): number => (Math.abs(beta) < AT_REST_BETA ? 0 : beta);
