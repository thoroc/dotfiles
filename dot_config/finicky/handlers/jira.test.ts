import { describe, expect, test } from "bun:test";
import { REFINED_SITE_DOMAIN } from "../config.ts";
import { matchesHandler } from "../test-utils.ts";
import { jiraHandler } from "./jira.ts";

const match = (url: string) => matchesHandler(jiraHandler.match, url);

describe("jiraHandler", () => {
	describe("matches", () => {
		test("atlassian.net subdomain", () => {
			expect(match("https://myorg.atlassian.net/browse/ISSUE-123")).toBe(true);
		});

		test("id.atlassian.com", () => {
			expect(match("https://id.atlassian.com/login")).toBe(true);
		});

		test("configured refined.site domain", () => {
			expect(match(`https://${REFINED_SITE_DOMAIN}/project/overview`)).toBe(
				true,
			);
		});
	});

	describe("does not match", () => {
		test("atlassian.com (not .net)", () => {
			expect(match("https://www.atlassian.com/software/jira")).toBe(false);
		});

		test("different refined.site workspace", () => {
			expect(match("https://other-workspace.refined.site/page")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
