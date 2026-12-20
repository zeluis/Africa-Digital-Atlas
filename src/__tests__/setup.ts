// Guard unit tests against accidentally hitting a live local dev server (e.g. port 3000)
// that exists in local development but never exists in GitHub Actions CI.
const originalFetch = globalThis.fetch;

if (typeof originalFetch === 'function') {
  const guardedFetch: typeof fetch = async (input, init) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : typeof input === 'object' && input !== null && 'url' in input
            ? String((input as Request).url)
            : '';

    if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\//i.test(url)) {
      throw new TypeError(
        `Unmocked localhost fetch in unit test: ${url}. Use mockLocalJsonFetch() or vi.spyOn(globalThis, 'fetch').`
      );
    }
    return originalFetch(input, init);
  };

  globalThis.fetch = guardedFetch;
}
