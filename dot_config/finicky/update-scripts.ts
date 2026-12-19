import { readdirSync } from "node:fs";
import type { ProcessInfo } from "/Applications/Finicky.app/Contents/Resources/finicky.d.ts";

const listApps = (whiteList?: string[]): string[] => {
	const apps = readdirSync("/Applications", { withFileTypes: true }).filter(
		(entry) => entry.isDirectory() && entry.name.endsWith(".app"),
	);
	const appNames = apps.map((entry) => entry.name);

	console.log(
		`Found ${appNames.length} applications in /Applications:`,
		appNames,
	);

	return whiteList
		? appNames.filter((appName) => whiteList.includes(appName))
		: appNames;
};

const getBundleId = async (appName: string): Promise<string | undefined> => {
	try {
		const bundleIdText =
			await Bun.$`mdls -name kMDItemCFBundleIdentifier -raw /Applications/${appName}`
				.quiet()
				.text();

		if (!bundleIdText.trim()) {
			console.warn(`No bundle ID found for ${appName}`);
			return undefined;
		}

		return bundleIdText.trim();
	} catch (err) {
		console.error(`Error getting bundle ID for ${appName}:`, err);
		return undefined;
	}
};

export const getprocessesInfo = async (): Promise<ProcessInfo[]> => {
	const whiteList = [
		"Brave Browser.app",
		"Google Chrome.app",
		"Firefox.app",
		"Microsoft Edge.app",
		"Safari.app",
		"Opera.app",
		"Vivaldi.app",
		"Microsoft Teams.app",
		"Slack.app",
		"Zoom.app",
		"Miro.app",
	];

	const apps = listApps(whiteList);
	const appBundleIds: Record<string, string> = {};
	for (const app of apps) {
		const bundleId = await getBundleId(app);
		if (bundleId) {
			appBundleIds[app] = bundleId;
		} else {
			console.warn(`Skipping ${app} due to missing bundle ID`);
		}
	}

	return Object.entries(appBundleIds).map(([appName, bundleId]) => {
		const path = `/Applications/${appName}`;
		return { name: appName, bundleId, path };
	});
};

if (import.meta.main) {
	const processesInfo = await getprocessesInfo();
	console.log(JSON.stringify(processesInfo, null, 2));
}
