import { describe, expect, test } from "bun:test";
import { SHAREPOINT_TENANT } from "../config.ts";
import { matchesHandler } from "../test-utils.ts";
import { sharepointHandler } from "./sharepoint.ts";

const match = (url: string) => matchesHandler(sharepointHandler.match, url);

describe("sharepointHandler", () => {
	describe("matches", () => {
		test("configured SharePoint tenant", () => {
			expect(
				match(`https://${SHAREPOINT_TENANT}.sharepoint.com/sites/intranet`),
			).toBe(true);
		});

		test("tenant root", () => {
			expect(match(`https://${SHAREPOINT_TENANT}.sharepoint.com`)).toBe(true);
		});
	});

	describe("does not match", () => {
		test("different SharePoint tenant", () => {
			expect(match("https://zzz-other-tenant.sharepoint.com/sites/x")).toBe(
				false,
			);
		});

		test("sharepoint.com root (no tenant)", () => {
			expect(match("https://sharepoint.com")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
