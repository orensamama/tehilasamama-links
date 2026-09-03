(function () {
  'use strict';

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function initPlayer(card) {
    var audio = card.querySelector('audio');
    var toggle = card.querySelector('.player-toggle');
    var fill = card.querySelector('.player-progress-fill');
    var status = card.querySelector('.player-status');
    var titleEl = card.querySelector('.link-title');
    var title = titleEl ? titleEl.textContent.trim() : 'השיר';
    var defaultText = status ? status.textContent : '';

    if (!audio || !toggle) return;

    toggle.addEventListener('click', function () {
      if (audio.paused) {
        audio.play().catch(function () {
          if (status) status.textContent = 'לא ניתן להפעיל את הנגן כרגע';
        });
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', function () {
      toggle.classList.add('is-playing');
      toggle.setAttribute('aria-pressed', 'true');
      toggle.setAttribute('aria-label', 'השהיית ' + title);
    });

    audio.addEventListener('pause', function () {
      toggle.classList.remove('is-playing');
      toggle.setAttribute('aria-pressed', 'false');
      toggle.setAttribute('aria-label', 'הפעלת ' + title);
    });

    audio.addEventListener('timeupdate', function () {
      if (!audio.duration) return;
      var pct = (audio.currentTime / audio.duration) * 100;
      if (fill) fill.style.width = pct + '%';
      if (status) status.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration);
    });

    audio.addEventListener('ended', function () {
      if (fill) fill.style.width = '0%';
      if (status) status.textContent = defaultText;
    });

    audio.addEventListener('error', function () {
      if (status) status.textContent = 'לא ניתן לטעון את הקובץ כרגע';
    });
  }

  function init() {
    var cards = document.querySelectorAll('.player-card');
    cards.forEach(initPlayer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
