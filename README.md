<div align="center">

<img src="public/icon.svg" width="112" alt="A little house full of foam, with bubbles coming out of the chimney">

# הבית שלנו

**מטלות הבית, אבל בכיף** 🫧

House chores that make you smile. A tiny house that gets messy and clean again,<br>
the people (and pets) who live in it, and a bubble for every good deed.

[**Come in, the door is open →**](https://habayit-shelanu-wine.vercel.app)

<img src="docs/img/home.jpg" width="250" alt="The home screen: a house with six rooms, the family inside, and today's chores"> &nbsp;
<img src="docs/img/studio.jpg" width="250" alt="The character studio, choosing a hairstyle"> &nbsp;
<img src="docs/img/jar.jpg" width="250" alt="The shared jar, nearly full of everyone's bubbles">

</div>

## 👋 Hello!

Nobody ever woke up excited to take out the trash. We can't fix that, but we can put a small dancing person next to it.

**HaBayit Shelanu** ("our home") is a Hebrew app for couples, families, roommates and people who live with a very demanding cat. No nagging, no red alarms, no losers' table. Just a house you look after together.

## 🫧 What's inside

🏠 **A house that's alive.** Six rooms that really get messy when chores wait. Everyone wanders around, chats in little drawings, and goes to sleep at night. The sky follows the real time of day.

🎨 **A character that looks like you.** Swipe through a whole studio: 22 hairstyles, face shapes, noses, freckles, clothes, glasses, hats, a superhero cape. Choose your cleaning tool and your personal victory dance. Or roll the dice and meet someone new.

🐾 **Pets count too.** Dog, cat, rabbit, hamster, bird, turtle, and a goldfish who comes with its own bowl.

🫙 **One jar for everybody.** Every chore earns bubbles (בועות), and they all land in the same jar. Fill it together and open the prize you picked.

💛 **Warm words for kids.** Children mark what they did, and parents answer with "well done" instead of an inspection.

🔁 **Fair turns.** The app remembers whose turn it is, so you don't have to.

🎡 **Can't decide?** Spin the wheel.

🎂 **Events.** A birthday, guests, a holiday: who does what, and by when.

🧙 **Things that open up.** Bubbles unlock a wizard hat, wings, a space helmet. Also, there is a lost sock somewhere in the house.

🛒 **A shopping list** that sorts itself and remembers what you usually buy.

🏘️ **Friend homes.** Peek at how your friends' house is doing and send a flower. Your chores stay private.

📖 **A weekly story.** Once a week, one nice thing about each person.

↩️ **Oops-proof.** Tapped by mistake? Catch the bubble before it floats away.

<div align="center">

<img src="docs/img/done.jpg" width="220" alt="Everything is done: the whole family is dancing in front of the house"> &nbsp;
<img src="docs/img/recap.jpg" width="220" alt="A page from the weekly story"> &nbsp;
<img src="docs/img/shop.jpg" width="220" alt="The shopping list">

<img src="docs/img/studio-wide.jpg" width="680" alt="The character studio on a computer">

<sub>Everyone in the pictures is made up. Especially Pistachio the dog, sadly.</sub>

</div>

## 🚀 Try it

Open [the app](https://habayit-shelanu-wine.vercel.app) and sign up with an email and a password: a name, who lives at home, and you're in. Nothing to install; add it to your phone's home screen to use it like an app.

## 🧱 How it's built

Plain HTML, CSS and JavaScript with no build step. Every person, pet and room is modelled in code and shown in 3D with [three.js](https://threejs.org), with SVG drawings for devices without WebGL. Data and sign-in live in Supabase, where database rules keep each home private, and the site is hosted on Vercel.

## 🛠️ Set it up yourself

1. **Supabase**: create a project, open the SQL editor, paste all of `supabase/schema.sql` and run it once.
   Then do the same, in order, with `2-friends.sql` (friend homes), `3-reminders-team.sql` (reminders, notifications, team bonus), `4-allowance.sql` (groundwork for allowance), `5-together.sql` (prize jar, turns, parents, warm words), `6-events-times.sql` (events, several times a day, messages to the developer), `7-inbox.sql` (kinds of messages, and an inbox for whoever runs the app), `8-rooms.sql` (every home arranges its own rooms), `9-weekday.sql` (a weekly chore can have its own day) and `10-own-look.sql` (everyone chooses only their own look) from the same folder.
   To see the inbox in the app, add yourself once in the SQL editor: `insert into public.admins select id from auth.users where email = 'you@example.com';`
   Notifications also need one row in `push_config`: the site's address and a VAPID key pair. The private key never goes into this repository.
2. Put the project URL and the **publishable** key in `public/js/config.js`. That key is meant to be public; the database rules protect the data. Never put a secret or service key in this repository.
3. **Vercel**: import this repository. `vercel.json` already holds the settings.

For development there is a trial mode that keeps everything in the browser: run `localStorage.setItem('habayit.mode', 'demo')` in the console and reload.

## 🗂️ What lives where

- `public/js/api.js`: talks to Supabase, or to the browser in trial mode
- `public/js/gate.js`: sign-in, invitations, setting up a home
- `public/js/app.js`: the app's screens
- `public/js/friends.js`: friend homes
- `public/js/allowance.js`: allowance, marked as coming soon. No money moves
- `public/js/together.js`: the shared jar and prize, warm words, parents, the end-of-week pages
- `public/js/events.js`: getting ready for birthdays, guests and holidays
- `public/js/fun.js`: the wheel, the lost sock, items that open up, rare surprises
- `public/js/about.js`: the "how it works" tour, inviting, the signature and contact form
- `public/js/forms.js`: the add and edit forms, the settings, and one way back out of everything
- `public/js/plan.js`: whose chores and for how long, the plain list, one-tap marking, the first days in a new home
- `public/js/rooms.js`: the shape of the house, and the screen for arranging it
- `public/js/moments.js`: what just happened, said by a bubble or across a scene, and the undo bubble
- `public/js/remind.js`: reminders, notifications, team bonus. `public/sw.js` shows them, `api/push.mjs` sends them
- `public/js/looks.js`: how every person and pet is drawn, and the lists of everything you can choose
- `public/js/studio.js`: the character studio
- `public/js/folk.js`: life inside the house, small talk, and the sky
- `public/js/scenes.js`: opening screen and chore animations
- `supabase/schema.sql`: tables, access rules and functions

## 🧪 Tests

- `python tests/serve.py 8792` serves the site with the same security headers as Vercel.
- `python tests/test_db.py <data folder>` checks the database rules on a local Postgres (needs `pgserver` and `psycopg`).

<div align="center">

Made with 🧽 and love. Now go drink some water, the dishes can wait five minutes.

</div>
