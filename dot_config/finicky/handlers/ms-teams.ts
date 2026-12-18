import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { isDomain } from "../domain.ts";
import { MSTEAMS_APP } from "../processes-info.ts";

export const msTeamsHandler: BrowserHandler = {
	match: (url: URL) => {
		return isDomain(url.host, "teams.microsoft.com");
	},
	browser: MSTEAMS_APP.bundleId,
};
