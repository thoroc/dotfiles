import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { OPSGENIE_HOST, WORK_BROWSER } from "../config.ts";

export const opsgenieHandler: BrowserHandler = {
	match: (url: URL) => {
		return url.host === OPSGENIE_HOST;
	},
	browser: WORK_BROWSER,
};
