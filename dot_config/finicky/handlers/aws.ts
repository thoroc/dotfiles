import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const awsHandler: BrowserHandler = {
	match: (url: URL) => {
		return (
			isDomain(url.host, "aws.amazon.com", "awsapps.com") ||
			// SSO OIDC device-authorisation redirect
			(isDomain(url.host, "amazonaws.com") &&
				url.host.startsWith("oidc") &&
				url.pathname.startsWith("/authorize") &&
				url.searchParams.has("client_id"))
		);
	},
	browser: FIREFOX_APP.bundleId,
};
