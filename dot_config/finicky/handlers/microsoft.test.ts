import { describe, expect, test } from "bun:test";
import { CHROME_WORK_PROFILE } from "../config.ts";
import { CHROME_APP } from "../processes-info.ts";
import { matchesHandler } from "../test-utils.ts";
import { microsoftHandler } from "./microsoft.ts";

const match = (url: string) => matchesHandler(microsoftHandler.match, url);

describe("microsoftHandler", () => {
	describe("matches", () => {
		test("Microsoft login SSO redirect", () => {
			expect(
				match(
					"https://login.microsoftonline.com/tenant-id/oauth2/v2.0/authorize",
				),
			).toBe(true);
		});

		test("Microsoft login SAML request", () => {
			expect(
				match(
					"https://login.microsoftonline.com/tenant-id/saml2?SAMLRequest=x",
				),
			).toBe(true);
		});

		test("Microsoft login with sso_reload param", () => {
			expect(
				match("https://login.microsoftonline.com/common/login?sso_reload=true"),
			).toBe(true);
		});

		test("microsoftonline.com itself", () => {
			expect(match("https://microsoftonline.com/")).toBe(true);
		});

		test("myaccount.microsoft.com", () => {
			expect(match("https://myaccount.microsoft.com/")).toBe(true);
		});

		test("mysignins.microsoft.com", () => {
			expect(match("https://mysignins.microsoft.com/security-info")).toBe(true);
		});

		test("www.microsoft.com", () => {
			expect(match("https://www.microsoft.com/")).toBe(true);
		});

		test("microsoft.com itself", () => {
			expect(match("https://microsoft.com/")).toBe(true);
		});

		test("uppercase host", () => {
			expect(match("https://LOGIN.MICROSOFTONLINE.COM/common")).toBe(true);
		});

		test("explicit default port", () => {
			expect(match("https://login.microsoftonline.com:443/common")).toBe(true);
		});

		test("URL with user info", () => {
			expect(match("https://user@login.microsoftonline.com/common")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("teams.microsoft.com stays with the Teams app handler", () => {
			expect(match("https://teams.microsoft.com/l/message/1")).toBe(false);
		});

		test("a subdomain of teams.microsoft.com", () => {
			expect(match("https://x.teams.microsoft.com/")).toBe(false);
		});

		test("microsoft.com as a prefix of a longer host", () => {
			expect(match("https://microsoft.com.evil.example/oauth")).toBe(false);
		});

		test("microsoftonline.com as a prefix of a longer host", () => {
			expect(match("https://login.microsoftonline.com.evil.example/")).toBe(
				false,
			);
		});

		test("microsoft.com with no dot boundary", () => {
			expect(match("https://notmicrosoft.com/")).toBe(false);
		});

		test("microsoftonline.com with no dot boundary", () => {
			expect(match("https://notmicrosoftonline.com/")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});

	describe("browser", () => {
		test("opens Chrome in the configured work profile", () => {
			expect(microsoftHandler.browser).toEqual({
				name: CHROME_APP.bundleId,
				appType: "bundleId",
				profile: CHROME_WORK_PROFILE,
			});
		});
	});
});
