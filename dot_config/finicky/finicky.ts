import type { FinickyConfig } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { PERSONAL_BROWSER } from "./config.ts";
import {
	anthropicHandler,
	awsHandler,
	extraWorkHandler,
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
import {
	atlassianUrlRewrite,
	azureEmailSafelinkRewrite,
	safelinksUrlRewrite,
} from "./rewrite/index.ts";

export default {
	defaultBrowser: PERSONAL_BROWSER,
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
		// last: the private extra work hosts, after every specific handler
		extraWorkHandler,
	],
} satisfies FinickyConfig;

// https://finicky-kickstart.vercel.app/
// Run debug with:
// finicky --debug
