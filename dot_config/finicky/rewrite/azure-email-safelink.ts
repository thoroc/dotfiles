import type { UrlRewriteRule } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";

export const azureEmailSafelinkRewrite: UrlRewriteRule = {
	match: /^https:\/\/.*\.safelink\.emails\.azure\.net\/redirect\/.*$/,

	url: (url: URL) => {
		const dest = url.searchParams.get("destination");

		console.log(
			`Azure Email SafeLink - Rewriting URL from ${url.href}\nto ${dest}`,
		);
		if (dest) {
			return new URL(dest);
		}
		return url;
	},
};
