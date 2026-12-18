import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { localHtmlHandler } from "./local-html.ts";

const match = (url: string) => matchesHandler(localHtmlHandler.match, url);

describe("localHtmlHandler", () => {
	describe("matches", () => {
		test("a local .html file", () => {
			expect(match("file:///Users/me/report.html")).toBe(true);
		});

		test("a local .htm file", () => {
			expect(match("file:///Users/me/report.htm")).toBe(true);
		});

		test("an upper-case extension", () => {
			expect(match("file:///Users/me/REPORT.HTML")).toBe(true);
		});

		test("a path with spaces", () => {
			expect(match("file:///Users/me/My%20Reports/a.html")).toBe(true);
		});

		test("a file URL with a fragment", () => {
			expect(match("file:///Users/me/report.html#section")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("a local PDF", () => {
			expect(match("file:///Users/me/report.pdf")).toBe(false);
		});

		test("a remote .html page", () => {
			expect(match("https://example.com/report.html")).toBe(false);
		});

		test("a file whose name only contains html", () => {
			expect(match("file:///Users/me/report.html.zip")).toBe(false);
		});

		test("a directory", () => {
			expect(match("file:///Users/me/reports/")).toBe(false);
		});
	});
});
