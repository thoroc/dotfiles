import type { UrlRewriteRule } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import {
	ATLASSIAN_CANONICAL,
	ATLASSIAN_REDIRECT_SUBDOMAINS,
} from "../config.ts";

export const atlassianUrlRewrite: UrlRewriteRule = {
	match: (url: URL) => {
		const subdomains = [...ATLASSIAN_REDIRECT_SUBDOMAINS, ATLASSIAN_CANONICAL];
		return subdomains.some((sub) => url.host === `${sub}.atlassian.net`);
	},

	url: (url: URL) => {
		const originalUrl = url.href;
		const newUrl = originalUrl.replace(
			/^(https:\/\/)([^.]+)\.atlassian\.net/,
			`$1${ATLASSIAN_CANONICAL}.atlassian.net`,
		);

		console.log(`Atlassian - Rewriting URL from ${originalUrl}\nto ${newUrl}`);
		if (newUrl !== originalUrl) {
			return new URL(newUrl);
		}

		return url;
	},
};
