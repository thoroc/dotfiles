import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { REFINED_SITE_DOMAIN } from "../config.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const jiraHandler: BrowserHandler = {
	match: (url: URL) => {
		return (
			isDomain(url.host, "atlassian.net", "id.atlassian.com") ||
			url.host === REFINED_SITE_DOMAIN
		);
	},
	browser: FIREFOX_APP.bundleId,
};
