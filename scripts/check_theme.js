// Dependency-free regression checks for the theme's first render and preference handling.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../js/theme.js'), 'utf8');

function visit({ saved = null, storageBlocked = false } = {}) {
  const root = { dataset: {} };
  const label = { textContent: '' };
  const attributes = {};
  const listeners = {};
  let current = saved;
  const button = {
    hidden: true,
    querySelector: () => label,
    setAttribute: (key, value) => { attributes[key] = value; },
    addEventListener: (type, fn) => { listeners[type] = fn; },
  };
  let themeColor;
  const document = {
    documentElement: root,
    readyState: 'loading',
    querySelector: (selector) => selector === '.theme-toggle'
      ? button : { setAttribute: (_, value) => { themeColor = value; } },
    addEventListener: (type, fn) => { listeners[type] = fn; },
  };
  const localStorage = {
    getItem() {
      if (storageBlocked) throw Error('Storage unavailable');
      return current;
    },
    setItem(_, value) {
      if (storageBlocked) throw Error('Storage unavailable');
      current = value;
    },
  };
  vm.runInNewContext(source, {
    document, localStorage,
    window: { addEventListener: (type, fn) => { listeners[type] = fn; } },
  });
  return {
    theme: () => root.dataset.theme,
    color: () => themeColor,
    label: () => label.textContent,
    accessibleName: () => attributes['aria-label'],
    saved: () => current,
    visible: () => !button.hidden,
    ready: () => listeners.DOMContentLoaded(),
    toggle: () => listeners.click(),
    externalChange: (newValue) => listeners.storage({ key: 'portfolio-theme', newValue }),
  };
}

const first = visit();
assert.equal(first.theme(), 'dark');
first.ready();
assert.equal(first.color(), '#0e1823');
assert.equal(first.label(), 'Light mode');
assert.equal(first.visible(), true);
first.toggle();
assert.equal(first.theme(), 'light');
assert.equal(first.saved(), 'light');
assert.equal(first.accessibleName(), 'Switch to dark theme');

const next = visit({ saved: first.saved() });
assert.equal(next.theme(), 'light', 'Saved light preference is applied before DOM ready');
next.ready();
assert.equal(next.color(), '#ffffff');
next.toggle();
assert.equal(next.theme(), 'dark');
assert.equal(next.saved(), 'dark');
next.externalChange('light');
assert.equal(next.theme(), 'light', 'Preference changes in another tab are reflected');

const noStorage = visit({ storageBlocked: true });
assert.equal(noStorage.theme(), 'dark');
noStorage.ready();
noStorage.toggle();
assert.equal(noStorage.theme(), 'light', 'Switching works even if storage is blocked');
assert.equal(visit({ saved: 'invalid' }).theme(), 'dark');
console.log('PASS: dark default, early saved preference, toggle, persistence, cross-tab changes, invalid and unavailable storage.');
