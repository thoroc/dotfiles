import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { WORK_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

export const miroHandler: BrowserHandler = {
	match: (url: URL) => {
		const isMiro = isDomain(url.host, "miro.com");
		const isAppPath = url.pathname.startsWith("/app/");
		const isSsoPath = url.pathname.startsWith("/sso-go-to-idp/");
		return isMiro && (isAppPath || !isSsoPath);
	},
	// browser: MIRO_APP.bundleId,
	browser: WORK_BROWSER,
};
