import type { FinickyConfig } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import {
	anthropicHandler,
	awsHandler,
	gitlabHandler,
	gitlabPagesHandler,
	internalHandler,
	jiraHandler,
	localHtmlHandler,
	microsoftHandler,
	miroHandler,
	msOfficeHandler,
	msTeamsHandler,
	opsgenieHandler,
	pagerdutyHandler,
	servicenowHandler,
	sharepointHandler,
	slackHandler,
	snykHandler,
	sonarcloudHandler,
	workHandler,
} from "./handlers/index.ts";
import { BRAVE_APP } from "./processes-info.ts";
import {
	atlassianUrlRewrite,
	azureEmailSafelinkRewrite,
	safelinksUrlRewrite,
} from "./rewrite/index.ts";

export default {
	defaultBrowser: BRAVE_APP.bundleId,
	options: {
		// Check for updates. Default: true
		checkForUpdates: true,
		// Log every request to file. Default: false
		logRequests: false,
	},
	rewrite: [
		azureEmailSafelinkRewrite,
		safelinksUrlRewrite,
		atlassianUrlRewrite,
	],
	handlers: [
		anthropicHandler,
		// before workHandler: the first matching handler wins
		microsoftHandler,
		workHandler,
		awsHandler,
		gitlabHandler,
		gitlabPagesHandler,
		localHtmlHandler,
		msTeamsHandler,
		miroHandler,
		internalHandler,
		jiraHandler,
		msOfficeHandler,
		sonarcloudHandler,
		opsgenieHandler,
		pagerdutyHandler,
		sharepointHandler,
		slackHandler,
		snykHandler,
		servicenowHandler,
	],
} satisfies FinickyConfig;

// https://finicky-kickstart.vercel.app/
// Run debug with:
// finicky --debug
