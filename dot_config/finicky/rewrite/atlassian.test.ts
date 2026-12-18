import { describe, expect, test } from "bun:test";
import {
	ATLASSIAN_CANONICAL,
	ATLASSIAN_REDIRECT_SUBDOMAINS,
} from "../config.ts";
import { applyRewrite, matchesRewrite } from "../test-utils.ts";
import { atlassianUrlRewrite } from "./atlassian.ts";

const matchAtlassian = (url: string) =>
	matchesRewrite(atlassianUrlRewrite.match, url);
const rewriteAtlassian = (url: string) =>
	applyRewrite(atlassianUrlRewrite.url as (url: URL) => URL, url);

describe("atlassianUrlRewrite", () => {
	describe("match", () => {
		test("canonical subdomain matches", () => {
			expect(
				matchAtlassian(
					`https://${ATLASSIAN_CANONICAL}.atlassian.net/browse/PROJ-1`,
				),
			).toBe(true);
		});

		test("each redirect subdomain matches", () => {
			for (const sub of ATLASSIAN_REDIRECT_SUBDOMAINS) {
				expect(
					matchAtlassian(`https://${sub}.atlassian.net/jira/software`),
				).toBe(true);
			}
		});
	});

	describe("does not match", () => {
		test("unknown Atlassian subdomain", () => {
			expect(
				matchAtlassian("https://zzz-unknown-org.atlassian.net/browse/X-1"),
			).toBe(false);
		});

		test("atlassian.com (not .net)", () => {
			expect(matchAtlassian("https://www.atlassian.com/software")).toBe(false);
		});

		test("id.atlassian.com", () => {
			expect(matchAtlassian("https://id.atlassian.com/login")).toBe(false);
		});
	});

	describe("url rewrite", () => {
		test("redirect subdomain → canonical subdomain", () => {
			const redirectSub = ATLASSIAN_REDIRECT_SUBDOMAINS[0];
			const result = rewriteAtlassian(
				`https://${redirectSub}.atlassian.net/browse/PROJ-123?atlOrigin=abc`,
			);
			expect(result).toBe(
				`https://${ATLASSIAN_CANONICAL}.atlassian.net/browse/PROJ-123?atlOrigin=abc`,
			);
		});

		test("canonical subdomain returns same URL (no rewrite)", () => {
			const url = `https://${ATLASSIAN_CANONICAL}.atlassian.net/browse/PROJ-1`;
			expect(rewriteAtlassian(url)).toBe(url);
		});
	});
});
