# yeahway-videos

Working repo for the Yeahway YouTube channel's daily Shorts.

- `main` holds only the logs: `_published.md` (every upload) and `_learnings.md` (stats, rules, queue).
- Each finished Short is pushed to its own short-lived branch `v-<date>-<slug>` so Zapier can fetch it from
  `https://raw.githubusercontent.com/yeahway-25/yeahway-videos/<branch>/<file>`. The branch is deleted after the
  upload is confirmed, so videos don't pile up here.
