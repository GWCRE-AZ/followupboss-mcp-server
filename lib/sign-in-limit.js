/**
 * Slows down password guessing on the public sign-in page. Counts wrong passwords per visitor address and in total, in
 * memory. Apps that are already signed in are not affected: only POST /oauth/authorize goes through here.
 */
export function signInLimit({ perAddress = 8, overall = 60, windowMs = 15 * 60 * 1000, now = Date.now } = {}) {
  const misses = new Map();
  const recent = key => {
    const list = (misses.get(key) || []).filter(at => at > now() - windowMs);
    if (list.length) misses.set(key, list); else misses.delete(key);
    return list;
  };
  const wait = (key, limit) => {
    const list = recent(key);
    return list.length >= limit ? Math.ceil((list[0] + windowMs - now()) / 1000) : 0;
  };

  return function limitSignIn(req, res, next) {
    if (req.method !== 'POST') return next();
    const address = `ip:${req.headers['cf-connecting-ip'] || req.ip || req.socket?.remoteAddress || 'unknown'}`;
    const seconds = Math.max(wait(address, perAddress), wait('all', overall));
    if (seconds > 0) {
      res.set('Retry-After', String(seconds));
      return res.status(429).send(`Too many wrong passwords. Try again in ${Math.ceil(seconds / 60)} minutes.`);
    }
    res.on('finish', () => {
      const location = String(res.getHeader('location') || '');
      const wrong = res.statusCode === 401 || res.statusCode === 403
        || (res.statusCode >= 300 && res.statusCode < 400 && location.startsWith('/oauth/authorize') && /[?&]err=/.test(location));
      if (wrong) {
        for (const key of [address, 'all']) misses.set(key, [...recent(key), now()]);
        if (misses.size > 5000) for (const key of [...misses.keys()]) recent(key);
      } else if (res.statusCode >= 300 && res.statusCode < 400) {
        misses.delete(address);
      }
    });
    next();
  };
}
