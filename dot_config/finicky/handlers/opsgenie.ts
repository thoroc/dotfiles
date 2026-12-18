import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { OPSGENIE_HOST } from "../config.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const opsgenieHandler: BrowserHandler = {
	match: (url: URL) => {
		return url.host === OPSGENIE_HOST;
	},
	browser: FIREFOX_APP.bundleId,
};
