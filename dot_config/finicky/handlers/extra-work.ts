import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { EXTRA_WORK_HOSTS, WORK_BROWSER } from "../config.ts";
import { isDomain } from "../domain.ts";

/**
 * Hosts listed privately in `[finicky] extra_work_hosts` (init-defaults.toml),
 * and their subdomains, open in the work browser. Sits last in `finicky.ts`, so
 * every specific handler (apps, Microsoft sign-in, tooling) wins first.
 */
export const extraWorkHandler: BrowserHandler = {
	match: (url: URL) => isDomain(url.host, ...EXTRA_WORK_HOSTS),
	browser: WORK_BROWSER,
};
