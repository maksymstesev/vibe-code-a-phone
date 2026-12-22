// The list of languages, and loading one. The texts themselves are in locales/.
window.VCP = window.VCP || {};

// screen: how text is drawn on the phone. Without a font it uses our own pixel letters (js/font.js).
// line, foot and top are in LCD pixels: line height, bottom row, first row under the meters.
{
  const PIXEL = { line: 9, foot: 56, top: 10 };
  VCP.languages = [
    { code: 'en', name: 'English', screen: PIXEL },
    { code: 'zh', name: '中文（简体）', lang: 'zh-Hans', screen: { font: '"Unifont zh"', size: 16, base: 14, light: 400, bold: 400, line: 9, foot: 55, top: 10 } },
    { code: 'hi', name: 'हिन्दी', screen: { font: '"Noto Devanagari", "Rubik"', size: 16, base: 15, light: 500, bold: 700, line: 10, foot: 53, top: 11 } },
    { code: 'es', name: 'Español', screen: PIXEL },
    { code: 'ar', name: 'العربية', dir: 'rtl', screen: { font: '"Noto Arabic", "Rubik"', size: 16, base: 14, light: 500, bold: 700, line: 10, foot: 54, top: 11 } },
    { code: 'fr', name: 'Français', screen: PIXEL },
    { code: 'pt', name: 'Português (Brasil)', screen: PIXEL },
    { code: 'uk', name: 'Українська', screen: PIXEL },
    { code: 'ru', name: 'Русский', screen: PIXEL },
  ];
}

VCP.i18n = (() => {
  const STORE = 'vibe-code-o-phone.language';
  // The page links its files as name.js?v=version; language files use the same version.
  const version = new URL(document.currentScript.src || location.href).search;
  const find = (code) => VCP.languages.find((l) => l.code === code);

  const loadScript = (code) =>
    new Promise((resolve, reject) => {
      if (VCP.locales[code]) return resolve();
      const script = document.createElement('script');
      script.src = `locales/${code}.js${version.startsWith('?v=') ? version : ''}`;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Could not load ${code}`));
      document.head.append(script);
    });

  // French puts a space before ! ? : ; and inside quotes. It must never break a line.
  const tidy = (value) => {
    if (typeof value === 'string') return value.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    if (Array.isArray(value)) return value.map(tidy);
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, tidy(v)]));
  };

  return {
    current: null,
    // Loads the text and its screen font, then makes it the current language.
    async use(code) {
      const language = find(code) || find('en');
      await loadScript(language.code);
      const text = language.code === 'fr' ? tidy(VCP.locales.fr) : VCP.locales[language.code];
      const { font, light, bold, size } = language.screen;
      if (font) {
        const sample = text.keys[1] + text.screen.help;
        await Promise.all([light, bold].map((w) => document.fonts.load(`${w} ${size}px ${font}`, sample))).catch(() => {});
      }
      VCP.text = text;
      this.current = language;
      const root = document.documentElement;
      root.lang = language.lang || language.code;
      root.dir = language.dir || 'ltr';
    },
    remember(code) {
      try { localStorage.setItem(STORE, code); } catch { /* private mode */ }
    },
    // A saved choice first, then the browser's language, then English.
    preferred() {
      let saved = null;
      try { saved = localStorage.getItem(STORE); } catch { /* private mode */ }
      const wanted = [saved, ...(navigator.languages || [navigator.language])];
      return wanted.map((l) => l && l.toLowerCase().split('-')[0]).find((l) => l && find(l)) || 'en';
    },
    plural: (n, forms) => forms[new Intl.PluralRules(VCP.i18n.current.code).select(Math.abs(n))] || forms.other,
  };
})();
