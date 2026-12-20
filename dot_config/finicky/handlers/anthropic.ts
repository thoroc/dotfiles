import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";

import { TOOLING_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

export const anthropicHandler: BrowserHandler = {
	match: (url: URL) => {
		return (
			isDomain(url.host, "claude.ai", "claude.com") &&
			url.pathname.startsWith("/oauth")
		);
	},
	browser: TOOLING_BROWSER,
};
