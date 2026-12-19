import type { BrowserHandler } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";
import { isDomain } from "../domain.ts";
import { FIREFOX_APP } from "../processes-info.ts";

export const miroHandler: BrowserHandler = {
	match: (url: URL) => {
		const isMiro = isDomain(url.host, "miro.com");
		const isAppPath = url.pathname.startsWith("/app/");
		const isSsoPath = url.pathname.startsWith("/sso-go-to-idp/");
		return isMiro && (isAppPath || !isSsoPath);
	},
	// browser: MIRO_APP.bundleId,
	browser: FIREFOX_APP.bundleId,
};

// https://miro.com/sso-go-to-idp/?redirectUrl=https%3A%2F%2Flogin.microsoftonline.com%2Fa431a1a0-7a41-48e2-93cd-6a0e6ce58cfb%2Fsaml2%3FSAMLRequest%3DfZHRTsIwFIZfpTn33cYAYQ2DTAiRBHWB4YU3pmwHabK12NOhvr1zSIIxctv%252B%252Fb%252Be74wmH1XJjmhJGR1DxwuAoc5NofRrDJtszocwGY9IVuVBJLXb6xW%252B1UiONe80ifYihtpqYSQpElpWSMLlYp3cL0XoBeJgjTO5KYElRGhdA5oaTXWFdo32qHLcrJYx7J07kPD9Slnj5abyiYz%252FXQ9sbmyOLTyGnSwJgS1mMbz0u%252F1i2A2Ry%252BEu4r1uKHlUDJCH22gXyaAYhIVsokQ1LjQ5qV0MYRD2eRDxTj8LhiK8EUHgRVHvGVj6889bpU%252FTXxtqewqRuMuylKeP6wzY09liE4CTM9HC7YWs67XybAjGf3yM%252FIvG80oemorFLDWlyj9ZUpbmfWpROozB2RpbdZV0%252F0M7Xqc9UQXftVGBlVRlUhQWicAfn6i%252Fdz%252F%252BAg%253D%253D%26RelayState%3DaHR0cHM6Ly9taXJvLmNvbS9zc28tZnJvbS1pZHA%252FYXV0aFZpYUJyb3dzZXI9dHJ1ZSZpbml0aWF0ZUlkPTQ3ZjExMWViLWI4NjAtNDY5MS05YjMyLTk0ODIwYjQzMTVlMQ%253D%253D
