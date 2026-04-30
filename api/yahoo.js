// api/_yahoo.js
// Shared Yahoo Finance crumb/cookie fetcher — imported by all api functions

let cachedCrumb = null;
let cachedCookie = null;
let cacheTime = 0;
const CACHE_TTL = 25 * 60 * 1000; // 25 minutes

const HEADERS_BASE = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  'Origin': 'https://finance.yahoo.com',
  'Referer': 'https://finance.yahoo.com/',
};

async function fetchFreshCrumb() {
  // Step 1: Hit the consent/home page to get initial cookies
  const homeRes = await fetch('https://finance.yahoo.com/', {
    headers: {
      'User-Agent': HEADERS_BASE['User-Agent'],
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    redirect: 'follow',
  });

  const rawCookie = homeRes.headers.get('set-cookie') || '';
  // Extract just the key=value pairs, drop attributes
  const cookieParts = rawCookie.split(',').map(c => c.split(';')[0].trim()).filter(Boolean);
  const cookie = cookieParts.join('; ');

  // Step 2: Fetch the crumb using those cookies
  const crumbRes = await fetch('https://query2.finance.yahoo.com/v1/test/getcrumb', {
    headers: {
      ...HEADERS_BASE,
      'Cookie': cookie,
    },
  });

  const crumb = await crumbRes.text();

  if (!crumb || crumb.includes('{') || crumb.length > 20) {
    throw new Error('Could not obtain valid crumb from Yahoo Finance');
  }

  cachedCrumb = crumb.trim();
  cachedCookie = cookie;
  cacheTime = Date.now();

  return { crumb: cachedCrumb, cookie: cachedCookie };
}

export async function getYahooCreds(forceRefresh = false) {
  if (!forceRefresh && cachedCrumb && (Date.now() - cacheTime < CACHE_TTL)) {
    return { crumb: cachedCrumb, cookie: cachedCookie };
  }
  return fetchFreshCrumb();
}

export function yahooHeaders(cookie) {
  return {
    ...HEADERS_BASE,
    'Cookie': cookie,
  };
}

export async function yahooFetch(url, { retries = 1 } = {}) {
  let { crumb, cookie } = await getYahooCreds();
  const separator = url.includes('?') ? '&' : '?';
  const fullUrl = `${url}${separator}crumb=${encodeURIComponent(crumb)}`;

  const res = await fetch(fullUrl, { headers: yahooHeaders(cookie) });

  if (res.status === 401 || res.status === 403) {
    if (retries > 0) {
      // Force refresh crumb and retry once
      ({ crumb, cookie } = await getYahooCreds(true));
      const retryUrl = `${url}${separator}crumb=${encodeURIComponent(crumb)}`;
      return fetch(retryUrl, { headers: yahooHeaders(cookie) });
    }
  }

  return res;
}