import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { anthropicHandler } from "./anthropic.ts";

const match = (url: string) => matchesHandler(anthropicHandler.match, url);

describe("anthropicHandler", () => {
	describe("matches", () => {
		test("claude.ai OAuth authorize", () => {
			expect(
				match(
					"https://claude.ai/oauth/authorize?client_id=x&redirect_uri=http://localhost:54545/callback",
				),
			).toBe(true);
		});

		test("claude.com OAuth path", () => {
			expect(match("https://claude.com/oauth/authorize")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("claude.ai outside the OAuth path", () => {
			expect(match("https://claude.ai/chat/abc123")).toBe(false);
		});

		test("claude.com marketing pages", () => {
			expect(match("https://claude.com/pricing")).toBe(false);
		});

		test("random site with an oauth path", () => {
			expect(match("https://example.com/oauth/authorize")).toBe(false);
		});
	});
});
