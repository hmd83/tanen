/* Menu and search. The pages also work without this file. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('docnav');
  function setMenu(open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('open', open);
  }
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) window.scrollTo(0, 0);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); }
  });

  /* Bring the current page into view inside the side menu. */
  var here = nav.querySelector('[aria-current]');
  if (here && nav.scrollHeight > nav.clientHeight) nav.scrollTop = here.offsetTop - nav.clientHeight / 2;

  /* Search: every word must occur. Hits in headings count more. */
  var input = document.getElementById('q');
  var list = document.getElementById('results');
  var status = document.getElementById('qstatus');
  var index = window.TB_INDEX || [];
  var lang = document.documentElement.lang;
  var T = {
    en: { one: '1 result', many: ' results', best: ', the best 8 are shown', none: 'Nothing found. Try a shorter word.' },
    de: { one: '1 Treffer', many: ' Treffer', best: ', die besten 8 werden gezeigt', none: 'Nichts gefunden. Versuchen Sie ein kürzeres Wort.' },
    ar: { one: 'نتيجة واحدة', best: '، تظهر أفضل 8 نتائج', none: 'لم يُعثر على شيء. جرّب كلمة أقصر.' }
  }[lang];
  function count(n) {
    if (n === 1) return T.one;
    if (lang !== 'ar') return n + T.many;
    return n === 2 ? 'نتيجتان' : n + (n % 100 >= 3 && n % 100 <= 10 ? ' نتائج' : ' نتيجة');
  }
  /* Same spelling for accents, sharp s, Arabic vowel signs and the forms of alef, yeh and teh marbuta. */
  function fold(s) {
    return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670\u200e\u200f\u2066-\u2069\u00ad]/g, '')
      .replace(/ß/g, 'ss').replace(/\u0671/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; });
  }
  /* German text is also stored with ae, oe, ue, so both ways of typing are found. */
  function store(s) {
    var u = s.toLowerCase().normalize('NFC');
    return fold(s) + (lang === 'de' && /[äöü]/.test(u) ? ' ' + fold(u.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')) : '');
  }
  index.forEach(function (r) { r.a = store(r.p + ' ' + r.h); r.b = store(r.t); });
  /* An Arabic word is also found without its article. */
  function bare(w) { return lang === 'ar' && /^ال.{3}/.test(w) ? w.slice(2) : w; }
  function run() {
    var words = fold(input.value).split(/\s+/).filter(Boolean).map(bare);
    list.textContent = '';
    status.textContent = '';
    if (!words.length || fold(input.value).trim().length < 2) return;
    var hits = [];
    index.forEach(function (r) {
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var inHead = r.a.indexOf(words[i]) >= 0, inText = r.b.indexOf(words[i]) >= 0;
        if (!inHead && !inText) return;
        score += (inHead ? 5 : 0) + (inText ? 1 : 0);
      }
      hits.push([score, r]);
    });
    hits.sort(function (x, y) { return y[0] - x[0]; });
    status.textContent = hits.length ? count(hits.length) + (hits.length > 8 ? T.best : '') : T.none;
    hits.slice(0, 8).forEach(function (h) {
      var r = h[1], li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b');
      a.href = r.u;
      b.textContent = r.h;
      a.appendChild(b);
      a.appendChild(document.createTextNode(r.p));
      li.appendChild(a);
      list.appendChild(li);
    });
  }
  input.addEventListener('input', run);
  list.addEventListener('click', function (e) { if (e.target.closest('a') && window.innerWidth < 1000) setMenu(false); });
})();
