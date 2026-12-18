import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const sonarcloudHandler: BrowserHandler = {
	match: (url: URL) => {
		return url.host === "sonarcloud.io" || url.host === "sonarcloud.com";
	},
	browser: FIREFOX_APP.bundleId,
};
