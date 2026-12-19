import { describe, expect, test } from "bun:test";
import { INTERNAL_AWS_DOMAIN } from "../config.ts";
import { matchesHandler } from "../test-utils.ts";
import { internalHandler } from "./internal.ts";

const match = (url: string) => matchesHandler(internalHandler.match, url);

describe("internalHandler", () => {
	describe("matches", () => {
		test("subdomain of configured internal domain", () => {
			expect(match(`https://app.${INTERNAL_AWS_DOMAIN}/dashboard`)).toBe(true);
		});

		test("configured internal domain root", () => {
			expect(match(`https://${INTERNAL_AWS_DOMAIN}/path`)).toBe(true);
		});

		test("deep subdomain", () => {
			expect(match(`https://api.service.${INTERNAL_AWS_DOMAIN}/v1`)).toBe(true);
		});
	});

	describe("does not match", () => {
		test("aws.amazon.com", () => {
			expect(match("https://console.aws.amazon.com")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
