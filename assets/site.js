(function () {
  // 언어 전환 (한국어 / English). 처음엔 기기 언어, 고르면 기억
  var btns = document.querySelectorAll('.lang button');
  function setLang(l) {
    document.documentElement.lang = l;
    for (var i = 0; i < btns.length; i++) btns[i].className = btns[i].getAttribute('data-set') === l ? 'on' : '';
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  for (var i = 0; i < btns.length; i++) btns[i].onclick = function () { setLang(this.getAttribute('data-set')); };
  setLang(document.documentElement.lang === 'en' ? 'en' : 'ko');

  // 소식 걸러 보기
  var list = document.getElementById('newsList');
  if (!list) return;
  var chips = document.querySelectorAll('.chip');
  var empty = document.querySelector('.empty');
  for (var j = 0; j < chips.length; j++) chips[j].onclick = function () {
    var f = this.getAttribute('data-f'), shown = 0;
    for (var k = 0; k < chips.length; k++) chips[k].className = 'chip' + (chips[k] === this ? ' on' : '');
    var items = list.querySelectorAll('.news-item');
    for (var n = 0; n < items.length; n++) {
      var it = items[n], ok = f === 'all' ||
        (f.indexOf('type:') === 0 && it.getAttribute('data-type') === f.slice(5)) ||
        (f.indexOf('game:') === 0 && it.getAttribute('data-game') === f.slice(5));
      it.style.display = ok ? '' : 'none';
      if (ok) shown++;
    }
    if (empty) empty.hidden = shown > 0;
  };
})();
