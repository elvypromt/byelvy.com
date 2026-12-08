/* by elvy в Telegram: если сайт открыт как мини-приложение, делаем его похожим на родное приложение.
   Обычным посетителям сайта этот файл ничего не меняет и ничего не загружает. */
(function () {
  var KEY = 'elvy-tg';
  var inTg = /tgWebApp(Data|Platform)/.test(location.hash + location.search);
  try { if (inTg) sessionStorage.setItem(KEY, '1'); else inTg = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (!inTg) return;
  document.documentElement.classList.add('in-tg');

  var s = document.createElement('script');
  s.src = 'https://telegram.org/js/telegram-web-app.js';
  s.onload = function () {
    var tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    tg.ready();
    try { tg.expand(); } catch (e) {}
    try { tg.setHeaderColor('#F6E7EA'); tg.setBackgroundColor('#F6E7EA'); } catch (e) {}

    // кнопка «назад» на всех страницах, кроме главной
    var home = location.pathname === '/' || location.pathname === '/index.html' || location.pathname === '/en.html';
    if (!home) {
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
})();
