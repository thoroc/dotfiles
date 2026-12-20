import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { WORK_BROWSER } from "../config.ts";

export const sonarcloudHandler: BrowserHandler = {
	match: (url: URL) => {
		return url.host === "sonarcloud.io" || url.host === "sonarcloud.com";
	},
	browser: WORK_BROWSER,
};
