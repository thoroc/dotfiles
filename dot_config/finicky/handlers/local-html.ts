import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { CHROME_APP } from "../processes-info.ts";

// Local HTML files (reports, saved pages) open in Chrome. Without this rule
// Finicky sends them to the default browser (Brave).
export const localHtmlHandler: BrowserHandler = {
	match: (url: URL) =>
		url.protocol === "file:" && /\.html?$/i.test(url.pathname),
	browser: CHROME_APP.bundleId,
};
