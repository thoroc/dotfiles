import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { WORK_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

export const snykHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, "snyk.io");
	},
	browser: WORK_BROWSER,
};
