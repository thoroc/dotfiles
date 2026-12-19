import { describe, expect, test } from "bun:test";
import { applyRewrite, matchesRewrite } from "../test-utils.ts";
import { azureEmailSafelinkRewrite } from "./azure-email-safelink.ts";

const matchAzure = (url: string) =>
	matchesRewrite(azureEmailSafelinkRewrite.match, url);
const rewriteAzure = (url: string) =>
	applyRewrite(azureEmailSafelinkRewrite.url as (url: URL) => URL, url);

describe("azureEmailSafelinkRewrite", () => {
	describe("match", () => {
		test("fra region safelink", () => {
			expect(
				matchAzure(
					"https://fra.safelink.emails.azure.net/redirect/?destination=https%3A%2F%2Fexample.com",
				),
			).toBe(true);
		});

		test("eur region safelink", () => {
			expect(
				matchAzure(
					"https://eur.safelink.emails.azure.net/redirect/?destination=https%3A%2F%2Fexample.com",
				),
			).toBe(true);
		});

		test("any subdomain safelink", () => {
			expect(
				matchAzure("https://xyz.safelink.emails.azure.net/redirect/?foo=bar"),
			).toBe(true);
		});
	});

	describe("does not match", () => {
		test("regular azure.net URL", () => {
			expect(matchAzure("https://myapp.azure.net/page")).toBe(false);
		});

		test("teams safelink (different pattern)", () => {
			expect(
				matchAzure(
					"https://statics.teams.cdn.office.net/evergreen-assets/safelinks/1/atp-safelinks.html?url=https%3A%2F%2Fexample.com",
				),
			).toBe(false);
		});
	});

	describe("url rewrite", () => {
		test("extracts destination param", () => {
			const result = rewriteAzure(
				"https://fra.safelink.emails.azure.net/redirect/?destination=https%3A%2F%2Fmake.powerautomate.com%2Fenvironments",
			);
			expect(result).toBe("https://make.powerautomate.com/environments");
		});

		test("returns original URL when no destination param", () => {
			const original =
				"https://fra.safelink.emails.azure.net/redirect/?foo=bar";
			expect(rewriteAzure(original)).toBe(original);
		});
	});
});
