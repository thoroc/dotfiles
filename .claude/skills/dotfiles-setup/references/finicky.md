<!-- DOCTOC SKIP -->

# Chapter: Finicky browser routing

Only when `finicky` is in `tools.apps`. Finicky opens each link in the browser its rules pick. Read the README "Finicky"
section first.

## Questions, in order

1. **Which browser for work sites?** `work_browser` (default `firefox`). Work sites are those the handlers know (Jira,
   GitLab, AWS, Snyk, SonarCloud, PagerDuty, Opsgenie, ServiceNow, SharePoint, the intranet) plus `extra_work_hosts`.
2. **Which browser for everything else?** `personal_browser` (default `brave`). This is separate from `tools.browser`,
   which only picks the browser pinned in the Dock.
3. **Which browser for tooling?** `tooling_browser` (default `chrome`): the LLM provider, GitLab Pages, local HTML
   files. Microsoft sign-in also opens here, in the profile named by `chrome_work_profile`, because that is where the
   Microsoft (Entra) session lives.
4. **Profiles?** `work_profile`, `personal_profile`, `tooling_profile`: the profile's display name, not its folder. They
   only work on Chromium browsers (brave, chrome, edge, vivaldi). On firefox, safari or opera, leave them unset.
5. **The private host values.** The host keys in the example file (`atlassian_canonical`, `sharepoint_tenant`,
   `opsgenie_host`, `gitlab_org_path`, `internal_aws_domain`, `intranet_host`, `refined_site_domain`,
   `gitlab_pages_host`, `atlassian_redirect_subdomains`). Ask for each one that applies; the person can skip the rest.
   `chezmoi init` names those still unset; `warn = false` hides that.
6. **Other work sites?** `extra_work_hosts = ["…"]`: hosts (and their subdomains) that should open in the work browser.

Browser names allowed: `brave`, `chrome`, `edge`, `firefox`, `opera`, `safari`, `vivaldi`
(`.chezmoidata/finicky-browsers.yaml`). A wrong name or an unusable profile warns at apply and uses the role's default.

## After writing the values

1. `mise run init`, then `chezmoi diff ~/.config/finicky`, then the person applies:
   `chezmoi apply --force ~/.config/finicky`.
2. Start Finicky once and allow it to be set as the default browser. After a config change, quit Finicky and start it
   again if the change does not take effect.
3. The person clicks one work link and one personal link and says where each opened. Never put their real hosts into a
   file in this repository to test.
