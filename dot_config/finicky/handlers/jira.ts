import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { REFINED_SITE_DOMAIN, WORK_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

export const jiraHandler: BrowserHandler = {
	match: (url: URL) => {
		return (
			isDomain(url.host, "atlassian.net", "id.atlassian.com") ||
			url.host === REFINED_SITE_DOMAIN
		);
	},
	browser: WORK_BROWSER,
};
