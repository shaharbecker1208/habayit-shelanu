# הבית שלנו

A Hebrew home-chores app: a little house that gets messy and clean, characters for everyone who lives there, and points called בועות.

Plain HTML, CSS and JavaScript with no build step. Data and sign-in live in Supabase, hosting on Vercel.

## Set up

1. **Supabase**: create a project, open the SQL editor, paste all of `supabase/schema.sql` and run it once.
   Then do the same, in order, with `2-friends.sql` (friend homes), `3-reminders-team.sql` (reminders, notifications, team bonus), `4-allowance.sql` (groundwork for allowance) and `5-together.sql` (prize jar, turns, parents, warm words) from the same folder.
   Notifications also need one row in `push_config`: the site's address and a VAPID key pair. The private key never goes into this repository.
2. Put the project URL and the **publishable** key in `public/js/config.js`. That key is meant to be public; the database rules protect the data. Never put a secret or service key in this repository.
3. **Vercel**: import this repository. `vercel.json` already holds the settings.

The sign-in page also offers a trial mode that keeps everything in the browser.

## Files

- `public/js/api.js`: talks to Supabase, or to the browser in trial mode
- `public/js/gate.js`: sign-in, invitations, setting up a home
- `public/js/app.js`: the app's screens
- `public/js/friends.js`: friend homes
- `public/js/allowance.js`: allowance, marked as coming soon. No money moves
- `public/js/together.js`: the shared jar and prize, warm words, parents, the end-of-week pages
- `public/js/moments.js`: what just happened, said by a bubble or across a scene, and the undo bubble
- `public/js/remind.js`: reminders, notifications, team bonus. `public/sw.js` shows them, `api/push.mjs` sends them
- `public/js/folk.js`: characters, pets and the sky
- `public/js/scenes.js`: opening screen and chore animations
- `supabase/schema.sql`: tables, access rules and functions

## Tests

- `python tests/serve.py 8792` serves the site with the same security headers as Vercel.
- `python tests/test_db.py <data folder>` checks the database rules on a local Postgres (needs `pgserver` and `psycopg`).
