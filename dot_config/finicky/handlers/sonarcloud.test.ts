import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { sonarcloudHandler } from "./sonarcloud.ts";

const match = (url: string) => matchesHandler(sonarcloudHandler.match, url);

describe("sonarcloudHandler", () => {
	describe("matches", () => {
		test("sonarcloud.io", () => {
			expect(match("https://sonarcloud.io/dashboard?id=my-project")).toBe(true);
		});

		test("sonarcloud.com", () => {
			expect(match("https://sonarcloud.com/project/overview")).toBe(true);
		});
	});

	describe("does not match", () => {
		test("sonarqube (self-hosted)", () => {
			expect(match("https://sonarqube.mycompany.com")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});

		test("sub.sonarcloud.io (subdomain)", () => {
			expect(match("https://sub.sonarcloud.io")).toBe(false);
		});
	});
});
