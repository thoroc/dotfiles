import { describe, expect, test } from "bun:test";
import { applyRewrite, matchesRewrite } from "../test-utils.ts";
import { safelinksUrlRewrite } from "./teams-safelink.ts";

const teamsBase =
	"https://statics.teams.cdn.office.net/evergreen-assets/safelinks";
const teamsOnecdn =
	"https://teams.public.onecdn.static.microsoft/evergreen-assets/safelinks";

const matchTeams = (url: string) =>
	matchesRewrite(safelinksUrlRewrite.match, url);
const rewriteTeams = (url: string) =>
	applyRewrite(safelinksUrlRewrite.url as (url: URL) => URL, url);

describe("safelinksUrlRewrite", () => {
	describe("match", () => {
		test("Teams atp-safelinks URL with version 1", () => {
			expect(
				matchTeams(
					`${teamsBase}/1/atp-safelinks.html?url=https%3A%2F%2Fexample.com`,
				),
			).toBe(true);
		});

		test("Teams atp-safelinks URL with version 999", () => {
			expect(
				matchTeams(
					`${teamsBase}/999/atp-safelinks.html?url=https%3A%2F%2Fexample.com`,
				),
			).toBe(true);
		});
		test("Teams onecdn atp-safelinks URL", () => {
			expect(
				matchTeams(
					`${teamsOnecdn}/2/atp-safelinks.html?url=https%3A%2F%2Fgitlab.com%2Fmy-org%2Frepo`,
				),
			).toBe(true);
		});
	});

	describe("does not match", () => {
		test("azure email safelink", () => {
			expect(
				matchTeams(
					"https://fra.safelink.emails.azure.net/redirect/?destination=https%3A%2F%2Fexample.com",
				),
			).toBe(false);
		});

		test("regular teams URL", () => {
			expect(matchTeams("https://teams.microsoft.com/l/channel/abc")).toBe(
				false,
			);
		});
	});

	describe("url rewrite", () => {
		test("extracts url param", () => {
			const result = rewriteTeams(
				`${teamsBase}/1/atp-safelinks.html?url=https%3A%2F%2Fgithub.com%2Fmyorg%2Frepo`,
			);
			expect(result).toBe("https://github.com/myorg/repo");
		});

		test("returns original URL when no url param", () => {
			const original = `${teamsBase}/1/atp-safelinks.html?foo=bar`;
			expect(rewriteTeams(original)).toBe(original);
		});
	});
});
