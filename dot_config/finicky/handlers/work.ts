import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { INTRANET_HOST } from "../config.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const workHandler: BrowserHandler = {
	match: [
		// intranet
		(url: URL) => url.host === INTRANET_HOST,
		// Oracle
		(url: URL) => isDomain(url.host, "oraclecloud.com", "oracle.com"),
		// Mailjet tracking links
		(url: URL) =>
			isDomain(url.host, "mjt.lu") && url.pathname.startsWith("/lnk/"),
		// Power Automate
		(url: URL) => isDomain(url.host, "powerautomate.com"),
	],
	browser: FIREFOX_APP.bundleId,
};
