const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const DROPPED_CONNECTIONS = new Set(['ECONNRESET', 'EPIPE', 'EAI_AGAIN', 'ERR_NETWORK']);

export function retryAfterMs(headers = {}, now = Date.now()) {
  const raw = headers['retry-after'] ?? headers['Retry-After'];
  if (raw === undefined) return null;
  const seconds = Number(raw);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(raw);
  return Number.isFinite(date) ? Math.max(0, date - now) : null;
}

export async function requestWithRetry(operation, options = {}) {
  const {
    method = 'get',
    maxRetries = 3,
    baseDelayMs = 500,
    maxDelayMs = 15_000,
    retryUnsafe = false,
    sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
  } = options;
  const normalizedMethod = String(method).toLocaleLowerCase();
  const safeToRetry = retryUnsafe || ['get', 'head', 'options', 'put'].includes(normalizedMethod);

  for (let attempt = 0; ; attempt++) {
    try {
      return await operation(attempt);
    } catch (error) {
      const status = error.response?.status;
      // 429 means the request was turned away before anything happened, so even a POST can be repeated. A connection
      // that drops while reading is safe to repeat too; one that timed out is not worth another long wait.
      const dropped = !error.response && normalizedMethod === 'get' && DROPPED_CONNECTIONS.has(error.code);
      const retryable = dropped || RETRYABLE_STATUSES.has(status);
      const allowed = status === 429 || (safeToRetry && retryable);
      if (!allowed || attempt >= maxRetries) {
        error.retry = { attempts: attempt + 1, exhausted: attempt >= maxRetries, retryable };
        throw error;
      }
      const headerDelay = retryAfterMs(error.response?.headers);
      const exponential = baseDelayMs * (2 ** attempt);
      const jitter = Math.floor(exponential * 0.2 * Math.random());
      await sleep(Math.min(maxDelayMs, headerDelay ?? (exponential + jitter)));
    }
  }
}

export async function runBounded(items, worker, options = {}) {
  const concurrency = Math.max(1, Math.min(Number(options.concurrency) || 2, Number(options.maxConcurrency) || 5));
  const results = new Array(items.length);
  let cursor = 0;

  async function lane() {
    while (true) {
      const index = cursor++;
      if (index >= items.length) return;
      try {
        results[index] = await worker(items[index], index);
      } catch (error) {
        results[index] = {
          success: false,
          error: error.response?.data?.errorMessage || error.response?.data?.error?.errorMessage || error.message,
          status: error.response?.status,
          retry: error.retry
        };
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, lane));
  return results;
}
