import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { servicenowHandler } from "./servicenow.ts";

const match = (url: string) => matchesHandler(servicenowHandler.match, url);

describe("servicenowHandler", () => {
	describe("matches", () => {
		test("standard service-now.com instance", () => {
			expect(match("https://mycompany.service-now.com/nav_to.do")).toBe(true);
		});

		test("service-now.com with subdomain", () => {
			expect(match("https://dev12345.service-now.com")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("service-now.com as a path component", () => {
			expect(match("https://example.com/service-now.com")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});

		test("servicenow.com (no hyphen)", () => {
			expect(match("https://www.servicenow.com")).toBe(false);
		});
	});
});
