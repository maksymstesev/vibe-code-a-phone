// Every word the player can read lives here, so a translation is one new file.
// No game logic in this file.
window.VCP = window.VCP || {};

VCP.text = {
  lang: 'en',

  page: {
    title: ['Vibe-', 'code-', 'o-phone'],
    tagline: 'It is the year 2000 and your phone has an AI in it. Press keys until it builds your app.',
    note: 'This keyboard is retired. Click the phone instead.',
    sheetTitle: 'What the keys say',
    sheetFoot: 'The wide key with the blue line starts and confirms. C goes back.',
    wordmark: 'vibe 3310',
  },

  // What each key means. Printed on the keys, on the desk card and on the phone screen.
  keys: {
    navi: 'Start',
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
    8: 'Vibe harder',
    9: 'Ship to prod',
    0: 'Show status',
    '*': 'Help',
    '#': 'Mute',
  },

  screen: {
    idleName: 'Vibe AI',
    idleSoftkey: 'Start',
    // Step 1 only: replaced by the game in step 2.
    previewStart: 'Game not built yet. The AI says it is 90% done.',
  },
};
