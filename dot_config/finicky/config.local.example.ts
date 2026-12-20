export const ATLASSIAN_CANONICAL = "your-canonical-subdomain";
export const ATLASSIAN_REDIRECT_SUBDOMAINS: string[] = [
	"old-subdomain-1",
	"old-subdomain-2",
];
export const SHAREPOINT_TENANT = "your-sharepoint-tenant";
export const OPSGENIE_HOST = "your-org.app.opsgenie.com";
export const GITLAB_ORG_PATH = "/your-gitlab-org/";
export const INTERNAL_AWS_DOMAIN = "your-internal.aws-domain.com";
export const INTRANET_HOST = "intranet.your-domain.com";
export const REFINED_SITE_DOMAIN = "your-workspace.refined.site";
export const GITLAB_PAGES_HOST = "your-group.gitlab.io";
// Chrome profile display name (not the folder name) that Microsoft sign-in links open in.
export const CHROME_WORK_PROFILE = "your-chrome-profile-name";
// Hosts (and their subdomains) that open in the work browser, beyond the work sites the handlers already know.
export const EXTRA_WORK_HOSTS: string[] = ["your-work-tool.example.com"];

// Browser roles. Bundle ids as in .chezmoidata/finicky-browsers.yaml; a profile only works on Chromium browsers.
export type BrowserRole = {
	name: string;
	appType: "bundleId";
	profile?: string;
};
export const WORK_BROWSER: BrowserRole = {
	name: "org.mozilla.firefox",
	appType: "bundleId",
};
export const PERSONAL_BROWSER: BrowserRole = {
	name: "com.brave.Browser",
	appType: "bundleId",
};
export const TOOLING_BROWSER: BrowserRole = {
	name: "com.google.Chrome",
	appType: "bundleId",
};
