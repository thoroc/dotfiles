import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const servicenowHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, "service-now.com");
	},
	browser: FIREFOX_APP.bundleId,
};
