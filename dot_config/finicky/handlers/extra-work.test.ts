import { describe, expect, test } from "bun:test";
import { EXTRA_WORK_HOSTS, WORK_BROWSER } from "../config.ts";
import { matchesHandler } from "../test-utils.ts";
import { extraWorkHandler } from "./extra-work.ts";

const match = (url: string) => matchesHandler(extraWorkHandler.match, url);

describe("extraWorkHandler", () => {
	describe("match", () => {
		test("each listed host and its subdomains", () => {
			for (const host of EXTRA_WORK_HOSTS) {
				expect(match(`https://${host}/x`)).toBe(true);
				expect(match(`https://sub.${host}/x`)).toBe(true);
			}
		});

		test("a look-alike host", () => {
			for (const host of EXTRA_WORK_HOSTS) {
				expect(match(`https://${host}.evil.test/`)).toBe(false);
				expect(match(`https://not${host}/`)).toBe(false);
			}
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});

	describe("browser", () => {
		test("opens the work browser", () => {
			expect(extraWorkHandler.browser).toEqual(WORK_BROWSER);
		});
	});
});
