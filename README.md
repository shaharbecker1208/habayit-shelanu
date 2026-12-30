<div align="center">

<img src="public/icon.svg" width="112" alt="A little house full of foam, with bubbles coming out of the chimney">

# הבית שלנו

**מטלות הבית, אבל בכיף** 🫧

House chores that make you smile. A tiny house that gets messy and clean again,<br>
the people (and pets) who live in it, and a bubble for every good deed.

[**Come in, the door is open →**](https://habayit-shelanu-wine.vercel.app)

<img src="docs/img/home.jpg" width="250" alt="The home screen in the morning: a 3D house with six rooms, the family busy inside, and today's chores below"> &nbsp;
<img src="docs/img/night.jpg" width="250" alt="The same house at night: stars, warm lights, and everyone asleep in bed or on the sofa"> &nbsp;
<img src="docs/img/jar.jpg" width="250" alt="The shared jar with everyone's bubbles, and the family standing around it">

</div>

## 👋 Hello!

Nobody ever woke up excited to take out the trash. We can't fix that, but we can put a small dancing person next to it.

**HaBayit Shelanu** ("our home") is a Hebrew app for couples, families, roommates and people who live with a very demanding cat. No nagging, no red alarms, no losers' table. Just a house you look after together.

## 🫧 What's inside

🏠 **A house that's alive.** Six little 3D rooms that you can turn with a finger. Chores that wait make them messy. Everyone inside keeps busy with whatever the room is for, chats in little drawings, and goes to bed at night. The sky follows the real time of day. You can also rename the rooms and move them around.

🫧 **One tap, one bubble.** Tick a chore and it's done, in your name, today. Somebody else did it, or it was yesterday? One small sheet fixes both. Tapped by mistake? Catch the bubble before it floats away.

🗓️ **Chores that fit real life.** Every day, every week, only on Fridays, a few times a day, or just **when needed**: that one waits quietly at the side until somebody says the bin is full.

🎨 **A character that looks like you.** 22 hairstyles, face shapes, noses, beards, clothes, glasses, hats. Choose your cleaning tool and your personal victory dance, or roll the dice and meet someone new. Once you've joined, only you choose your look.

🐾 **Pets count too.** Dog, cat, rabbit, hamster, bird, turtle, and a goldfish.

🫙 **One jar for everybody.** Every chore earns bubbles (בועות), and they all land in the same jar. Want a goal? Pick a prize and fill the jar together.

🎂 **Events.** A birthday, guests, a holiday, a trip: who does what, and by when. Each kind has its own scene, and on the birthday cake the candles light up as things get done.

🔁 **Fair turns.** The app remembers whose turn it is, so you don't have to. And if nobody can decide, spin the wheel.

💛 **Warm words for kids.** Children mark what they did, and parents answer with "well done" instead of an inspection.

🔔 **Gentle reminders.** A morning or evening summary, or a reminder for one chore, straight to the phone.

🛒 **A shopping list** that sorts itself and remembers what you usually buy.

🏘️ **Friend homes.** Peek at how your friends' house is doing and send a flower. Your chores stay private.

🧙 **Small surprises.** Bubbles open up a wizard hat, wings, a space helmet. Also, there is a lost sock somewhere in the house.

📝 **Not in the mood for a house?** Switch to a plain list. Same chores, no drawings.

<div align="center">

<img src="docs/img/list.jpg" width="220" alt="Today's chores, and a folded card for chores that are done only when needed"> &nbsp;
<img src="docs/img/events.jpg" width="220" alt="Getting ready for a birthday: a cake with one lit candle, balloons, presents and a list"> &nbsp;
<img src="docs/img/studio.jpg" width="220" alt="The character studio, choosing a face shape">

<img src="docs/img/shop.jpg" width="220" alt="The shopping list, sorted by kind"> &nbsp;
<img src="docs/img/done.jpg" width="220" alt="Everything is done: the whole family is cheering in front of a clean house">

<img src="docs/img/home-wide.jpg" width="680" alt="The home screen on a computer: chores on one side, the house on the other">

<img src="docs/img/studio-wide.jpg" width="680" alt="The character studio on a computer">

<sub>Everyone in the pictures is made up. Especially Pistachio the dog, sadly.</sub>

</div>

## 🚀 Try it

Open [the app](https://habayit-shelanu-wine.vercel.app) and sign up with an email and a password: a name, who lives at home, and you're in. Nothing to install; add it to your phone's home screen to use it like an app.

## 🧱 How it's built

Plain HTML, CSS and JavaScript. No framework and no build step: what is in `public/` is exactly what the browser gets.

```mermaid
flowchart LR
  A["The app<br/>public/, on Vercel"] -- "sign-in, reads and writes" --> B[("Supabase<br/>Postgres")]
  B -- "something changed" --> A
  B -- "every minute: whose reminder is due?" --> C["api/push.mjs<br/>on Vercel"]
  C -- "encrypted notification" --> D["The phone<br/>public/sw.js"]
```

- **The house is 3D, and all of it is code.** Every person, pet, room and cake is built from rounded shapes with [three.js](https://threejs.org), in a soft clay finish. There are no model files. One canvas sits behind the page and the page scrolls over it. Devices without WebGL get SVG drawings of the same people and rooms.
- **The database makes the rules.** Each home sees only its own data (row level security), and what children may change is checked in Postgres, not only in the app. "Last done" and whose turn is next are worked out there from the log of what was done, so an undo or a correction never leaves them wrong.
- **Phones stay in step.** When something changes, the database only signals which table moved, and each open phone in that home loads it again.
- **It grows in parts.** Each `supabase/*.sql` file adds one, and the app hides what the database doesn't have yet.
- **Nothing extra gets in.** A strict content security policy: scripts only from the site itself, with three.js and the Supabase client served from `public/vendor`.

## 🛠️ Set it up yourself

1. **Supabase**: create a project, open the SQL editor, paste all of `supabase/schema.sql` and run it once.
   Then do the same, in order, with `2-friends.sql` (friend homes), `3-reminders-team.sql` (reminders, notifications, team bonus), `4-allowance.sql` (groundwork for allowance), `5-together.sql` (prize jar, turns, parents, warm words), `6-events-times.sql` (events, several times a day, messages to the developer), `7-inbox.sql` (kinds of messages, and an inbox for whoever runs the app), `8-rooms.sql` (every home arranges its own rooms), `9-weekday.sql` (a weekly chore can have its own day), `10-own-look.sql` (everyone chooses only their own look) and `11-when-needed.sql` (chores that wait until they are needed) from the same folder.
   To see the inbox in the app, add yourself once in the SQL editor: `insert into public.admins select id from auth.users where email = 'you@example.com';`
   Notifications also need one row in `push_config`: the site's address and a VAPID key pair. The private key never goes into this repository.
2. Put the project URL and the **publishable** key in `public/js/config.js`. That key is meant to be public; the database rules protect the data. Never put a secret or service key in this repository.
3. **Vercel**: import this repository. `vercel.json` already holds the settings.

For development there is a trial mode that keeps everything in the browser: run `localStorage.setItem('habayit.mode', 'demo')` in the console and reload.

## 🗂️ What lives where

**The screens**
- `public/js/app.js`: the state, the four tabs, marking a chore as done
- `public/js/gate.js`: sign-in, invitations, setting up a home
- `public/js/forms.js`: the add and edit forms, "who and when", the settings, and one way back out of everything
- `public/js/plan.js`: whose chores and for how long, chores for when they are needed, the plain list, the first days in a new home
- `public/js/rooms.js`: arranging and naming the rooms
- `public/js/studio.js`: the character studio
- `public/js/together.js`: the shared jar and prize, warm words, parents
- `public/js/events.js`: getting ready for birthdays, guests, holidays and trips
- `public/js/friends.js`: friend homes
- `public/js/remind.js`: reminders, notifications, team bonus
- `public/js/fun.js`: the wheel, the lost sock, items that open up, rare surprises
- `public/js/about.js`: the "how it works" tour, inviting, the signature and contact form
- `public/js/allowance.js`: allowance, marked as coming soon. No money moves

**The house and the people in it**
- `public/js/clay.js`: the clay kit: shapes, textures, people and animals in 3D
- `public/js/house3.js`: the 3D house, the jar and the event scenes, and the light at every hour
- `public/js/folk.js`: where everyone goes, small talk, bedtime, and the sky
- `public/js/acts.js`: what people do in each room
- `public/js/looks.js`: everything you can choose for a character, and the same characters as drawings
- `public/js/scenes.js`: the opening, and a short ending for each kind of chore
- `public/js/moments.js`: what just happened, said by a bubble, and the undo bubble
- `public/js/art.js`: icons

**Behind the scenes**
- `public/js/api.js`: talks to Supabase, or to the browser in trial mode
- `public/js/util.js`, `public/js/config.js`: small helpers, and which Supabase project to use
- `public/sw.js`: shows notifications. `api/push.mjs` sends them
- `supabase/`: tables, access rules and functions, one file for each part

## 🧪 Tests

- `python tests/serve.py 8792` serves the site with the same security headers as Vercel.
- `python tests/test_db.py <data folder>` checks the database rules on a local Postgres (needs `pgserver` and `psycopg`).

<div align="center">

Made with 🧽 and love. Now go drink some water, the dishes can wait five minutes.

</div>
