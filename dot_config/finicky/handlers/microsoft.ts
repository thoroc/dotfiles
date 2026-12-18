import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { CHROME_WORK_PROFILE } from "../config.ts";
import { isDomain } from "../domain.ts";
import { CHROME_APP } from "../processes-info.ts";

/**
 * Microsoft sign-in and account pages open in the Chrome work profile, where the
 * Entra session lives. Teams links are excluded so `msTeamsHandler` still opens
 * them in the Teams app. Must sit before `workHandler` in `finicky.ts`.
 */
export const microsoftHandler: BrowserHandler = {
	match: (url: URL) =>
		isDomain(url.host, "microsoftonline.com", "microsoft.com") &&
		!isDomain(url.host, "teams.microsoft.com"),
	browser: {
		name: CHROME_APP.bundleId,
		appType: "bundleId",
		profile: CHROME_WORK_PROFILE,
	},
};
