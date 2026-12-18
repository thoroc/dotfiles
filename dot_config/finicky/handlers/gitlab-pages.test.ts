import { describe, expect, test } from "bun:test";
import { GITLAB_PAGES_HOST } from "../config.ts";
import { matchesHandler } from "../test-utils.ts";
import { gitlabPagesHandler } from "./gitlab-pages.ts";

const match = (url: string) => matchesHandler(gitlabPagesHandler.match, url);

describe("gitlabPagesHandler", () => {
	describe("matches", () => {
		test("the configured Pages host", () => {
			expect(match(`https://${GITLAB_PAGES_HOST}/`)).toBe(true);
		});

		test("a deep report path", () => {
			expect(
				match(
					`https://${GITLAB_PAGES_HOST}/my-group/project/reports/latest.html`,
				),
			).toBe(true);
		});
	});

	describe("does not match", () => {
		test("another gitlab.io site", () => {
			expect(match("https://someone-else.gitlab.io/")).toBe(false);
		});

		test("bare gitlab.io", () => {
			expect(match("https://gitlab.io/")).toBe(false);
		});

		test("a look-alike prefix host", () => {
			expect(match(`https://evil-${GITLAB_PAGES_HOST}/`)).toBe(false);
		});

		test("the host as a prefix of an attacker domain", () => {
			expect(match(`https://${GITLAB_PAGES_HOST}.evil.test/`)).toBe(false);
		});

		test("gitlab.com", () => {
			expect(match("https://gitlab.com/")).toBe(false);
		});
	});
});
