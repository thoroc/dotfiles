import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { slackHandler } from "./slack.ts";

const match = (url: string) => matchesHandler(slackHandler.match, url);

describe("slackHandler", () => {
	describe("matches", () => {
		test("app.slack.com", () => {
			expect(match("https://app.slack.com/client/T123/C456")).toBe(true);
		});

		test("workspace.slack.com", () => {
			expect(match("https://myteam.slack.com")).toBe(true);
		});

		test("files.slack.com", () => {
			expect(match("https://files.slack.com/files/U123/F456/file.pdf")).toBe(
				true,
			);
		});
	});

	describe("does not match", () => {
		test("slackbot via webhook (not slack.com)", () => {
			expect(match("https://hooks.slack.example.com")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
