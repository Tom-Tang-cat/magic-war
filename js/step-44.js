
(function () {
  var title = document.getElementById('titleScreen');
  var trigger = document.getElementById('titleUpdateButton');
  var panel = document.getElementById('updateNotice');
  var close = document.getElementById('updateNoticeClose');
  var skip = document.getElementById('updateNoticeSkipToday');
  var rotate = document.getElementById('rotateTip');
  var data = window.XXJZ_UPDATE_NOTICE;
  var content = panel.querySelector('.un-content');
  var version = document.getElementById('titleVersion').textContent.trim();
  var pager = document.getElementById('updateNoticePager');
  var newer = document.getElementById('updateNoticeNewer');
  var older = document.getElementById('updateNoticeOlder');
  var pageLabel = document.getElementById('updateNoticePage');
  var versionLabel = document.getElementById('updateNoticeVersion');
  var pages = [], pageIndex = 0;
  function makePage(page) {
    if (!page || !Array.isArray(page.sections)) return;
    var nodes = [];
    page.sections.forEach(function (section) {
    if (!section || typeof section.title !== 'string' || !Array.isArray(section.items)) return;
    var list = document.createElement('ul');
    section.items.forEach(function (item) {
      if (!Array.isArray(item) || (!item[0] && !item[1])) return;
      var row = document.createElement('li');
      if (item[0]) {
        var label = document.createElement('strong');
        label.textContent = item[0];
        row.appendChild(label);
      }
      if (item[1]) row.appendChild(document.createTextNode(item[1]));
      list.appendChild(row);
    });
    if (!list.firstChild) return;
    var heading = document.createElement('h3');
    heading.textContent = section.title;
    nodes.push(heading, list);
    });
    if (nodes.length) pages.push({ version: page.version || version, revision: page.revision, nodes: nodes });
  }
  if (data) (Array.isArray(data.pages) ? data.pages : [data]).forEach(makePage);
  if (!pages.length) { trigger.style.display = 'none'; return; }
  var revision = pages[0].revision;
  var skipKey = 'xxjz.updateNotice.skipDay.' + version + (revision ? '.' + revision : '');
  window.addEventListener('xxjz-release24',function(){
    version=document.getElementById('titleVersion').textContent.trim();
    pages[0].version=data.pages[0].version=version;
    skipKey='xxjz.updateNotice.skipDay.'+version+(revision?'.'+revision:'');
    if(pageIndex===0)versionLabel.textContent=version;
    skip.checked=skippedToday();
  });
  var pending = false;
  var manual = false;
  pager.hidden = pages.length < 2;
  function showPage(index) {
    if (index < 0 || index >= pages.length) return;
    pageIndex = index;
    var page = pages[index];
    content.textContent = '';
    page.nodes.forEach(function (node) { content.appendChild(node); });
    content.scrollTop = 0;
    versionLabel.textContent = page.version;
    pageLabel.textContent = (index + 1) + ' / ' + pages.length;
    newer.disabled = index === 0;
    older.disabled = index === pages.length - 1;
  }
  showPage(0);
  newer.addEventListener('click', function () { showPage(pageIndex - 1); if (newer.disabled) older.focus(); });
  older.addEventListener('click', function () { showPage(pageIndex + 1); if (older.disabled) newer.focus(); });
  function today() {
    var now = new Date();
    return now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
  }
  function skippedToday() {
    try { return localStorage.getItem(skipKey) === today(); } catch (e) { return false; }
  }

  function open(byButton) {
    if (panel.hasAttribute('open')) return;
    manual = byButton;
    showPage(0);
    skip.checked = skippedToday();
    try { panel.showModal(); } catch (e) {
      panel.classList.add('open-fallback');
      panel.setAttribute('open', '');
      title.style.pointerEvents = 'none';
      title.setAttribute('aria-hidden', 'true');
    }
    content.scrollTop = 0;
    close.focus();
  }
  function tryShow() {
    if(window.Dec24 && Dec24.playing())return;
    if (window.XXJZBooting || !pending || skippedToday() || !title.getClientRects().length || rotate.getClientRects().length) return;
    open(false);
  }
  function dismiss() {
    pending = false;
    try {
      if (skip.checked) localStorage.setItem(skipKey, today());
      else if (skippedToday()) localStorage.removeItem(skipKey);
    } catch (e) {}
    if (panel.classList.contains('open-fallback')) {
      panel.removeAttribute('open');
      panel.classList.remove('open-fallback');
      title.style.pointerEvents = '';
      title.removeAttribute('aria-hidden');
    } else panel.close();
    if (manual) trigger.focus();
  }
  trigger.addEventListener('click', function () { open(true); });
  close.addEventListener('click', dismiss);
  panel.addEventListener('cancel', function (e) { e.preventDefault(); dismiss(); });
  window.addEventListener('keydown', function (e) {
    if (!panel.hasAttribute('open')) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); dismiss(); }
  }, true);
  if (pending) {
    var observer = new MutationObserver(function () {
      tryShow();
      if (!pending || panel.hasAttribute('open')) observer.disconnect();
    });
    observer.observe(rotate, { attributes: true, attributeFilter: ['class'] });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    observer.observe(title, { attributes: true, attributeFilter: ['style'] });
    window.addEventListener('resize', tryShow);
    window.addEventListener('xxjz-boot-done', tryShow);
    window.addEventListener('dec24-done',tryShow);
    tryShow();
    if (panel.hasAttribute('open')) observer.disconnect();
  }
})();
