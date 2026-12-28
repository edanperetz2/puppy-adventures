# Keeping Puppy Adventures available

[Game health](https://github.com/edanperetz2/puppy-adventures/actions/workflows/game-health.yml) runs on GitHub's standard Linux runner in this public repository. It uses read-only permissions. It needs no Vercel token, family code, database password or service key. Run both checks on demand with **Run workflow** on main. Failures appear in Actions and follow GitHub's [workflow notification settings](https://docs.github.com/en/actions/monitoring-and-troubleshooting-workflows/monitoring-workflows/notifications-for-workflow-runs). GitHub can disable schedules after 60 days of inactivity in public repositories. Check that the schedule is enabled after a long break.

## Family sync

At 06:17 UTC every third day of the month, the game checks Supabase health and both sync functions. Each function must reject a null album code before any account lookup or write. An unavailable database, unexpected status, or unexpected validation result fails the check after three attempts. No album is created or read. For a manual check run `node scripts/check-sync.mjs`.

A passing check cannot guarantee that a [free Supabase project](https://supabase.com/docs/guides/platform/going-into-prod) will stay active. If paused, resume it in the Supabase dashboard. On the paired device keep the existing app, browser data and family link. Save a private copy from the parent panel and use **סנכרון עכשיו** when online. Verify the confirmation time and sticker count. Never put the album code or a backup into a public issue.

## Deployment storage

Mondays at 06:43 UTC the job builds the game in GitHub Actions without deploying. It measures the static output and estimates main release storage from successful GitHub Vercel statuses. The estimate includes up to ten recent releases even after a quiet month and allows 32 days for retention and cleanup. The calculation uses the larger of the current and 2.38.0 outputs. It counts each distinct deployment URL once. It can overcount removed deployments and miss other projects, previews and redeployments. Missing or truncated recent history fails the check.

Investigate a build larger than 200 MB or an estimate reaching 7 GB. Check the actual team total in [Vercel Usage](https://vercel.com/edanperetz/~/usage) under **Deployment Storage → Projects**. The Hobby allowance is shared. For a local report run `npm ci`, `npm run build`, then `node scripts/check-storage.mjs` with a GitHub read token in `GITHUB_TOKEN`.

The intended [retention policy](https://vercel.com/docs/deployment-retention) applies to this project only. Allow 14 days for production, 7 for previews, and 1 for canceled and failed builds. Keep Vercel's protected releases, active domains and rollback options. Check the effective policy under **Project Settings → Build and Deployment → Deployment Retention Policy**. The checks never delete deployments or change account settings.
