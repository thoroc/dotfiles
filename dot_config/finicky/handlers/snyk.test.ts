import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { snykHandler } from "./snyk.ts";

const match = (url: string) => matchesHandler(snykHandler.match, url);

describe("snykHandler", () => {
	describe("matches", () => {
		test("app.snyk.io", () => {
			expect(match("https://app.snyk.io/org/my-org/projects")).toBe(true);
		});

		test("snyk.io root", () => {
			expect(match("https://snyk.io")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});

		test("snyk.com (different TLD)", () => {
			expect(match("https://snyk.com")).toBe(false);
		});
	});
});
