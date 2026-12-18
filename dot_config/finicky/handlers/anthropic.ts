import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";

import { isDomain } from "../domain.ts";
import { CHROME_APP } from "../processes-info.ts";

export const anthropicHandler: BrowserHandler = {
	match: (url: URL) => {
		return (
			isDomain(url.host, "claude.ai", "claude.com") &&
			url.pathname.startsWith("/oauth")
		);
	},
	browser: CHROME_APP.bundleId,
};
