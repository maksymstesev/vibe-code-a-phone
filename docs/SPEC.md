# Vibe-code-o-phone: Specification

A simple, funny, interactive webpage: a Nokia 3310-style phone on which you "vibe code" an app with a pretend AI.

Items marked **(proposed)** were suggested by Claude and are not yet confirmed. Change any of them.

## 1. Scope

- Mini vibe-coding game.
- Nokia 3310 as the prototype. The drawing is original, with no Nokia logo and no Nokia signature tune.
- Key beeps, ringtone and vibration.
- Hidden Snake game (easter egg).
- Nine languages: English, Chinese (Simplified), Hindi, Spanish, Modern Standard Arabic, French, Portuguese (Brazil), Ukrainian, Russian. A globe button in the bottom right corner switches between them, also during a round. The first visit follows the browser's language; the choice is remembered. The names "Vibe-code-o-phone" and "vibe 3310" and the key "ZERG IT" stay the same everywhere.
- Jokes are about AI and vibe coding.
- No sign-ups, no paid services, no deadline.
- Not in scope for now: real AI, keyboard controls.

## 2. Screens and layout

Computer and phone have separate views, so each looks natural.

| View | Priority | Layout |
|---|---|---|
| Computer | Main target | Whole phone visible without scrolling, centered on a desk-like background with a short title and hint beside it **(proposed)** |
| Phone | Should work well | The handset fills the screen, no sideways scrolling, keys easy to tap **(proposed details)** |

## 3. Controls

- Mouse clicks on the computer, taps on a phone.
- No keyboard listeners.

Number keys show the digit and its command, not the alphabet.

| Key | Action **(proposed)** |
|---|---|
| Navi (middle) | Start, confirm, answer a call. Held for 2 seconds while no round is running: list of mini games |
| C | Back, reject a call, exit Snake |
| Up / down | Scroll long messages |
| 1 | Do it |
| 2 | Make it pretty |
| 3 | One more thing |
| 4 | Not that |
| 5 | Fix it |
| 6 | Revert |
| 7 | Explain yourself |
| 8 | ZERG IT |
| 9 | Ship to prod |
| 0 | Show status |
| * | Help |
| # | Mute / unmute |

## 4. Game rules (proposed)

| Meter | Starts at | Meaning |
|---|---|---|
| Progress | 0% | How finished the app is |
| Bugs | 0 | How broken it is |
| Usage limit | 100% | How much AI you have left |

- Every request costs some usage limit. The AI "thinks", then replies with a joke.
- Requests can add progress, add bugs or remove bugs.
- **ZERG IT** (key 8) sends a swarm of AI agents at the app: the biggest jump in progress, the most new bugs and the highest usage cost. Its jokes are about agents getting in each other's way.
- **Win:** press "Ship to prod" at 100% progress with 3 bugs or fewer.
- **Lose:** the limit reaches 0%, or bugs reach 10.
- Shipping too early is rejected with a joke and costs some limit.
- Two calls come in during a round. Answering brings more usage limit or progress, at a price; rejecting adds a bug. A call never ends the round by itself.
- "Explain yourself" makes the next "Fix it" stronger and safe. "Fix it" can otherwise backfire.
- **Boosts.** Each works once per round and only while the app is being built. Otherwise the object just shakes. Coffee and the bigger model cannot run together.
  - Coffee: click the mug. The next 3 requests are free, then the mug is empty.
  - Bigger model: click the floppy disk. The next 3 requests bring double progress and cost double. The disk disappears and leaves dust, which clears when the boost ends.
  - Old keyboard: click it. It types one perfect request for +8% progress at no cost, with the sound of a mechanical keyboard. Only then does the "retired" sticky note appear on it.
  - Copy from a forum: a rare extra call (at most a third of rounds), after 10 to 14 requests and only with 3 bugs or more. Answering removes 3 bugs or adds 2, half and half. Rejecting costs nothing.
  - Clean streak: with half the battery or less, 3 building requests (keys 1, 2, 3, 8) in a row without a new bug refill it to 100%. A new bug resets the streak.
  - On small screens the mug, disk and keyboard are buttons in the bottom left corner, and there is no sticky note.
