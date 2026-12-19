import { describe, expect, test } from "bun:test";
import { matchesHandler } from "../test-utils.ts";
import { awsHandler } from "./aws.ts";

const match = (url: string) => matchesHandler(awsHandler.match, url);

describe("awsHandler", () => {
	describe("matches", () => {
		test("AWS console", () => {
			expect(match("https://us-east-1.console.aws.amazon.com/ec2")).toBe(true);
		});

		test("AWS SSO portal", () => {
			expect(match("https://d-1234567890.awsapps.com/start")).toBe(true);
		});

		test("AWS SSO device activation", () => {
			expect(
				match(
					"https://d-1234567890.awsapps.com/start/#/device?user_code=ABCD-EFGH",
				),
			).toBe(true);
		});

		test("OIDC authorize endpoint", () => {
			expect(
				match(
					"https://oidc.us-east-1.amazonaws.com/authorize?client_id=abc&response_type=code",
				),
			).toBe(true);
		});
	});

	describe("does not match", () => {
		test("GitHub", () => {
			expect(match("https://github.com/aws/aws-sdk-js")).toBe(false);
		});

		test("amazonaws.com without oidc prefix", () => {
			expect(match("https://s3.amazonaws.com/my-bucket")).toBe(false);
		});

		test("random site", () => {
			expect(match("https://example.com")).toBe(false);
		});
	});
});
