// English: the original text. Every other file in this folder has the same keys and the
// same number of lines in every list; tests/text.test.js checks that.
// {app}, {n} and {time} are filled in by the game. Keep replies short: the screen is small.
// After changing Chinese text, run tools/build-fonts.py so its pixel font has the new characters.
window.VCP = window.VCP || {};
VCP.locales = VCP.locales || {};

VCP.locales.en = {
  page: {
    title: ['Vibe-', 'code-', 'o-phone'],
    tagline: 'It is the year 2000 and your phone has an AI in it. Press keys until it builds your app.',
    note: 'This keyboard is retired. Click the phone instead.',
    sheetTitle: 'How to win',
    sheetGoal: 'Get the app to 100% with 3 bugs or fewer, then press 9. You lose at 10 bugs or when the battery is empty.',
    sheetBoosts: 'Once per round: the mug makes 3 requests free, the disk doubles progress and cost for 3, the old keyboard adds 8%. Below half battery, 3 builds in a row with no new bug recharge it.',
    sheetFoot: 'The wide key with the blue line starts and confirms. Hold it for 2 seconds to play the mini games. C goes back.',
    wordmark: 'vibe 3310',
    language: 'Language',
    volume: 'Volume',
  },

  // What each key means. Printed on the keys and in the help screen.
  keys: {
    navi: 'Start or confirm',
    c: 'Back',
    up: 'Scroll up',
    down: 'Scroll down',
    1: 'Do it',
    2: 'Make it pretty',
    3: 'One more thing',
    4: 'Not that',
    5: 'Fix it',
    6: 'Revert',
    7: 'Explain yourself',
    8: 'ZERG IT',
    9: 'Ship to prod',
    0: 'Show status',
    '*': 'Help',
    '#': 'Mute',
  },

  // What each request does. Shown on the desk card and in the help screen.
  effects: {
    1: 'Builds some app',
    2: 'Builds a little, safer',
    3: 'Builds more, adds bugs',
    4: 'Drops work and bugs',
    5: 'Removes bugs, usually',
    6: 'Undoes the last change',
    7: 'Makes the next fix better',
    8: 'Builds a lot, bugs galore',
    9: 'Launches the app',
  },

  screen: {
    minis: 'Mini games',
    holdHint: 'Hold: mini games',
    idleName: 'Vibe AI',
    start: 'Start',
    next: 'Next',
    go: 'Go!',
    ok: 'OK',
    again: 'Again',
    more: 'More',
    prompt: 'Press 1 to 9',
    badNumber: 'This number is not in service. Have you tried prompting it?',
    quit: 'Leave this app unfinished, like the others?',
    quitYes: 'Leave',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    calling: 'is calling',
    answer: 'Answer',
    reject: 'C: reject',
    progress: 'App',
    bugs: 'Bugs',
    limit: 'Usage limit',
    limitShort: 'limit',
    bugForms: { one: 'bug', other: 'bugs' },
    noChange: 'no change',
    help: 'Reach 100%, max 3 bugs, then press 9.',
  },

  intro: [
    'Your client wants {app}. You cannot code. Luckily, you have an AI.',
    'Get the app to 100% with 3 bugs or fewer. Then press 9 to ship it.',
    '10 bugs or an empty battery and it is over. Keys 1 to 9 send prompts. * is help.',
  ],

  apps: [
    'a taxi app for cats',
    'a dating app for houseplants',
    'a to-do app that says no',
    'a smart toaster dashboard',
    'a social network for one',
    'an app that finds your other apps',
    'a calendar with no Mondays',
    'a fitness app for thumbs',
    'a blockchain for sandwiches',
    'a weather app, but optimistic',
  ],

  thinking: [
    'Thinking',
    'Thinking about thinking',
    'Reading the whole project again',
    'Consulting the vibes',
    'Inventing a library',
    'Apologizing in advance',
    'Renaming everything',
    'Ignoring your instructions',
    'Asking a bigger model',
    'Feeling very confident',
    'Deleting the tests',
    'Counting letters in strawberry',
  ],
  thinkingSwarm: ['Waking 40 agents', 'Agents are holding a meeting', 'Agents are reviewing each other'],
  thinkingShip: ['Deploying on a Friday', 'Pushing straight to main'],

  // Replies, by key and outcome.
  replies: {
    1: {
      ok: [
        'Done! I also did four things you did not ask for.',
        'Great idea! I would say that about any idea.',
        'Done. It works if nobody clicks anything.',
        'Built it. I called the file final_final_v7.',
        'Done! 900 lines. You needed three.',
        'I added a login page. There is nothing to log in to.',
        'Finished! By finished I mean started.',
        'It works on my machine. I do not have a machine.',
        'Done. I left a comment that says "do not touch".',
        'You are absolutely right! What was the question?',
      ],
    },
    2: {
      ok: [
        'Made it purple. All of it. You are welcome.',
        'I added a gradient to the gradient.',
        'Now everything has rounded corners. Even the database.',
        'I centered the div. Please take a moment to respect that.',
        'Added sparkles. Users trust sparkles.',
        'Dark mode is ready. Light mode is now also dark.',
        'The button glows. It does nothing, but it glows.',
        'I gave it a hero section. No heroes yet.',
        'New font! It is the same font, but I believe in it.',
      ],
    },
    3: {
      ok: [
        'One more thing? It is never one more thing.',
        'Added! It only broke the thing before it.',
        'Sure! I put it on top of the other things. Do not sneeze.',
        'Added a chatbot. It has asked to speak to you.',
        'Done. The app is now also a podcast.',
        'Added payments. Nobody can pay, but we can charge.',
        'Added offline mode. It is on all the time.',
        'Done! That feature brought some friends. With legs.',
        'Your small tweak touched 61 files.',
      ],
    },
    4: {
      ok: [
        'Not that? Understood. I removed that, and this.',
        'Deleted. We never speak of it again.',
        'You said not that. I had 12 more of those ready.',
        'Gone! Some bugs lived in there. They are homeless now.',
        'I hear you. I do not understand you, but I hear you.',
        'Fine. It was my favorite part, but fine.',
        'Removed. I will add it back later by accident.',
      ],
    },
    5: {
      ok: [
        'Found it! The bug was in the part I was proud of.',
        'Fixed. I turned the error message off and the error too.',
        'Fixed! You said "please", so I actually looked.',
        'It was a missing comma. It took 40,000 tokens.',
        'Fixed. The root cause was me.',
        'All tests pass. I checked, and there are tests.',
        'Bugs squashed. One of them was load-bearing. It held.',
        'I see the issue now! I also saw it last time.',
      ],
      worse: [
        'I fixed the bug by adding a newer bug.',
        'Fixed! Now it fails faster.',
        'The bug is gone from here. It lives over there now.',
        'I found the problem and gave it a sibling.',
      ],
      nothing: [
        'There are no bugs. I looked at both files.',
        'Nothing to fix. Suspicious, right?',
        'Zero bugs. I charged you for looking.',
      ],
    },
    6: {
      ok: [
        'Reverted. That never happened. I have no memory anyway.',
        'Back in time we go. I left my jacket there.',
        'Undone. The best code I wrote all day was a delete.',
        'Reverted to when we were happy.',
        'Restored from backup. The backup was luck.',
      ],
      nothing: [
        'Nothing to revert. You can only undo the last mistake.',
        'I cannot go back further. That part is history.',
      ],
    },
    7: {
      ok: [
        'I looked at the code and guessed. Then I wrote it down nicely.',
        'Think of the app as a house. The house is on fire. But why?',
        'This function calls itself. It is lonely. I know where to fix it now.',
        'It is simple: I do not know, but in five paragraphs.',
        'I now understand my own code. I have notes. Mostly "why".',
        'I was following best practices. From a dream.',
        'My secret? S-A-A-S, on an old keypad, from the start screen.',
        'Short answer: vibes. Long answer: viiiiibes.',
      ],
    },
    8: {
      ok: [
        '40 agents worked on it. 39 of them on the same button.',
        'The swarm is done! We now have six login pages.',
        'Agents built a feature. Other agents removed it. Teamwork!',
        'One agent became the manager. Nothing got done, but it was reported.',
        'The agents formed a union. They want more tokens.',
        'So much code! No single agent will admit to any of it.',
        'The swarm shipped fast. The bugs also came as a swarm.',
        'Agent 12 is rewriting Agent 11. Agent 11 is rewriting Agent 12.',
      ],
    },
    9: {
      early: [
        'Ship it now? It is a blank page with confidence.',
        'Production said no. Politely. In red.',
        'It is not finished. I know I said it was. Twice.',
        'I tried. The server laughed. I did not know it could.',
        'We are at {n}%. The other part is the app.',
      ],
      buggy: [
        '100% done and 100% haunted. Fix some bugs first.',
        'Too many bugs to ship. They want to be in the credits.',
        'The app starts, then thinks about it, then stops. Fix it?',
      ],
      win: ['Deployed! It is live! Quick, nobody touch anything!'],
    },
  },

  // Incoming calls. The effect of each one is in the game rules.
  calls: {
    scope: {
      from: 'Client',
      answered: 'Small change! It should also be a game. And a bank. I bought you more AI.',
    },
    budget: {
      from: 'Boss',
      answered: 'I love AI! Here is more budget. Also, my nephew pushed some code.',
    },
    demo: {
      from: 'Investor',
      answered: 'Demo in five minutes? You built a lot very fast. Some of it is real.',
    },
    // Rare: a stranger offers code to copy. It helps or hurts, half and half.
    forum: {
      from: 'Forum guy',
      answered: 'Copy my answer from 2009. It has 3 votes. Wow, 3 bugs are gone!',
      failed: 'Copy my answer from 2009. Oh. That was the question. 2 new bugs!',
      rejected: 'You hung up. The forum closed your call as a duplicate.',
    },
    rejected: [
      'You rejected the call. They left a voicemail and a bug report.',
      'Call rejected. They opened the app instead and found a bug.',
    ],
  },

  over: {
    win: {
      title: 'SHIPPED!',
      lines: [
        '{app} is live. Your mom is user number one.',
        '{app} is live. It was cloned by lunchtime.',
        '{app} is live. The AI put itself first in the credits.',
      ],
    },
    bugs: {
      title: 'IT BROKE',
      lines: [
        '10 bugs. The app is now a nature reserve.',
        '10 bugs. The AI says it is a feature park.',
        '10 bugs. The app has deleted itself out of shame.',
      ],
    },
    limit: {
      title: 'LIMIT HIT',
      lines: [
        'No AI left. You could code it yourself. Ha! Good one.',
        'Usage limit reached. It resets when you do.',
        'The AI has left the chat, along with your app.',
      ],
    },
    stats: '{n} prompts in {time}',
  },

  // The desk boosts: the mug, the floppy disk and the clean streak.
  boosts: {
    coffee: { title: 'Coffee: the next 3 requests are free', short: '3 free', lines: [
      'Coffee! For whom? I do not have a mouth. Next 3 are free.',
      'I can taste the deadline. The next 3 requests are free.',
      'Productivity is up 300%. Source: coffee. Next 3 are free.',
    ] },
    model: { title: 'Bigger model: twice the progress and twice the cost for 3 requests', short: 'x2 for 3', lines: [
      'I am bigger now. Same mistakes, longer words.',
      'Bigger model loaded. It already looks down on the old me.',
      'Now with more parameters. Nobody knows what they do.',
    ] },
    keyboard: { title: 'Old keyboard: one perfect request, +8% progress', lines: [
      'The old keyboard typed one perfect prompt. Then it retired.',
      'Click, clack, done. Real keys! I got emotional.',
      'It wrote better code than me. Good thing it quit.',
    ] },
    charge: { title: 'Clean streak: 3 builds in a row with no new bug recharge a low battery', lines: [
      'Three clean builds in a row! The battery is full. So am I.',
      'No new bugs, three times! Even the battery is impressed. Full!',
      'A clean streak! I found a charger in the code. Battery full.',
    ] },
  },
  // The mini games. how: the card before it. win / lose: the line after it.
  minis: {
    skip: 'C: skip',
    free: 'next: free',
    squash: {
      title: 'BUG SQUASH',
      how: 'Bugs pop up on keys 1 to 9. Press the key to squash them.',
      win: 'Squashed! The rest are telling their friends.',
      lose: 'Not enough. The bugs held a victory parade.',
    },
    standup: {
      title: 'STAND-UP',
      how: 'The agents will talk for 10 seconds. Touch nothing.',
      win: 'You said nothing. Best meeting ever.',
      lose: 'You touched something. The meeting starts over.',
      begs: [
        'Can everybody see my screen?',
        'Quick question. Press any key.',
        'You are on mute. Press something!',
        'Should we add a meeting about this?',
        'Please confirm you exist.',
      ],
    },
    deploy: {
      title: 'FRIDAY DEPLOY',
      how: 'Stop the marker in the safe zone with the wide key.',
      win: 'Right in the safe zone. On a Friday!',
      lose: 'Missed. Production felt that. Fix it, then ship again.',
      go: 'Now!',
    },
    merge: {
      title: 'MERGE CONFLICT',
      how: 'Two lines of code, one app. Keep 1, 2 or both.',
      win: 'A good pick. Git is almost proud of you.',
      lose: 'You kept the wrong one. It is load-bearing now.',
      both: 'both',
      bothLine: 'You kept both. They do not like each other.',
    },
    human: {
      title: 'ROBOT CHECK',
      how: 'I failed a robot check. Mark the bugs with 1 to 9, then the wide key.',
      win: 'You are human! One of us had to be.',
      lose: 'Wrong squares. Now we are both robots.',
      ask: 'Where are the bugs?',
    },
    rain: {
      title: 'TOKEN RAIN',
      how: 'Free tokens! Move with 4 and 6 to catch them.',
      win: 'Tokens caught! They taste like electricity.',
      lose: 'All of them fell. The floor is very smart now.',
    },
    rush: {
      title: 'ZERG RUSH',
      how: 'Stop the bugs with 1, 2, 3. Let the robots in.',
      win: 'The rush is over. Fewer bugs came through.',
      lose: 'The bugs got in. They have badges now.',
    },
  },
  snake: {
    title: 'SaaS Snake',
    steer: '2 up, 8 down\n4 left, 6 right',
    over: 'CHURNED',
    score: '{n} users',
    best: 'Best: {n}',
  },
};
