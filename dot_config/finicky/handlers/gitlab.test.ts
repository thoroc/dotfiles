import { describe, expect, test } from "bun:test";
import { GITLAB_ORG_PATH } from "../config.ts";
import { matchesHandler } from "../test-utils.ts";
import { gitlabHandler } from "./gitlab.ts";

const match = (url: string) => matchesHandler(gitlabHandler.match, url);

describe("gitlabHandler", () => {
	describe("matches", () => {
		test("gitlab.com with configured org path", () => {
			expect(match(`https://gitlab.com${GITLAB_ORG_PATH}some-repo`)).toBe(true);
		});

		test("gitlab.com with org path and subgroup", () => {
			expect(
				match(`https://gitlab.com${GITLAB_ORG_PATH}subgroup/repo/-/issues`),
			).toBe(true);
		});

		test("gitlab.org with configured org path", () => {
			expect(match(`https://gitlab.org${GITLAB_ORG_PATH}repo`)).toBe(true);
		});

		test("gitlab.com OAuth authorize (glab auth login)", () => {
			expect(
				match(
					"https://gitlab.com/oauth/authorize?client_id=x&redirect_uri=http://localhost:7171/auth/redirect",
				),
			).toBe(true);
		});

		test("gitlab.com sign-in", () => {
			expect(match("https://gitlab.com/users/sign_in")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("gitlab.com without org path", () => {
			expect(match("https://gitlab.com/other-org/repo")).toBe(false);
		});

		test("gitlab.com root", () => {
			expect(match("https://gitlab.com")).toBe(false);
		});

		test("github.com", () => {
			expect(match(`https://github.com${GITLAB_ORG_PATH}repo`)).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
