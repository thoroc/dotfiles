import { describe, expect, test } from "bun:test";
import { isDomain } from "./domain.ts";

describe("isDomain", () => {
	describe("matches", () => {
		test("the apex domain itself", () => {
			expect(isDomain("snyk.io", "snyk.io")).toBe(true);
		});

		test("a direct subdomain", () => {
			expect(isDomain("app.snyk.io", "snyk.io")).toBe(true);
		});

		test("a nested subdomain", () => {
			expect(isDomain("eu.api.snyk.io", "snyk.io")).toBe(true);
		});

		test("any of several domains", () => {
			expect(isDomain("gitlab.org", "gitlab.com", "gitlab.org")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("the domain as a prefix of a longer host", () => {
			expect(isDomain("snyk.io.evil.example", "snyk.io")).toBe(false);
		});

		test("the domain as a suffix without a dot boundary", () => {
			expect(isDomain("notsnyk.io", "snyk.io")).toBe(false);
		});

		test("the domain embedded mid-host", () => {
			expect(isDomain("a-snyk.io-b.example", "snyk.io")).toBe(false);
		});

		test("an unrelated host", () => {
			expect(isDomain("example.com", "snyk.io")).toBe(false);
		});

		test("none of several domains", () => {
			expect(isDomain("example.com", "gitlab.com", "gitlab.org")).toBe(false);
		});

		test("an empty host", () => {
			expect(isDomain("", "snyk.io")).toBe(false);
		});
	});
});
