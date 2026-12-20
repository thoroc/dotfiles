import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { SHAREPOINT_TENANT, WORK_BROWSER } from "../config.ts";

export const sharepointHandler: BrowserHandler = {
	match: (url: URL) => {
		return url.host === `${SHAREPOINT_TENANT}.sharepoint.com`;
	},
	browser: WORK_BROWSER,
};
