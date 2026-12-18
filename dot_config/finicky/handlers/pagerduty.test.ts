import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { pagerdutyHandler } from "./pagerduty.ts";

const match = (url: string) => matchesHandler(pagerdutyHandler.match, url);

describe("pagerdutyHandler", () => {
	describe("matches", () => {
		test("EU org incident URL with tracking params", () => {
			expect(
				match(
					"https://myorg.eu.pagerduty.com/incidents/Q0EXAMPLE00000?utm_campaign=channel&utm_source=msteams",
				),
			).toBe(true);
		});

		test("apex domain", () => {
			expect(match("https://pagerduty.com")).toBe(true);
		});

		test("app subdomain", () => {
			expect(match("https://app.pagerduty.com/incidents")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("lookalike domain suffix", () => {
			expect(match("https://notpagerduty.com/incidents")).toBe(false);
		});

		test("domain embedded in a longer host", () => {
			expect(match("https://pagerduty.com.evil.example/incidents")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
