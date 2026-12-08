/* by elvy в Telegram: если сайт открыт как мини-приложение, делаем его похожим на родное приложение.
   На главной вместо длинной страницы три кнопки: Заказать, Обучение, Мои работы.
   Обычным посетителям сайта этот файл ничего не меняет и ничего не загружает. */
(function () {
  var KEY = 'elvy-tg';
  var inTg = /tgWebApp(Data|Platform)/.test(location.hash + location.search);
  try { if (inTg) sessionStorage.setItem(KEY, '1'); else inTg = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (!inTg) return;
  var root = document.documentElement;
  root.classList.add('in-tg');

  var path = location.pathname;
  var isHome = path === '/' || path === '/index.html' || path === '/en.html';
  var EN = path === '/en.html';
  var tg = null;

  /* ---------- тексты ---------- */
  var T = EN ? {
    hello: 'AI video, film books and courses',
    order: ['Order', 'A video or a bot made for you'],
    learn: ['Learn', 'Books, courses and director’s drills'],
    works: ['My works', 'Videos and the prompts behind them'],
    orderTitle: 'What would you like to order?',
    video: ['A video', 'Ad, film scene, cartoon, motion'],
    bot: ['A bot or app', 'Telegram bot or mini app'],
    learnTitle: 'Learning',
    books: ['Books', 'Best film and ads broken into techniques'],
    courses: ['Courses', 'Video, bots and websites with AI'],
    drills: ['Director’s drills', 'Free, points turn into discounts'],
    botKind: 'Bot or app'
  } : {
    hello: 'ИИ-видео, книги о кино и курсы',
    order: ['Заказать', 'Ролик или бот под вашу задачу'],
    learn: ['Обучение', 'Книги, курсы и тренажёры режиссёра'],
    works: ['Мои работы', 'Ролики и промты к ним'],
    orderTitle: 'Что хотите заказать?',
    video: ['Ролик', 'Реклама, кино-сцена, мультфильм, моушн'],
    bot: ['Бота или приложение', 'Telegram-бот или мини-приложение'],
    learnTitle: 'Обучение',
    books: ['Книги', 'Лучшее кино и реклама, разобранные на приёмы'],
    courses: ['Курсы', 'Видео, боты и сайты нейросетями'],
    drills: ['Тренажёры режиссёра', 'Бесплатно, баллы идут в скидку'],
    botKind: 'Бот или приложение'
  };

  /* ---------- стили режима приложения ---------- */
  if (isHome) {
    root.classList.add('tg-app');
    var css = document.createElement('style');
    css.textContent =
      '.tg-app .nav,.tg-app .hero,.tg-app section.block,.tg-app footer,.tg-app .palette{display:none!important}' +
      '.tg-app section.block.tg-show{display:block!important;margin-top:16px}' +
      '#tgapp{width:min(560px,92vw);margin:0 auto;padding:28px 0 40px;position:relative;z-index:2}' +
      '#tgapp[hidden]{display:none}' +
      '#tgapp .tg-logo{font-size:44px;font-weight:300;letter-spacing:-.05em;margin:8px 0 2px}' +
      '#tgapp .tg-sub{color:var(--ink-2);margin:0 0 22px;font-size:15.5px}' +
      '#tgapp h2{font-weight:300;font-size:30px;letter-spacing:-.03em;margin:6px 0 18px}' +
      '#tgapp .tg-card{display:flex;align-items:center;gap:16px;width:100%;text-align:left;font:inherit;color:var(--ink);' +
        'border:0;cursor:pointer;padding:22px 22px;margin:0 0 12px;border-radius:24px;background:var(--glass-strong);' +
        'box-shadow:inset 0 1px 0 var(--edge),inset 0 0 0 1px var(--edge-2);text-decoration:none;transition:transform .3s}' +
      '#tgapp .tg-card:active{transform:scale(.98)}' +
      '#tgapp .tg-num{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:18px;' +
        'background:linear-gradient(135deg,color-mix(in oklab,var(--c1) 92%,#000),color-mix(in oklab,var(--c2) 85%,#000))}' +
      '#tgapp .tg-card b{display:block;font-weight:500;font-size:21px;letter-spacing:-.02em}' +
      '#tgapp .tg-card small{display:block;color:var(--ink-2);font-size:14.5px;margin-top:3px}' +
      '#tgapp .tg-big{padding:30px 22px}';
    document.head.appendChild(css);
  }

  /* ---------- экраны ---------- */
  var stack = [];       // история экранов внутри приложения
  var app;

  function card(n, pair, act, big) {
    return '<button class="tg-card' + (big ? ' tg-big' : '') + '" type="button" data-tg="' + act + '">' +
      '<span class="tg-num">' + n + '</span><span><b>' + pair[0] + '</b><small>' + pair[1] + '</small></span></button>';
  }
  var SCREENS = {
    home: function () {
      return '<div class="tg-logo">by elvy</div><p class="tg-sub">' + T.hello + '</p>' +
        card('1', T.order, 'screen:order', 1) + card('2', T.learn, 'screen:learn', 1) + card('3', T.works, 'section:works', 1);
    },
    order: function () {
      return '<h2>' + T.orderTitle + '</h2>' + card('1', T.video, 'brief:video') + card('2', T.bot, 'brief:bot');
    },
    learn: function () {
      return '<h2>' + T.learnTitle + '</h2>' + card('1', T.books, 'section:books') + card('2', T.courses, 'section:courses') +
        card('3', T.drills, 'link:/trenazhery/' + (EN ? 'en.html' : ''));
    }
  };

  function hideSections() {
    var s = document.querySelectorAll('section.block.tg-show');
    for (var i = 0; i < s.length; i++) s[i].classList.remove('tg-show');
  }
  function render(view) {
    // view: 'home' | 'order' | 'learn' | 'section:id'
    hideSections();
    if (view.indexOf('section:') === 0) {
      var sec = document.getElementById(view.slice(8));
      app.hidden = true;
      if (sec) sec.classList.add('tg-show');
    } else {
      app.hidden = false;
      app.innerHTML = SCREENS[view]();
    }
    window.scrollTo(0, 0);
    try { sessionStorage.setItem('elvy-tg-stack', JSON.stringify(stack.concat([view]))); } catch (e) {}
    if (tg) { if (stack.length) tg.BackButton.show(); else tg.BackButton.hide(); }
  }
  var current = 'home';
  function go(view) { stack.push(current); current = view; render(view); }
  function back() {
    if (!stack.length) return;
    current = stack.pop(); render(current);
  }

  function pickKind(isBot) {
    var boxes = document.querySelectorAll('#f-kind input');
    for (var i = 0; i < boxes.length; i++) {
      var v = boxes[i].value;
      boxes[i].checked = isBot ? v === T.botKind : false;
    }
  }

  function act(a) {
    if (a.indexOf('screen:') === 0) return go(a.slice(7));
    if (a.indexOf('section:') === 0) return go(a);
    if (a.indexOf('link:') === 0) { location.href = a.slice(5); return; }
    if (a.indexOf('brief:') === 0) { go('section:brief'); setTimeout(function () { pickKind(a === 'brief:bot'); }, 0); }
  }

  function startApp() {
    app = document.createElement('div');
    app.id = 'tgapp';
    var main = document.querySelector('.nav') || document.body.firstChild;
    document.body.insertBefore(app, main);
    // вернуть экран, на котором человек был до перехода в книгу или курс
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('elvy-tg-stack') || 'null'); } catch (e) {}
    if (saved && saved.length) { current = saved.pop(); stack = saved; } 
    render(current);

    app.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tg]');
      if (b) act(b.getAttribute('data-tg'));
    });
    // кнопки «Обсудить проект» внутри разделов ведут на бриф
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-brief],a[href="#brief"]');
      if (a && current !== 'section:brief') go('section:brief');
    }, true);
  }

  /* ---------- Telegram ---------- */
  var s = document.createElement('script');
  s.src = 'https://telegram.org/js/telegram-web-app.js';
  s.onload = function () {
    tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    tg.ready();
    try { tg.expand(); } catch (e) {}
    try { tg.setHeaderColor('#F6E7EA'); tg.setBackgroundColor('#F6E7EA'); } catch (e) {}

    if (isHome) {
      tg.BackButton.onClick(back);
      if (stack.length) tg.BackButton.show();
    } else {
      tg.BackButton.show();
      tg.BackButton.onClick(function () {
        if (history.length > 1) history.back(); else location.href = '/';
      });
    }

    // внешние ссылки открываем так, чтобы мини-приложение не закрывалось
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var url = a.href;
      if (/^https?:\/\/(t\.me|telegram\.me)\//.test(url)) { e.preventDefault(); tg.openTelegramLink(url); }
      else if (/^https?:/.test(url) && a.host !== location.host) { e.preventDefault(); tg.openLink(url); }
    }, true);
  };
  document.head.appendChild(s);

  if (isHome) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startApp);
    else startApp();
  }
})();
