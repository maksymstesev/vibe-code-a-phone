# Vibe-code-o-phone: Plan

See SPEC.md for what we are building. "Check N" refers to the checklist in SPEC.md, section 8.

## Status (December 22, 2026)

Steps 1 to 5 are built and self-tested. The full version waits for your review and your test on a real phone (step 6).

## Steps

### Step 0. Agree on the plan
- [x] Functionality, limitations and definition of done discussed
- [x] Test checklist sheet created
- [x] SPEC.md and PLAN.md written
- [x] You said "start building" (the proposed items stand unless you change them)

### Step 1. Draw the phone and the two layouts
- [x] Original 3310-style handset with screen and all keys
- [x] Separate computer and phone views
- [x] Keys press down on click or tap; no keyboard listeners
- **Done when:** checks 1 to 4 look right. You review the look before we continue.

### Step 2. Build the game
- [x] Intro screen, three meters, key actions
- [x] Win, lose and restart
- [x] Joke text stored separately, in English
- **Done when:** checks 5 to 10 pass.

### Step 3. Add sound and vibration
- [x] Key beeps and original ringtone, generated in the browser (no audio files)
- [x] Incoming-call event, mute key
- [x] Phone shake and device vibration
- **Done when:** checks 12 to 16 pass.

### Step 4. Add the Snake easter egg
- [x] 7-2-2-7 code, controls, exit
- **Done when:** checks 17 to 19 pass.

### Step 5. Tune and self-test
- [x] Tune the numbers so a round lasts 3 to 5 minutes
- [x] Run through the checklist in a desktop and a phone-sized browser
- **Done when:** check 11 passes and no known bugs remain. Real-phone behavior still needs your test.

### Step 6. Publish and test
- [x] Publish as a shareable link: https://maksymstesev.github.io/vibe-code-a-phone/
- [ ] You test with the checklist sheet
- [ ] Fix every failed item and retest
- [ ] A friend plays one round (check 20)
- **Done when:** every Required check is marked Pass.

### Added after step 6
- [x] Nine languages with a switch button
- [x] Boosts: coffee, bigger model, clean streak, old keyboard, copy from a forum (versions: see CHANGELOG.md)
- [x] Seven mini games
- [x] Mini game list and volume slider
- [ ] A native speaker reads each translation

### Later (not part of this version)
- Keyboard controls

## How we build

- One self-contained webpage: no server, no sign-ups, no paid services.
- Review after step 1, and again when the full version is ready.

## Risks

| Risk | Response |
|---|---|
| iPhones do not support web vibration | The drawn phone shakes instead |
| A hosted page may run inside a frame that blocks vibration | Test on an Android phone early; if blocked, consider free hosting such as GitHub Pages |
| Browsers block sound until the first click or tap | The game starts with a button press |
| Jokes get old quickly | Many variations per action; the friend test checks the fun |

## Record of our conversation (December 13, 2026)

1. **Your request:** a simple, funny, interactive webpage called "vibe-code-o-phone", based on the attached meme picture (ignoring its text), with a Nokia 3310 as the prototype. Before any code, agree on functionality, limitations and definition of done, one topic at a time, with technical options explained simply with pros, cons and a recommendation.
2. **Functionality.** Offered: joke buttons, a mini vibe-coding game (recommended), or a phone with a real AI. **You chose the game**, plus 3310 key beeps, ringtone, vibration of the phone (not the screen), and a Snake-style easter egg with a special combination.
3. **Limitations.** **You chose:** real vibration plus the drawn phone shaking; computer first and ideally phones too; English first, other languages later; no deadline, no sign-ups, no paid services; AI and vibe-coding jokes. Sharing by link was assumed, as you did not pick an option.
4. **Definition of done.** Offered: "it works", checklist plus friend test (recommended), or polish until you love it. **You asked for a checklist you will test**, the "SaaS" digits as the secret code, mouse-only control with no keyboard listeners, and separate computer and phone views.
5. **Checklist.** Created as a sheet with 20 checks. Claude added: # mutes, 2/4/6/8 steer Snake, C exits.
6. **These documents.** You asked for SPEC.md and PLAN.md.
