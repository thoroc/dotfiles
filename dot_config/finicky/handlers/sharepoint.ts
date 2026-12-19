import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { SHAREPOINT_TENANT } from "../config.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const sharepointHandler: BrowserHandler = {
	match: (url: URL) => {
		return url.host === `${SHAREPOINT_TENANT}.sharepoint.com`;
	},
	browser: FIREFOX_APP.bundleId,
};
