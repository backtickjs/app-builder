# app-builder

The Backtick app: the phone app and every host it talks to, one folder per host in `apps/`, laid out as Vercel's own is: `vercel.com` is Vercel's, and `<project>.vercel.app` is each user's project. Here `backtickjs.com` is the Backtick app's, and `<id>.backtickjs.app` is each app. It's built on [Backtick.js](https://github.com/backtickjs/backtick), installed from npm.

| Folder                                            | Serves                        | What it is                                                                                                                                                                                                          |
| ------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`backtickjs.com`](apps/backtickjs.com)           | `https://backtickjs.com`      | The Backtick app's own site: what the app is, download, support, privacy and terms, and redirects to the docs on backtickjs.dev. A Vercel Function, built as backtickjs.dev is.                                     |
| [`mcp.backtickjs.com`](apps/mcp.backtickjs.com)   | `https://mcp.backtickjs.com`  | The service: the MCP server Claude and ChatGPT connect to, sign-in for it, the build sandbox that checks apps and compiles their releases. Holds the secrets.                                                       |
| [`auth.backtickjs.com`](apps/auth.backtickjs.com) | `https://auth.backtickjs.com` | The Backtick app's sign-in: an OAuth 2.1 authorization server (PKCE, DPoP, tokens for one origin each) and the sign-in page.                                                                                        |
| [`app.backtickjs.com`](apps/app.backtickjs.com)   | `https://app.backtickjs.com`  | The Backtick app's own screens on the phone (sign-in, the app list), from `com.backtickjs.app/server`.                                                                                                              |
| [`backtickjs.app`](apps/backtickjs.app)           | `https://<id>.backtickjs.app` | Each app at its own host, a Cloudflare Worker: its screens for the phone, each from the app's release in an isolate of its own, and a page to open it for a browser. Users' code runs here, so it holds no secrets. |
| [`com.backtickjs.app`](apps/com.backtickjs.app)   | the phone                     | The Backtick app on phones: it shows every screen from those hosts. `client/` is the Expo app, `server/` its own screens.                                                                                           |

A path on the phone is the path on the server: an app's `<Link href="/day">` is its `app.get("/day")`, fetched from `https://<id>.backtickjs.app/day`. The app is the host, never a prefix.

How a screen reaches the phone:

```
phone ── GET https://app.backtickjs.com/ ─────────────────► app.backtickjs.com: the Backtick app's home (sign-in, your apps)
phone ── GET https://<id>.backtickjs.app/day ─────────────► backtickjs.app (Cloudflare): the latest version from Supabase,
                                                             as the phone's user; its release answers /day in an isolate
Claude ── MCP ────────────────────────────────────────────► mcp.backtickjs.com: new_app, get_app, save_app (each save
                                                             checks the app and stores its release in Supabase)
```

`supabase/` is the database every host shares: its schema as migrations, applied from here with `pnpm exec supabase db push`.

## Deploying

A push to `main` deploys every Vercel host it changes: each is a Vercel project connected to this repo, with its folder as its root directory. Vercel skips a host when neither its folder, nor a workspace package it depends on, nor its part of the lockfile changed; a change outside the workspace (a root file) deploys them all. Each production deployment goes live only once CI's `check` job passes on its commit (a Deployment Check, 30 minutes at most); a pull request gets a preview of each host it changes.

So `main` must always be safe to ship as it is:

1. A migration is applied (`supabase db push`, from the root) before the commit that needs it reaches `main`, or the code works with and without it.
2. A secret, a variable or DNS a commit needs is set before it's pushed.

Vercel's settings for this live in each project: the connection, "skip unaffected projects" (`enableAffectedProjectsDeployments`) and the `CI` check.

The skip is each host's `ignoreCommand` (its `vercel.json`): `turbo query affected` against the commit last deployed, or `HEAD^` for a deployment Vercel didn't start from a push, such as Create Deployment. So a manual deployment of a commit that didn't change the host is skipped; deploy a host by pushing a change to it, or to a root file for all of them.

`backtickjs.app` deploys the same way from Cloudflare (Workers Builds on the Worker `backtickjs-app`): a push to `main` that changes its folder or the lockfile runs `pnpm run deploy` there. Unlike Vercel, Cloudflare doesn't wait for CI: the commit goes live as soon as Wrangler deploys it.
