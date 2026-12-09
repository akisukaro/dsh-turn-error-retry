/**
 * Host half of the turn-error retry bundle. The capability lives entirely in
 * the Client module: it replaces the `turn-error` Chat renderer with the
 * shipped notice plus a Retry button, and sends the retry through the existing
 * Session prompt API. No Host-side state or service is needed.
 */
export function apply() {}
