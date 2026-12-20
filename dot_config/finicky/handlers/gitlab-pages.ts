import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { GITLAB_PAGES_HOST, TOOLING_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

// Org reports published through GitLab Pages. Without this rule the URL falls
// through to the default browser (Brave).
export const gitlabPagesHandler: BrowserHandler = {
	match: (url: URL) => isDomain(url.host, GITLAB_PAGES_HOST),
	browser: TOOLING_BROWSER,
};
