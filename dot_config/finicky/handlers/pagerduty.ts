import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { WORK_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

export const pagerdutyHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, "pagerduty.com");
	},
	browser: WORK_BROWSER,
};
