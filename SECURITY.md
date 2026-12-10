# Security

## Reporting a vulnerability

Please report vulnerabilities privately, through GitHub:
[report a vulnerability](https://github.com/backtickjs/app-builder/security/advisories/new).
Don't open a public issue. You'll get a reply within a few days, and a fix or a
plan before anything is disclosed.

## What's covered

The Backtick app and the hosts it talks to, as they run in production:

- the phone app, at its latest store build and update;
- `mcp.backtickjs.com`, `auth.backtickjs.com`, `app.backtickjs.com`,
  `backtickjs.com` and `<id>.backtickjs.app`;
- the database's schema and policies, in `supabase/`.

A vulnerability in Backtick.js itself, the framework the app is built on, goes
to [its repo](https://github.com/backtickjs/backtick/security/advisories/new).

Please don't test against other people's accounts or apps, or degrade the
service: use an account and apps of your own.
