import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { INTERNAL_AWS_DOMAIN } from "../config.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const internalHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, INTERNAL_AWS_DOMAIN);
	},
	browser: FIREFOX_APP.bundleId,
};
