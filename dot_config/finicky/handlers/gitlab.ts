import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { GITLAB_ORG_PATH } from "../config.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const gitlabHandler: BrowserHandler = {
	match: (url: URL) => {
		if (!isDomain(url.host, "gitlab.com", "gitlab.org")) return false;
		// Work org repos/issues/MRs -> Firefox (work identity).
		if (url.pathname.startsWith(GITLAB_ORG_PATH)) return true;
		// Auth flows (e.g. `glab auth login`) open gitlab.com/oauth/authorize, which
		// is NOT under the org path. Route them to Firefox too so the OAuth grant and
		// its localhost callback land in the same browser as the org session.
		return (
			url.pathname.startsWith("/oauth") ||
			url.pathname.startsWith("/users/sign_in")
		);
	},
	browser: FIREFOX_APP.bundleId,
};
