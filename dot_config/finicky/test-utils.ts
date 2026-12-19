/**
 * Shared test utilities for handler and rewrite tests.
 * NOT a Finicky runtime file — runs under Bun only.
 */

import type {
	OpenUrlOptions,
	UrlMatcher,
	UrlMatcherFunction,
} from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";

const DUMMY_OPTIONS: OpenUrlOptions = { opener: null };

type RewriteUrlFn = (url: URL) => URL;

function evalMatcher(m: UrlMatcher, url: URL, urlStr: string): boolean {
	if (typeof m === "string") return new RegExp(m).test(urlStr);
	if (m instanceof RegExp) return m.test(urlStr);
	return (m as UrlMatcherFunction)(url, DUMMY_OPTIONS);
}

export function matchesHandler(
	match: UrlMatcher | UrlMatcher[],
	urlStr: string,
): boolean {
	const url = new URL(urlStr);
	const matchers = Array.isArray(match) ? match : [match];
	return matchers.some((m) => evalMatcher(m, url, urlStr));
}

export function matchesRewrite(
	match: UrlMatcher | UrlMatcher[],
	urlStr: string,
): boolean {
	const url = new URL(urlStr);
	const matchers = Array.isArray(match) ? match : [match];
	return matchers.some((m) => evalMatcher(m, url, urlStr));
}

export function applyRewrite(rewriteFn: RewriteUrlFn, urlStr: string): string {
	return rewriteFn(new URL(urlStr)).href;
}
