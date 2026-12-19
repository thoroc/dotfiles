import type { UrlRewriteRule } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";

export const safelinksUrlRewrite: UrlRewriteRule = {
	match:
		/^https:\/\/(statics\.teams\.cdn\.office\.net|teams\.public\.onecdn\.static\.microsoft)\/evergreen-assets\/safelinks\/\d+\/atp-safelinks\.html\?url=.*$/,

	url: (url: URL) => {
		// Modify the URL to redirect to the original destination
		const params = new URLSearchParams(url.search);
		const dest = params.get("url");

		console.log(`SafeLinks - Rewriting URL from ${url.href}\nto ${dest}`);
		if (dest) {
			return new URL(dest);
		}
		return url;
	},
};
