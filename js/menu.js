// The language button in the bottom right corner. Mouse and touch only, like the phone.
window.VCP = window.VCP || {};

VCP.createLanguageMenu = ({ root, onPick }) => {
  const globe = root.querySelector('.globe');
  const list = root.querySelector('.languages');

  const show = (open) => {
    list.hidden = !open;
    globe.setAttribute('aria-expanded', open);
  };
  const refresh = () => {
    globe.setAttribute('aria-label', VCP.text.page.language);
    globe.title = VCP.text.page.language;
    list.setAttribute('aria-label', VCP.text.page.language);
    for (const item of list.children) item.setAttribute('aria-checked', item.dataset.code === VCP.i18n.current.code);
  };

  for (const { code, name, lang, dir } of VCP.languages) {
    const item = document.createElement('button');
    item.type = 'button';
    item.tabIndex = -1;
    item.setAttribute('role', 'menuitemradio');
    item.dataset.code = code;
    item.lang = lang || code;
    if (dir) item.dir = dir;
    item.style.textAlign = 'left';
    item.textContent = name;
    item.addEventListener('click', async () => {
      show(false);
      if (await onPick(code)) VCP.i18n.remember(code);
      refresh();
    });
    list.append(item);
  }

  // Keeps focus off the buttons, so Enter and Space cannot press them.
  root.addEventListener('mousedown', (e) => e.preventDefault());
  globe.addEventListener('click', () => show(list.hidden));
  document.addEventListener('pointerdown', (e) => !root.contains(e.target) && show(false));
  refresh();
};
