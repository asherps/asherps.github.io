// Side table of contents for long posts (LessWrong-style): lists the post's
// h2/h3 headings, highlights the current section, and fills a progress line
// as you read. Only shown on wide screens (see .toc in style.css).
(function () {
  var content = document.querySelector('.post .post-content');
  if (!content) return;
  var headings = Array.prototype.slice.call(content.querySelectorAll('h2, h3'));
  if (headings.length < 3) return;

  var nav = document.createElement('nav');
  nav.className = 'toc';
  nav.setAttribute('aria-label', 'Contents');

  var title = document.querySelector('.post h1');
  if (title) {
    var top = document.createElement('a');
    top.className = 'toc-title';
    top.href = '#';
    top.textContent = title.textContent;
    top.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    nav.appendChild(top);
  }

  var list = document.createElement('div');
  list.className = 'toc-list';
  var inner = document.createElement('div');
  inner.className = 'toc-inner';
  list.appendChild(inner);
  var track = document.createElement('div');
  track.className = 'toc-track';
  var fill = document.createElement('div');
  fill.className = 'toc-fill';
  inner.appendChild(track);
  inner.appendChild(fill);

  var links = headings.map(function (h, i) {
    if (!h.id) h.id = 'section-' + (i + 1);
    var a = document.createElement('a');
    a.href = '#' + h.id;
    // KaTeX repeats each symbol in hidden MathML; keep only the visible copy.
    var label = h.cloneNode(true);
    label.querySelectorAll('.katex-mathml').forEach(function (m) { m.remove(); });
    a.textContent = label.textContent.replace(/\s+/g, ' ').trim();
    a.className = 'toc-' + h.tagName.toLowerCase();
    a.addEventListener('click', function (e) {
      e.preventDefault();
      h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + h.id);
    });
    inner.appendChild(a);
    return a;
  });
  nav.appendChild(list);
  document.body.appendChild(nav);

  var active = -1;
  var ticking = false;
  // Sit level with the start of the post body (below the title), then stick
  // at the CSS top offset once scrolled past it.
  var minTop = parseFloat(getComputedStyle(nav).top) || 0;

  function place() {
    var t = Math.max(minTop, content.getBoundingClientRect().top);
    nav.style.top = t + 'px';
    nav.style.maxHeight = (window.innerHeight - t - 32) + 'px';
  }

  function update() {
    ticking = false;
    place();
    var line = window.innerHeight * 0.3;
    var idx = -1;
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= line) idx = i;
      else break;
    }

    // Progress within the current section, from its heading to the next one
    // (or the end of the post).
    var frac = 0;
    if (idx >= 0) {
      var start = headings[idx].getBoundingClientRect().top;
      var end = idx + 1 < headings.length
        ? headings[idx + 1].getBoundingClientRect().top
        : content.getBoundingClientRect().bottom;
      frac = Math.min(1, Math.max(0, (line - start) / Math.max(1, end - start)));
    }

    if (idx !== active) {
      if (active >= 0) links[active].classList.remove('active');
      if (idx >= 0) links[idx].classList.add('active');
      active = idx;
      if (idx >= 0) {
        var a = links[idx];
        if (a.offsetTop < list.scrollTop || a.offsetTop + a.offsetHeight > list.scrollTop + list.clientHeight) {
          list.scrollTo({ top: a.offsetTop - list.clientHeight / 3, behavior: 'smooth' });
        }
      }
    }

    var h = 0;
    if (idx >= 0) h = links[idx].offsetTop + links[idx].offsetHeight * frac;
    fill.style.height = h + 'px';
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  // Images and KaTeX change layout after load.
  window.addEventListener('load', update);
  update();
})();
