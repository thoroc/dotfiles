import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { msOfficeHandler } from "./ms-office.ts";

const match = (url: string) => matchesHandler(msOfficeHandler.match, url);

describe("msOfficeHandler", () => {
	describe("matches", () => {
		test("Office Forms lowercase path", () => {
			expect(
				match("https://forms.office.com/pages/responsepage.aspx?id=abc"),
			).toBe(true);
		});

		test("Office Forms capitalised path", () => {
			expect(
				match("https://forms.office.com/Pages/ResponsePage.aspx?id=abc"),
			).toBe(true);
		});
	});

	describe("does not match", () => {
		test("forms.office.com other path", () => {
			expect(match("https://forms.office.com/")).toBe(false);
		});

		test("office.com (not forms subdomain)", () => {
			expect(match("https://office.com/pages/form")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com/pages/form")).toBe(false);
		});
	});
});
