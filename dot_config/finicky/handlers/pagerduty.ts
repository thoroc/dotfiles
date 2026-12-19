import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const pagerdutyHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, "pagerduty.com");
	},
	browser: FIREFOX_APP.bundleId,
};
