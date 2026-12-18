/**
 * True when `host` is one of `domains` exactly, or a subdomain of one.
 *
 * Use this instead of `url.host.includes("example.com")`, which also matches
 * attacker-controlled hosts such as `example.com.evil.test` and `notexample.com`
 * and would route them to the browser holding the real session.
 */
export const isDomain = (host: string, ...domains: string[]): boolean =>
	domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
