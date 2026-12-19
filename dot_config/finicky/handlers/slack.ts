import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { isDomain } from "../domain.ts";
import { SLACK_APP } from "../processes-info.ts";

export const slackHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, "slack.com");
	},
	browser: SLACK_APP.bundleId,
};
