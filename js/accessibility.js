(function () {
  'use strict';

  var STORAGE_KEY = 'tehila_a11y_prefs_v1';
  var FONT_STEPS = [100, 110, 120, 130, 140];
  var root = document.documentElement;

  var defaults = {
    fontStep: 0,
    contrast: false,
    grayscale: false,
    highlightLinks: false,
  };

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, defaults);
      var parsed = JSON.parse(raw);
      return Object.assign({}, defaults, parsed);
    } catch {
      return Object.assign({}, defaults);
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* localStorage unavailable — preferences won't persist */
    }
  }

  var prefs = loadPrefs();

  function applyPrefs() {
    root.style.fontSize = FONT_STEPS[prefs.fontStep] + '%';
    root.classList.toggle('a11y-contrast', prefs.contrast);
    root.classList.toggle('a11y-grayscale', prefs.grayscale);
    root.classList.toggle('a11y-highlight-links', prefs.highlightLinks);
  }

  function buildUI() {
    var toggle = document.createElement('button');
    toggle.className = 'a11y-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-haspopup', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'תפריט נגישות');
    toggle.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle cx="12" cy="4.2" r="1.6" fill="currentColor" stroke="none"/>' +
      '<path d="M4 8.2c2.6.9 5.2 1.3 8 1.3s5.4-.4 8-1.3M12 9.5v5.2M12 14.7l-3 6M12 14.7l3 6"/>' +
      '</svg>';

    var panel = document.createElement('div');
    panel.className = 'a11y-panel';
    panel.setAttribute('role', 'menu');
    panel.setAttribute('aria-label', 'אפשרויות נגישות');

    var panelId = 'a11y-panel-' + Math.random().toString(36).slice(2, 8);
    panel.id = panelId;
    toggle.setAttribute('aria-controls', panelId);

    var title = document.createElement('p');
    title.className = 'a11y-panel-title';
    title.textContent = 'הגדרות נגישות';
    panel.appendChild(title);

    function makeItem(label, iconPath, onClick, pressedKey) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'a11y-item';
      btn.setAttribute('role', 'menuitemcheckbox');
      if (pressedKey) {
        btn.setAttribute('aria-pressed', String(!!prefs[pressedKey]));
      }
      btn.innerHTML =
        '<span class="a11y-icon" aria-hidden="true">' + iconPath + '</span><span>' + label + '</span>';
      btn.addEventListener('click', function () {
        onClick(btn);
      });
      panel.appendChild(btn);
      return btn;
    }

    makeItem('הגדלת טקסט', 'א+', function () {
      prefs.fontStep = Math.min(prefs.fontStep + 1, FONT_STEPS.length - 1);
      savePrefs(prefs);
      applyPrefs();
    });

    makeItem('הקטנת טקסט', 'א−', function () {
      prefs.fontStep = Math.max(prefs.fontStep - 1, 0);
      savePrefs(prefs);
      applyPrefs();
    });

    var contrastBtn = makeItem('ניגודיות גבוהה', '◐', function (btn) {
      prefs.contrast = !prefs.contrast;
      btn.setAttribute('aria-pressed', String(prefs.contrast));
      savePrefs(prefs);
      applyPrefs();
    }, 'contrast');

    var grayscaleBtn = makeItem('גווני אפור', '◑', function (btn) {
      prefs.grayscale = !prefs.grayscale;
      btn.setAttribute('aria-pressed', String(prefs.grayscale));
      savePrefs(prefs);
      applyPrefs();
    }, 'grayscale');

    var highlightBtn = makeItem('הדגשת קישורים', '⎁', function (btn) {
      prefs.highlightLinks = !prefs.highlightLinks;
      btn.setAttribute('aria-pressed', String(prefs.highlightLinks));
      savePrefs(prefs);
      applyPrefs();
    }, 'highlightLinks');

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'a11y-item a11y-item-reset';
    resetBtn.textContent = 'איפוס הגדרות';
    resetBtn.addEventListener('click', function () {
      prefs = Object.assign({}, defaults);
      savePrefs(prefs);
      applyPrefs();
      contrastBtn.setAttribute('aria-pressed', 'false');
      grayscaleBtn.setAttribute('aria-pressed', 'false');
      highlightBtn.setAttribute('aria-pressed', 'false');
    });
    panel.appendChild(resetBtn);

    function closePanel() {
      panel.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    function openPanel() {
      panel.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    }

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      if (panel.classList.contains('is-open')) {
        closePanel();
      } else {
        openPanel();
      }
    });

    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && e.target !== toggle) {
        closePanel();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closePanel();
        toggle.focus();
      }
    });

    document.body.appendChild(toggle);
    document.body.appendChild(panel);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUI);
  } else {
    buildUI();
  }

  applyPrefs();
})();