- **Mini games.** At most two per round, each kind once, at least 3 requests apart. A card explains each one; C skips it at no cost. They last up to 15 seconds and never end the round.
  - Bug squash (7 bugs or more): press keys 1 to 9 as bugs pop up. Every 3 squashed remove 1 bug, up to 3.
  - Stand-up meeting (after ZERG IT): touch nothing for 10 seconds for +5% limit.
  - Zerg rush (after ZERG IT): stop bugs in three lanes with 1, 2, 3 and let robots in. Removes up to 3 bugs.
  - Merge conflict (after Revert): the sane line gives +5% progress, the silly one +1 bug, both give +3% and +1 bug.
  - Robot check (random): mark all squares with bugs. The next request is free.
  - Token rain (below 25% limit): catch tokens with 4 and 6, +1% limit each, up to 10%.
  - Friday deploy (before the first launch that could succeed, on top of the two): stop the marker in the safe zone or get 2 new bugs. C cancels the launch.
  - All seven can be practised from the list: hold the middle key for 2 seconds on the start screen or after a round. Practice does not affect any round.
  - Adding `#try-squash` to the address opens a round at that game. Names: squash, standup, deploy, merge, human, rain, rush.
- All numbers are at the top of `js/game.js`.
- A round lasts about 3 to 5 minutes.
- After a win or loss, the player can restart and everything resets.
- A short intro screen explains the goal, so no outside help is needed.

## 5. Sound and vibration

- Key beeps in the style of the 3310.
- An original ringtone. It plays on an incoming "call" (for example, from your client) and stops on answer or reject **(proposed trigger)**.
- The drawn phone shakes, including the screen content.
- Devices that support web vibration also vibrate. iPhones do not.
- A speaker button left of the language button opens a vertical volume slider on hover or click. It changes all sounds, ends mute, and the level is remembered.
- Sound and vibration start only after the first click or tap, as browsers require.

## 6. Easter egg: Snake

- Secret code: **7-2-2-7** ("SaaS" on a classic keypad; our keys show commands, not letters).
- The code works on the start screen only, so it does not trigger game actions **(proposed)**.
- Steer with 2 (up), 4 (left), 6 (right), 8 (down) **(proposed)**.
- Food grows the snake. Hitting a wall or yourself ends the game.
- C returns to the main game **(proposed)**.

## 7. Delivery

- Shared as a link **(assumed: recommended option, not explicitly confirmed)**.
- Joke and interface text is kept apart from the game logic, one file per language in `locales/`.

## 8. Definition of done

Every Required check passes. The same list is in the "Vibe-code-o-phone test checklist" sheet, where results are recorded.

| # | Check and expected result | Priority |
|---|---|---|
| 1 | Computer: the page has its own desktop layout and the whole phone is visible without scrolling | Required |
| 2 | Phone: a separate layout fills the screen, no sideways scrolling, keys easy to tap | Required |
| 3 | Every key visibly presses down and responds | Required |
| 4 | The computer keyboard does nothing | Required |
| 5 | A new game explains what to do without outside help | Required |
| 6 | The pretend AI replies with English jokes about AI and vibe coding | Required |
| 7 | Bugs pile up and the usage limit goes down | Required |
| 8 | A round can be won by shipping to production | Required |
| 9 | A round can be lost by running out of limit or breaking everything | Required |
| 10 | After a win or loss, restarting resets everything | Required |
| 11 | A full round takes about 3 to 5 minutes | Required |
| 12 | Keys make 3310-style beeps | Required |
| 13 | The ringtone plays when the phone rings and stops on answer or reject | Required |
| 14 | # mutes and unmutes beeps and ringtone | Required |
| 15 | The drawn phone shakes, screen content included | Required |
| 16 | An Android device also vibrates (N/A without one) | Nice to have |
| 17 | 7-2-2-7 opens Snake | Required |
| 18 | Snake steers with 2, 4, 6, 8; food grows it; collisions end it | Required |
| 19 | C returns from Snake to the main game | Required |
| 20 | A friend plays one round without help and understands it | Required |
