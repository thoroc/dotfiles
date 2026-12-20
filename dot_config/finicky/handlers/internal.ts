import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { INTERNAL_AWS_DOMAIN, WORK_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

export const internalHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, INTERNAL_AWS_DOMAIN);
	},
	browser: WORK_BROWSER,
};
