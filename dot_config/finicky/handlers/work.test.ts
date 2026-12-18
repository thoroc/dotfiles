import { describe, expect, test } from "bun:test";
import { INTRANET_HOST } from "../config.ts";
import { matchesHandler } from "../test-utils.ts";
import { workHandler } from "./work.ts";

const match = (url: string) => matchesHandler(workHandler.match, url);

describe("workHandler", () => {
	describe("matches", () => {
		test("configured intranet host", () => {
			expect(match(`https://${INTRANET_HOST}/dashboard`)).toBe(true);
		});

		test("Oracle Cloud instance", () => {
			expect(
				match(
					"https://mycompany.fa.em2.oraclecloud.com/fscmUI/faces/FuseWelcome",
				),
			).toBe(true);
		});

		test("oracle.com", () => {
			expect(match("https://cloud.oracle.com/sign-in")).toBe(true);
		});

		test("mjt.lu email tracking link", () => {
			expect(match("https://track.mjt.lu/lnk/abc123")).toBe(true);
		});

		test("make.powerautomate.com", () => {
			expect(match("https://make.powerautomate.com/environments/abc")).toBe(
				true,
			);
		});

		test("emea.powerautomate.com subdomain", () => {
			expect(match("https://emea.powerautomate.com/manage")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("github.com", () => {
			expect(match("https://github.com")).toBe(false);
		});

		test("microsoft.com (non-login)", () => {
			expect(match("https://www.microsoft.com")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});

		test("different intranet host", () => {
			expect(match("https://intranet.completely-different.com")).toBe(false);
		});
	});
});
