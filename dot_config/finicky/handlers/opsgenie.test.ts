import { describe, expect, test } from "bun:test";
import { OPSGENIE_HOST } from "../config.ts";
import { matchesHandler } from "../test-utils.ts";
import { opsgenieHandler } from "./opsgenie.ts";

const match = (url: string) => matchesHandler(opsgenieHandler.match, url);

describe("opsgenieHandler", () => {
	describe("matches", () => {
		test("configured OpsGenie host", () => {
			expect(match(`https://${OPSGENIE_HOST}/alert/list`)).toBe(true);
		});

		test("configured host with schedule path", () => {
			expect(match(`https://${OPSGENIE_HOST}/schedule/whoIsOnCall`)).toBe(true);
		});
	});

	describe("does not match", () => {
		test("different org opsgenie host", () => {
			expect(match("https://different-org.app.opsgenie.com/alert/list")).toBe(
				false,
			);
		});

		test("app.opsgenie.com root (no org subdomain)", () => {
			expect(match("https://app.opsgenie.com")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
