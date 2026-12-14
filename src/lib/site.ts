/** The public site origin, used for absolute URLs in the sitemap, robots.txt, Open Graph and structured data. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
export const SITE_NAME = 'Wildward';
export const absolute = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** Who builds and runs the site: the owner's GitHub profile (owner decision, D-092). Named on /about and /terms. */
export const OPERATOR = { name: 'Rustamovmu', url: 'https://github.com/Rustamovmu' } as const;

/**
 * True when the public site is plain HTTP on a real address: the owner's server reached by IP, with no domain and so no
 * certificate (D-092). Pages that take a new password then say it travels unencrypted. Loopback (development, e2e) does
 * not count.
 */
export const PLAIN_HTTP = SITE_URL.startsWith('http://') && !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(SITE_URL);

/** Serializes JSON-LD for a <script> tag. "<" is escaped so the data can never close the script element. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
