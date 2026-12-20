import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { WORK_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

export const servicenowHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, "service-now.com");
	},
	browser: WORK_BROWSER,
};
