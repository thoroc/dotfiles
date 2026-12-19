import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { miroHandler } from "./miro.ts";

const match = (url: string) => matchesHandler(miroHandler.match, url);

describe("miroHandler", () => {
	describe("matches", () => {
		test("miro.com /app/ path", () => {
			expect(match("https://miro.com/app/board/abc123/")).toBe(true);
		});

		test("miro.com homepage (not SSO path)", () => {
			expect(match("https://miro.com")).toBe(true);
		});

		test("miro.com /login/ path (not SSO)", () => {
			expect(match("https://miro.com/login/")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("miro.com SSO path", () => {
			expect(
				match("https://miro.com/sso-go-to-idp/?redirectUrl=https%3A%2F%2F..."),
			).toBe(false);
		});

		test("other domain", () => {
			expect(match("https://example.com/app/")).toBe(false);
		});

		test("miroslav.com (contains 'miro' but wrong domain)", () => {
			expect(match("https://miroslav.com/app/board")).toBe(false);
		});
	});
});
