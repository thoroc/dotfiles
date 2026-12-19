import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { msTeamsHandler } from "./ms-teams.ts";

const match = (url: string) => matchesHandler(msTeamsHandler.match, url);

describe("msTeamsHandler", () => {
	describe("matches", () => {
		test("teams.microsoft.com link", () => {
			expect(match("https://teams.microsoft.com/l/channel/19%3A...")).toBe(
				true,
			);
		});

		test("teams subdomain", () => {
			expect(match("https://teams.microsoft.com")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("microsoft.com (no teams)", () => {
			expect(match("https://www.microsoft.com")).toBe(false);
		});

		test("outlook.microsoft.com", () => {
			expect(match("https://outlook.microsoft.com")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
