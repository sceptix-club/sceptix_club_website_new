# Publishing the Sceptix site

The backend team runs a static Astro build on the VPS. A Sanity change and a daily
timer both request the same build job. Visitors should see published changes
within **10 minutes** of publication. Events must move to the archive within
**24 hours** of their event date in India.

[Website specification #5](https://github.com/sceptix-club/sceptix_club_website_new/issues/5)
summarizes the static build decision in ADR-0001.
[Integration task #7](https://github.com/sceptix-club/sceptix_club_website_new/issues/7)
defines the handoff. The route and schedule below are proposed VPS settings.

## Prepare the VPS

1. Point the site DNS at the VPS. Configure a reverse proxy with a trusted TLS
   certificate, automatic renewal and an HTTP-to-HTTPS redirect. Verify renewal
   and monitor certificate expiry.
2. Serve the current release's `dist/` as static files. Forward only the webhook
   route to a receiver listening on loopback. Keep the checkout, build logs and
   private configuration outside the public directory.
3. Run the worker as an unprivileged service account. Install Node and Bun
   compatible with the root `package.json` and `bun.lock`. Supply the Sanity
   connection settings privately at build time, including a Viewer robot token
   (created in Manage, API, Tokens) injected as `SANITY_API_READ_TOKEN`. New
   Sanity projects require authenticated reads even on public datasets:
   tokenless queries return HTTP 200 with empty results, not an error. See
   [ADR-0002](../adr/0002-authenticated-content-reads.md). Keep the signing
   secret exclusively on the receiver and in Sanity's webhook configuration.
4. Configure the backend team's alert destination and run a manual build
   before enabling either trigger.

## Receive published changes

Configure a [Sanity webhook](https://www.sanity.io/docs/content-lake/webhooks)
to POST over HTTPS to `/hooks/sanity` on the site. Select the `production`
dataset. Enable create, update and delete for published site content, including
unpublishing. Exclude drafts and release versions. The worker reads current
content from Sanity, so the payload only needs to signal a change.

- Verify the signature against the original body before parsing it, using
  [Sanity's webhook toolkit](https://github.com/sanity-io/webhook-toolkit).
  Reject invalid signatures with HTTP 401 and skip the build.
- Persist a rebuild request before returning HTTP 202. Return HTTP 503 and
  alert the team if the queue is unavailable. Check Sanity delivery logs and
  replay missed changes by requesting a fresh build after recovery.
- Serialize builds. Combine duplicate deliveries waiting in the queue. If a
  change arrives during a build, keep one follow-up job pending. Track the
  oldest outstanding publication time so newer requests cannot reset the SLA.

## Roll events over daily

Use a scheduler set to `Asia/Kolkata`. For example, in a service user's
crontab configured for India time, use the following entry. Install
`request-site-build` as a local wrapper that enqueues the same job and returns
a nonzero exit code if enqueueing fails.

```cron
0 0 * * * /usr/local/bin/request-site-build daily
```

On a UTC scheduler use `30 18 * * *` instead. Both schedules fire at midnight
in India. Enable one schedule only. On startup, enqueue a catch-up build if
the last scheduled run was missed.

Compute today's calendar date in India once per build. Only dates later than
today qualify as upcoming. An event dated 15 August moves to the archive at
the first successful rebuild on 15 August in India. Hide its registration
link and hide the upcoming section if no future events remain. Use the same
cutoff on Home and Events, even when nobody publishes that day.

## Build, release and recover

1. In a fresh checkout of the approved revision, run `bun install --frozen-lockfile`
   and `bun run build` at the repository root. Fetch fresh published content
   during the build using the read token. Fail the job if a required query
   fails, and fail it if a core collection (Domains) queries back empty: an
   empty result means a missing or expired token, not missing content
   ([ADR-0002](../adr/0002-authenticated-content-reads.md)).
2. Check that `dist/index.html` exists and the generated pages contain the
   expected data. Stage the complete build in a new release directory.
   Atomically switch the web root to that release and refresh cached HTML.
3. Check the public HTTPS response and changed content. Keep the previous
   release available. On build failure keep serving it. On a failed public
   check switch back, refresh caches and verify recovery.
4. Record trigger, start time, duration, revision and outcome. Omit request
   bodies and credentials. Alert the backend team immediately on delivery,
   queue, build or deployment failure. Include the failing step and log location.
   Retry transient failures with bounded backoff.
5. Independently monitor the last verified release. Alert if a publication is
   still pending at five minutes, escalate at ten, and alert if the daily
   build has no verified success by 00:10 India time. After correcting the
   failure, enqueue a fresh build and verify the affected pages before closing
   the alert.

## Acceptance checks

| Test in staging | Expected result |
| --- | --- |
| Save a draft, then publish and later unpublish it | Draft stays private. Each published change reaches the public page within 10 minutes. |
| Send an unsigned request | Receiver returns 401 and queues nothing. |
| Run a build with a missing or expired read token | The job fails at the empty-content guard and the last good release stays online. |
| Publish again during an active build | A follow-up build serves the latest change within the original deadline. |
| Cross midnight in India without a publish | The event moves to Past within 24 hours and loses its registration link. |
| Force a build failure, then restore the worker | The last good site stays online, the team receives an alert and a retry updates the site. |
| Skip the timer once | The independent monitor alerts and a manual build restores the correct event list. |
