# finicky-config

Personal [Finicky](https://github.com/johnste/finicky) configuration for macOS URL routing.

Finicky intercepts every URL opened on the system and routes it to the right browser or app based on configurable rules — e.g. work tools in Firefox, Microsoft sign-in in the Chrome work profile, Slack links in the Slack app, everything else in Brave.

## Setup

```bash
bun install

# Copy the config template and fill in your organisation-specific values
cp config.local.example.ts config.local.ts
```

Edit `config.local.ts` with your actual values (it is gitignored and never committed).

## Scripts

| Command | Description |
|---------|-------------|
| `bun run update` | Discover bundle IDs of installed apps from `/Applications` |
| `bunx biome check` | Lint + format check |
| `bunx biome check --write` | Lint + format fix |
| `osascript -e 'quit app "Finicky"'` | Quit Finicky |

## Structure

```
finicky.ts                  # Root config — default browser, rewrites, handler list
config.ts                   # Re-exports from config.local.ts
config.local.ts             # Gitignored — your org-specific values (copy from example)
config.local.example.ts     # Tracked template
processes-info.ts           # Static app name → bundle ID map
update-scripts.ts           # Bun script to auto-discover bundle IDs
handlers/                   # One BrowserHandler per service
rewrite/                    # URL rewrite rules (SafeLinks, Atlassian, Azure email)
```

## Handlers

| Handler | Matches |
|---------|---------|
| `microsoft` | `microsoftonline.com` and `microsoft.com`, except Teams links, opened in the Chrome work profile (`CHROME_WORK_PROFILE`). Must stay before `work` in `finicky.ts` |
| `work` | Intranet, Oracle, Power Automate, email tracking links |
| `aws` | AWS console, SSO |
| `gitlab` | GitLab org paths |
| `gitlab-pages` | Org GitLab Pages host (opens in Chrome) |
| `jira` | Atlassian, Refined.site |
| `local-html` | Local `.html` and `.htm` files (`file://`), opened in Chrome |
| `miro` | Miro app |
| `ms-office` | Office Forms |
| `ms-teams` | Teams links |
| `opsgenie` | OpsGenie alerts |
| `serviceNow` | ServiceNow |
| `sharepoint` | SharePoint tenant |
| `slack` | Slack links |
| `snyk` | Snyk |
| `sonarcloud` | SonarCloud |
| `internal` | Internal AWS domain |

## Rewrites

| Rule | Description |
|------|-------------|
| `azureEmailSafelinkRewrite` | Unwraps `*.safelink.emails.azure.net` redirect URLs |
| `safelinksUrlRewrite` | Unwraps Teams CDN SafeLinks (`statics.teams.cdn.office.net`) |
| `atlassianUrlRewrite` | Normalises Atlassian subdomain variants to canonical |

## Private config

`config.local.ts` holds organisation-specific values (domains, paths, hosts). It is gitignored. The shape is defined in `config.local.example.ts` — copy it and fill in the real values.

## Troubleshooting

### `process is not defined` at startup

Finicky caches compiled bundles at `~/Library/Caches/Finicky/finicky_bundle_<hash>.js`. A stale cache can cause this error even after the source is fixed.

```bash
rm ~/Library/Caches/Finicky/finicky_bundle_*.js
```

Restart Finicky — it will recompile from source.
