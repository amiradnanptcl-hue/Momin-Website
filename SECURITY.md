# Security and recovery

The public site is a static export. It has no customer identity service, privileged web route, server session or application database. Treat every published file as public, including JavaScript, page data and image metadata. Never put a login secret in the browser.

## Access

- Require passkeys or security keys on the hosting, repository, DNS, recovery email and business messaging accounts. Register a backup factor and store recovery codes offline before enforcing MFA. Test recovery in another session while the first session stays open.
- Use individual accounts. Restrict owner and production deployment access to maintainers who need it. Review collaborators, linked apps, deploy tokens, webhooks, sessions and recovery contacts after staff changes and quarterly.
- Protect the release branch. Require pull requests and passing checks. Block force pushes and deletion. Only require a second reviewer when one is available. Keep secret scanning and push protection enabled where supported.
- Keep unreleased builds behind provider authentication. Never host source bundles or recovery archives alongside the site. A hidden link or search exclusion cannot control access.
- Sign-in throttling belongs to each identity provider. Review failed sign-ins, lockouts, new devices and MFA resets there. For any future private page, require server-side authentication and authorization on every protected request. Require MFA for staff. Limit login and reset attempts per account and network, with progressive delay, generic errors and alerting.

## Data handling

Keep the public site origin free of credentials, query strings and fragments. Never use a public environment variable for secrets. Do not commit environment files. Use the provider secret store for any future server-only keys and separate preview access from production.

The quote stays in memory until navigation or reload. Closing the dialog allows the visitor to resume it. Continuing to WhatsApp passes the draft in an encoded URL to that service. The destination and browser history can retain it. Never ask for passwords, unlock codes, recovery keys or verification codes. Exclude the quote, clipboard, query strings and contact links from diagnostics.

## Release checks

Use a clean checkout and the committed lockfile. Review changes to scripts, dependency sources, configuration and external links before running the build. Keep recovery files and redacted scanner output outside the repository.

```sh
npm ci --ignore-scripts
npm audit --package-lock-only
npx tsc --noEmit
npx eslint src/app/momin src/app/layout.tsx src/app/page.tsx tools/guide/verify.cjs tools/release.mjs
node tools/guide/verify.cjs
gitleaks git --redact=100 --log-opts="--all --full-history" .
```

Build separately for each host. Both commands stage files locally. Publish only after reviewing the staged files.

```sh
NEXT_PUBLIC_SITE_URL=https://mominali.tech npm run release:netlify
NEXT_PUBLIC_SITE_URL=https://momin-ali-ifix.vercel.app npm run release:vercel
gitleaks dir --redact=100 dist
```

Netlify uses `dist/netlify` with generated headers and redirects. For Vercel, use `dist/vercel` as the static deployment root, including its configuration and `public` directory. Only the public directory holds web content. Keep the raw export for local development. The staging process recreates each target directory from scratch.

Review scanner findings privately. Check that demo pages, environment files, source maps, archives and unapproved photos are absent. Verify the CSP and response headers on a protected preview. Each host's inline script hashes depend on the final HTML. Rebuild after a domain or content change, and disable any post-build HTML rewriting. Test both languages, menu, photos and diagrams, quote review and reload in two browser engines. Use dummy text and stop before sending a message.

## Monitoring and recovery

1. Monitor both homepages, the public routes, a representative image, asset delivery, expected markup and certificate expiry. Alert a designated operator on two consecutive failed minute checks, sustained server errors, billing spikes, account changes or unexpected deployments. Investigate missing assets by path without logging visitor details. Test alert delivery using a private test incident.
2. For each release, retain the approved commit, lockfile, host configurations, DNS records, deployment IDs and a checksum manifest for each export. Create a full Git bundle on encrypted storage and verify it with `git bundle verify`. A bundle omits uncommitted and ignored files. Keep an independent encrypted off-site copy with separate recovery access. Store recovery codes separately.
3. Rehearse quarterly in an empty private workspace. Clone the bundle, verify the intended commit and tree, run `git fsck --full`, rebuild, and check both exports and the quote flow. Offline restoration of a saved export should match its file digests exactly. New builds can generate different chunk names. Record the elapsed time and any lost changes.
4. If compromise is suspected, pause releases, preserve access and deployment records privately, revoke affected sessions and keys, and review changes to DNS, email, collaborators and redirects. Rotate any exposed credential at its issuer immediately. Removing a file does not invalidate an old key.
5. Restore the last trusted release on each affected host. Verify DNS, TLS, headers, contact destinations and the user flows before resuming publishing. Confirm whether any visitor data was affected. Record the incident, recovery time and follow-up actions. Test recovery without changing production traffic.
