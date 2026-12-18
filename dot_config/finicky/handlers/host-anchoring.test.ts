import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { anthropicHandler } from "./anthropic.ts";
import { awsHandler } from "./aws.ts";
import { gitlabHandler } from "./gitlab.ts";
import { jiraHandler } from "./jira.ts";
import { microsoftHandler } from "./microsoft.ts";
import { miroHandler } from "./miro.ts";
import { msTeamsHandler } from "./ms-teams.ts";
import { pagerdutyHandler } from "./pagerduty.ts";
import { servicenowHandler } from "./servicenow.ts";
import { slackHandler } from "./slack.ts";
import { snykHandler } from "./snyk.ts";
import { workHandler } from "./work.ts";

/**
 * Every handler must match on a domain boundary, never on a substring. A host
 * such as `snyk.io.evil.example` is attacker-controlled and must not be routed
 * to the browser holding the real session.
 *
 * Each case pairs a handler with a domain it claims, and asserts the two
 * classic lookalikes are rejected: the domain as a prefix of a longer host,
 * and the domain with no dot boundary in front of it.
 */
const CASES: Array<{
	name: string;
	handler: typeof snykHandler;
	host: string;
}> = [
	{ name: "anthropic", handler: anthropicHandler, host: "claude.ai" },
	{ name: "aws", handler: awsHandler, host: "aws.amazon.com" },
	{ name: "gitlab", handler: gitlabHandler, host: "gitlab.com" },
	{ name: "jira", handler: jiraHandler, host: "atlassian.net" },
	{ name: "microsoft", handler: microsoftHandler, host: "microsoft.com" },
	{
		name: "microsoft (login)",
		handler: microsoftHandler,
		host: "microsoftonline.com",
	},
	{ name: "miro", handler: miroHandler, host: "miro.com" },
	{ name: "ms-teams", handler: msTeamsHandler, host: "teams.microsoft.com" },
	{ name: "pagerduty", handler: pagerdutyHandler, host: "pagerduty.com" },
	{ name: "servicenow", handler: servicenowHandler, host: "service-now.com" },
	{ name: "slack", handler: slackHandler, host: "slack.com" },
	{ name: "snyk", handler: snykHandler, host: "snyk.io" },
	{ name: "work", handler: workHandler, host: "oracle.com" },
];

describe("handlers anchor on a domain boundary", () => {
	for (const { name, handler, host } of CASES) {
		describe(name, () => {
			test(`rejects ${host} as a prefix of a longer host`, () => {
				expect(
					matchesHandler(handler.match, `https://${host}.evil.example/oauth`),
				).toBe(false);
			});

			test(`rejects ${host} with no dot boundary`, () => {
				expect(matchesHandler(handler.match, `https://not${host}/oauth`)).toBe(
					false,
				);
			});
		});
	}
});
