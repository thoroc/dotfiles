import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const snykHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, "snyk.io");
	},
	browser: FIREFOX_APP.bundleId,
};
