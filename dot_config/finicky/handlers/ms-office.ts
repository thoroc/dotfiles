import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { MIRO_APP } from "../processes-info.ts";

export const msOfficeHandler: BrowserHandler = {
	match: (url: URL) => {
		return (
			url.host === "forms.office.com" &&
			(url.pathname.startsWith("/pages/") || url.pathname.startsWith("/Pages/"))
		);
	},
	browser: MIRO_APP.bundleId,
};
