/* English Ukrainian Bible (Slovo) — app logic. Talks to the Android side through window.Android (see Bridge.java). */
(function () {
  'use strict';

  // ------------------------------------------------------------------ bridge
  const B = (name, ...args) => {
    if (!window.Android || typeof window.Android[name] !== 'function') throw new Error('Bridge missing: ' + name);
    const r = window.Android[name](...args);
    return r == null || r === '' ? null : JSON.parse(r);
  };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const content = $('#content');

  // ------------------------------------------------------------------- state
  const DEFAULTS = {
    bible: 'kjv', parallel: [], b: 43, c: 1, v: 1, commentary: '', dict: '', strongsDict: 'strongs',
    fs: 19, theme: 'light', strongs: true, redLetter: true, tab: 'read', planStart: '', searchHist: [],
    peek: '', peekOn: true, lang: 'en'
  };
  let S = Object.assign({}, DEFAULTS);
  try { Object.assign(S, B('getSetting', 'state') || {}); } catch (e) { /* first run */ }
  const save = () => { try { B('setSetting', 'state', JSON.stringify(S)); } catch (e) { } };

  // --------------------------------------------------------------------- i18n
  const T = {
    en: {
      tab_read: 'Read', tab_study: 'Study', tab_search: 'Search', tab_notes: 'Notes', tab_more: 'More',
      act_study: 'Study', act_compare: 'Compare', act_highlight: 'Highlight', act_note: 'Note', act_bookmark: 'Bookmark', act_copy: 'Copy',
      prev_ch: '‹ Previous', next_ch: 'Next ›', no_bible: 'No Bible installed yet.<br><br>Go to More → My modules to add one.',
      no_bible_short: 'No Bible', not_include: "{v} doesn't include {ref}.",
      bookmarked: 'Bookmarked', bm_removed: 'Bookmark removed', note_saved: 'Note saved', up_to_4: 'Up to 4 Bibles at once',
      try_ref: 'Try something like "John 3:16"', not_found_key: 'Not found: {k}', restored_n: 'Restored {n} items', restore_fail: 'Restore failed: {e}',
      added_n: 'Added {ok} of {n}', nothing_added: 'Nothing added', choose_files: 'Choose files…', choose_folder: 'Choose a folder…',
      highlight: 'Highlight', remove_hl: 'Remove highlight', write_note: 'Write your note…', save: 'Save', delete_note: 'Delete note', note_ref: 'Note — {ref}',
      compare_ref: 'Compare {ref}', not_in_bible: 'Not in this Bible', side_by_side: 'Show side by side', not_in_version: 'Not in this version',
      open_in_bible: 'Open in Bible', not_found_in: 'Not found in {v}', this_word: 'This word here', find_in_bible: 'Find {k} in the Bible',
      no_entry: 'No dictionary entry for {k}.<br>Add a Strong\'s dictionary under More → My modules.',
      go_placeholder: 'Go to… e.g. John 3:16', go: 'Go', ot: 'Old Testament', nt: 'New Testament', go_to: 'Go to',
      bibles: 'Bibles', pick_bible: 'Tap a Bible to read it. Tick others to show them side by side.', side_label: 'Side by side',
      peek_toggle: 'Tap a verse marker to see it in another language', peek_desc: 'Adds a small tag after each verse. Tap it to pop up that verse in the version below.',
      text_size: 'Text size', sample_verse: 'In the beginning was the Word.', theme: 'Theme', th_light: 'Light', th_sepia: 'Sepia', th_dark: 'Dark',
      show_strongs: "Show Strong's numbers", red_letter: 'Words of Jesus in red', text_display: 'Text & display', language: 'Language',
      v_prev: '‹ Verse', v_next: 'Verse ›', my_note_btn: '✎ My note', my_note: 'My note', commentary: 'Commentary', no_commentary: 'No commentaries yet. Add one under More → My modules.',
      dictionary: 'Dictionary', no_dict: 'No dictionaries installed.', lookup_ph: "Look up a word or Strong's number", on_ch: 'On {ref}', intro_to: 'Introduction to {book}',
      cm_nothing: '{v} has nothing on {ref}.', no_matches: 'No matches',
      search_ph: 'Words, a phrase, or H7225', search_btn: 'Search', all_versions: 'All versions', whole_bible: 'Whole Bible', this_book: 'This book ({book})',
      m_any: 'Any of these words', m_all: 'All of these words', m_phrase: 'Exact phrase',
      search_hint: "Don't remember the exact King James wording? Keep it on <b>Any of these words</b> and choose <b>All versions</b> — it matches related word forms and finds the verse across your other translations.",
      searching_all: 'Searching all versions…', searching: 'Searching…', recent: 'Recent',
      found_all: '{n} verse(s) found across all versions', found_in: '{n} verse(s) found in {v}', showing_first: ' — showing the first {m}',
      my_study: 'My study', l_notes: 'Notes', l_bookmarks: 'Bookmarks', l_highlights: 'Highlights',
      empty_notes: 'No notes yet. Tap a verse, then Note.', empty_bm: 'No bookmarks yet. Tap a verse, then Bookmark.', empty_hl: 'No highlights yet. Tap a verse, then Highlight.',
      back_up: 'Back up', back_up_desc: 'Save your notes, highlights and bookmarks to a file (Google Drive, email…), or bring them back from one.', back_up_now: 'Back up now', restore: 'Restore…',
      more: 'More', sub_book: 'Book', sub_pics: 'Pictures & maps', biy: 'Bible in a year', reading_plan: 'Reading plan',
      my_modules: 'My modules', mods_sub: '{n} installed · add e-Sword or MySword files', about: 'About',
      days_read: '{n} of 365 days read', started_on: 'Started {d}', today_is: ' · today is day {n}', pick_start: 'Pick a start day to see where you should be.',
      restart_today: 'Restart from today', start_today: 'Start today', jump_today: 'Jump to today', day_n: 'Day {n}',
      confirm_restart: 'Start the plan over from today? Ticked days stay ticked.',
      add_modules: 'Add modules', add_modules_desc: 'Pick e-Sword files (.bbl, .cmt, .dct, .top, .map and the newer x/i versions) or MySword .mybible files. You can also pick a whole folder, like a copy of your e-Sword folder.',
      add_files: 'Add files', add_folder: 'Add a folder', built_in: 'Built in', remove: 'Remove', confirm_remove: 'Remove {v} from this phone?',
      ty_bible: 'Bible', ty_commentary: 'Commentary', ty_dictionary: 'Dictionary', ty_book: 'Book', ty_images: 'Pictures', tap_zoom: 'Tap the picture to zoom',
      about_body: '<p>Your own Bible study app. It reads unlocked e-Sword modules (old and new formats) and MySword modules, and keeps your notes on this phone.</p>'
    },
    uk: {
      tab_read: 'Читати', tab_study: 'Вивчати', tab_search: 'Пошук', tab_notes: 'Нотатки', tab_more: 'Більше',
      act_study: 'Вивчати', act_compare: 'Порівняти', act_highlight: 'Виділити', act_note: 'Нотатка', act_bookmark: 'Закладка', act_copy: 'Копіювати',
      prev_ch: '‹ Назад', next_ch: 'Далі ›', no_bible: 'Ще немає встановленої Біблії.<br><br>Відкрийте Більше → Мої модулі, щоб додати.',
      no_bible_short: 'Немає Біблії', not_include: '{v} не містить {ref}.',
      bookmarked: 'Додано закладку', bm_removed: 'Закладку знято', note_saved: 'Нотатку збережено', up_to_4: 'До 4 перекладів одночасно',
      try_ref: 'Спробуйте, наприклад: «Івана 3:16»', not_found_key: 'Не знайдено: {k}', restored_n: 'Відновлено {n} елементів', restore_fail: 'Помилка відновлення: {e}',
      added_n: 'Додано {ok} з {n}', nothing_added: 'Нічого не додано', choose_files: 'Виберіть файли…', choose_folder: 'Виберіть теку…',
      highlight: 'Виділення', remove_hl: 'Прибрати виділення', write_note: 'Напишіть нотатку…', save: 'Зберегти', delete_note: 'Видалити нотатку', note_ref: 'Нотатка — {ref}',
      compare_ref: 'Порівняти {ref}', not_in_bible: 'Немає в цьому перекладі', side_by_side: 'Показати поруч', not_in_version: 'Немає в цьому перекладі',
      open_in_bible: 'Відкрити в Біблії', not_found_in: 'Не знайдено в {v}', this_word: 'Це слово тут', find_in_bible: 'Знайти {k} у Біблії',
      no_entry: 'Немає словникової статті для {k}.<br>Додайте словник Стронга в Більше → Мої модулі.',
      go_placeholder: 'Перейти… напр. Івана 3:16', go: 'Перейти', ot: 'Старий Заповіт', nt: 'Новий Заповіт', go_to: 'Перейти до',
      bibles: 'Переклади', pick_bible: 'Торкніться перекладу, щоб читати. Позначте інші, щоб показати поруч.', side_label: 'Поруч',
      peek_toggle: 'Торкніться позначки вірша, щоб побачити його іншою мовою', peek_desc: 'Додає маленьку позначку після кожного вірша. Торкніться її, щоб показати вірш у перекладі нижче.',
      text_size: 'Розмір тексту', sample_verse: 'Споконвіку було Слово.', theme: 'Тема', th_light: 'Світла', th_sepia: 'Сепія', th_dark: 'Темна',
      show_strongs: 'Показувати номери Стронга', red_letter: 'Слова Ісуса червоним', text_display: 'Текст і вигляд', language: 'Мова',
      v_prev: '‹ Вірш', v_next: 'Вірш ›', my_note_btn: '✎ Моя нотатка', my_note: 'Моя нотатка', commentary: 'Коментар', no_commentary: 'Ще немає коментарів. Додайте в Більше → Мої модулі.',
      dictionary: 'Словник', no_dict: 'Словники не встановлено.', lookup_ph: 'Знайти слово або номер Стронга', on_ch: 'На {ref}', intro_to: 'Вступ до {book}',
      cm_nothing: '{v} не містить нічого про {ref}.', no_matches: 'Немає збігів',
      search_ph: 'Слова, фраза або H7225', search_btn: 'Шукати', all_versions: 'Усі переклади', whole_bible: 'Уся Біблія', this_book: 'Ця книга ({book})',
      m_any: 'Будь-яке зі слів', m_all: 'Усі ці слова', m_phrase: 'Точна фраза',
      search_hint: 'Не пам’ятаєте точних слів перекладу? Залиште <b>Будь-яке зі слів</b> і виберіть <b>Усі переклади</b> — пошук враховує споріднені форми слів і знаходить вірш у ваших інших перекладах.',
      searching_all: 'Пошук в усіх перекладах…', searching: 'Пошук…', recent: 'Нещодавні',
      found_all: 'Знайдено віршів в усіх перекладах: {n}', found_in: 'Знайдено віршів у {v}: {n}', showing_first: ' — показано перші {m}',
      my_study: 'Моє вивчення', l_notes: 'Нотатки', l_bookmarks: 'Закладки', l_highlights: 'Виділення',
      empty_notes: 'Ще немає нотаток. Торкніться вірша, потім «Нотатка».', empty_bm: 'Ще немає закладок. Торкніться вірша, потім «Закладка».', empty_hl: 'Ще немає виділень. Торкніться вірша, потім «Виділити».',
      back_up: 'Резервна копія', back_up_desc: 'Збережіть нотатки, виділення та закладки у файл (Google Диск, пошта…) або відновіть їх із файлу.', back_up_now: 'Зберегти копію', restore: 'Відновити…',
      more: 'Більше', sub_book: 'Книга', sub_pics: 'Малюнки та карти', biy: 'Біблія за рік', reading_plan: 'План читання',
      my_modules: 'Мої модулі', mods_sub: 'встановлено: {n} · додайте файли e-Sword або MySword', about: 'Про застосунок',
      days_read: 'Прочитано днів: {n} із 365', started_on: 'Початок {d}', today_is: ' · сьогодні день {n}', pick_start: 'Виберіть день початку, щоб бачити, де ви маєте бути.',
      restart_today: 'Почати знову від сьогодні', start_today: 'Почати сьогодні', jump_today: 'До сьогодні', day_n: 'День {n}',
      confirm_restart: 'Почати план знову від сьогодні? Позначені дні залишаться позначеними.',
      add_modules: 'Додати модулі', add_modules_desc: 'Виберіть файли e-Sword (.bbl, .cmt, .dct, .top, .map і новіші x/i) або файли MySword .mybible. Можна вибрати й цілу теку, наприклад копію вашої теки e-Sword.',
      add_files: 'Додати файли', add_folder: 'Додати теку', built_in: 'Вбудований', remove: 'Прибрати', confirm_remove: 'Прибрати {v} з цього телефона?',
      ty_bible: 'Біблія', ty_commentary: 'Коментар', ty_dictionary: 'Словник', ty_book: 'Книга', ty_images: 'Малюнки', tap_zoom: 'Торкніться малюнка, щоб збільшити',
      about_body: '<p>Ваш власний застосунок для вивчення Біблії. Він читає незаблоковані модулі e-Sword (старого й нового формату) та модулі MySword і зберігає ваші нотатки на цьому телефоні.</p>'
    }
  };
  function t(k, p) {
    let s = (T[S.lang] && T[S.lang][k]);
    if (s == null) s = T.en[k];
    if (s == null) s = k;
    if (p) for (const key in p) s = s.split('{' + key + '}').join(p[key]);
    return s;
  }
  // Pluralize English "verse(s)" vs Ukrainian; keep simple and language-aware.
  function nVerses(n) {
    if (S.lang === 'uk') return t('found_in');
    return n === 1 ? 'verse' : 'verses';
  }
  function applyLang() {
    document.documentElement.lang = S.lang;
    Books.setLang(S.lang);
    $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
    const bl = $('#btnLang'); if (bl) bl.textContent = S.lang === 'en' ? '🌐 EN' : '🌐 УКР';
  }
  function setLang(l) {
    S.lang = l === 'uk' ? 'uk' : 'en'; save();
    applyLang();
    renderCurrent();
  }

  let MODS = [];
  const loadModules = () => {
    MODS = B('modules') || [];
    const bibles = byType('bible');
    if (!bibles.find(m => m.id === S.bible) && bibles.length) S.bible = bibles[0].id;
    S.parallel = S.parallel.filter(id => bibles.find(m => m.id === id) && id !== S.bible);
    const cm = byType('commentary');
    if (!cm.find(m => m.id === S.commentary)) S.commentary = cm.length ? cm[0].id : '';
    const dicts = byType('dictionary');
    if (!dicts.find(m => m.id === S.strongsDict)) { const sd = dicts.find(m => m.strongs); S.strongsDict = sd ? sd.id : ''; }
    if (!dicts.find(m => m.id === S.dict)) S.dict = dicts.length ? dicts[0].id : '';
    // tap-to-peek: default to the Ohienko Ukrainian Bible if present
    if (!S.peek || !bibles.find(m => m.id === S.peek)) S.peek = bibles.find(m => m.id === 'ohienko') ? 'ohienko' : '';
  };
  const byType = t => MODS.filter(m => m.type === t);
  const mod = id => MODS.find(m => m.id === id);
  const abbr = id => (mod(id) || {}).abbr || id;

  // ------------------------------------------------------------------- utils
  let toastTimer;
  function toast(msg, ms = 2200) {
    const t = $('#toast');
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), ms);
  }
  const plainOf = html => { const d = document.createElement('div'); d.innerHTML = html; $$('sup.s', d).forEach(s => s.remove()); $$('br', d).forEach(b => b.replaceWith(' ')); return d.textContent.replace(/\s+/g, ' ').trim(); };

  /** Turns Scripture references and Strong's numbers inside module text into links. */
  function linkify(root, opts = {}) {
    const strongRe = /\b([HG])0*(\d{1,5})\b/g;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest('a,sup.s,script,style,.lemma') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const text = node.nodeValue;
      if (text.length < 3) return;
      const hits = Books.findRefs(text).map(r => Object.assign(r, { kind: 'ref' }));
      if (opts.strongs !== false) {
        let m; strongRe.lastIndex = 0;
        while ((m = strongRe.exec(text))) hits.push({ kind: 'strong', start: m.index, end: m.index + m[0].length, key: m[1] + (+m[2]) });
      }
      if (!hits.length) return;
      hits.sort((a, b) => a.start - b.start);
      const frag = document.createDocumentFragment();
      let pos = 0;
      hits.forEach(h => {
        if (h.start < pos) return;
        frag.appendChild(document.createTextNode(text.slice(pos, h.start)));
        const a = document.createElement('a');
        if (h.kind === 'ref') { a.className = 'ref'; a.dataset.ref = [h.b, h.c, h.v, h.c2, h.v2].join('.'); }
        else { a.className = 'sref'; a.dataset.s = h.key; }
        a.textContent = text.slice(h.start, h.end);
        frag.appendChild(a);
        pos = h.end;
      });
      frag.appendChild(document.createTextNode(text.slice(pos)));
      node.parentNode.replaceChild(frag, node);
    });
    return root;
  }
  const modHtml = (html, opts) => { const d = document.createElement('div'); d.className = 'mod'; d.innerHTML = html || ''; return linkify(d, opts); };

  // ------------------------------------------------------------------ sheets
  const sheets = [];
  function openSheet(title, body, opts = {}) {
    const el = document.createElement('div');
    el.className = 'sheet' + (opts.full ? ' full' : '');
    el.innerHTML = `<div class="sheet-head">${sheets.length ? '<button class="back" aria-label="Back">‹</button>' : ''}<h2></h2>${opts.action ? `<button class="act">${esc(opts.action)}</button>` : ''}<button class="close" aria-label="Close">✕</button></div><div class="sheet-body"></div>`;
    $('h2', el).textContent = title;
    const bodyEl = $('.sheet-body', el);
    if (typeof body === 'string') bodyEl.innerHTML = body; else if (body) bodyEl.appendChild(body);
    $('.close', el).onclick = closeAllSheets;
    const back = $('.back', el); if (back) back.onclick = closeSheet;
    if (opts.action) $('.act', el).onclick = () => opts.onAction(el);
    if (sheets.length) sheets[sheets.length - 1].classList.add('hidden');
    $('#sheets').appendChild(el);
    $('#scrim').classList.remove('hidden');
    sheets.push(el);
    return el;
  }
  function closeSheet() {
    const el = sheets.pop(); if (el) el.remove();
    if (sheets.length) sheets[sheets.length - 1].classList.remove('hidden');
    else $('#scrim').classList.add('hidden');
  }
  function closeAllSheets() { while (sheets.length) closeSheet(); }
  $('#scrim').onclick = closeAllSheets;

  // ---------------------------------------------------------------- settings
  function applyLook() {
    document.body.className = 'theme-' + S.theme + (S.strongs ? '' : ' no-strongs') + (S.redLetter ? ' red-letter' : '');
    document.documentElement.style.setProperty('--fs', S.fs + 'px');
  }

  // --------------------------------------------------------------------- tabs
  function setTab(t) {
    S.tab = t; save();
    $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    clearSelection();
    $('#top').classList.remove('hidden');
    $('#top').classList.toggle('nav-min', !(t === 'read' || t === 'study'));
    content.scrollTop = 0;
    ({ read: renderRead, study: renderStudy, search: renderSearch, notes: renderNotes, more: renderMore })[t]();
  }
  $$('#tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
  $('#btnLang').onclick = () => setLang(S.lang === 'en' ? 'uk' : 'en');

  // --------------------------------------------------------------------- read
  let sel = new Set();
  function updateTop() {
    $('#refLabel').textContent = Books.name(S.b) + ' ' + S.c + (S.tab === 'study' ? ':' + S.v : '');
    $('#btnVersion').textContent = [S.bible, ...S.parallel].map(abbr).join(' + ') || t('no_bible_short');
  }

  function renderRead(scrollToVerse) {
    updateTop();
    const ids = [S.bible, ...S.parallel].filter(mod);
    if (!ids.length) { content.innerHTML = '<div class="empty">' + t('no_bible') + '</div>'; return; }
    const chapters = ids.map(id => B('chapter', id, S.b, S.c) || []);
    const user = B('userChapter', S.b, S.c) || { notes: {}, hl: {}, bm: [] };
    const maxV = Math.max(0, ...chapters.map(ch => ch.length ? ch[ch.length - 1][0] : 0));
    const maps = chapters.map(ch => new Map(ch.map(r => [r[0], r[1]])));
    const multi = ids.length > 1;
    const peekOn = S.peekOn && S.peek && mod(S.peek) && S.peek !== S.bible;
    const peekLabel = peekOn ? abbr(S.peek) : '';
    let h = `<div class="scripture"><div class="ch-head">${esc(Books.name(S.b))} ${S.c}</div>`;
    if (multi) h += `<div class="par-head" style="--cols:${ids.length}"><span></span>${ids.map(id => `<span>${esc(abbr(id))}</span>`).join('')}</div>`;
    if (!maxV) h += `<div class="empty">${esc(t('not_include', { v: abbr(S.bible), ref: Books.name(S.b) + ' ' + S.c }))}</div>`;
    for (let v = 0; v <= maxV; v++) {
      if (!maps.some(m => m.has(v))) continue;
      const hl = user.hl[v] ? ' hl-' + user.hl[v] : '';
      const marks = (user.notes[v] ? '✎' : '') + (user.bm.includes(v) ? '★' : '');
      const vn = v ? `<span class="vn">${v}</span>` : '';
      const peek = (!multi && v && peekOn) ? `<a class="peek" data-v="${v}">${esc(peekLabel)}</a>` : '';
      if (!multi) {
        const rtl = mod(ids[0]).rtl ? ' rtl' : '';
        h += `<div class="vs${hl}${rtl}" data-v="${v}">${vn}<span class="vt">${maps[0].get(v) || ''}</span>${peek}${marks ? `<span class="marks">${marks}</span>` : ''}</div>`;
      } else {
        h += `<div class="vs par${hl}" data-v="${v}" style="--cols:${ids.length}">${vn || '<span></span>'}${ids.map((id, i) =>
          `<div class="pv${mod(id).rtl ? ' rtl' : ''}"><span class="lab">${esc(abbr(id))}</span><span class="vt">${maps[i].get(v) || '<span class="muted">—</span>'}</span></div>`).join('')}${marks ? `<span class="marks">${marks}</span>` : ''}</div>`;
      }
    }
    h += `</div><div class="ch-nav"><button id="prevCh">${t('prev_ch')}</button><button id="nextCh">${t('next_ch')}</button></div>`;
    content.innerHTML = h;
    $('#prevCh').onclick = () => step(-1);
    $('#nextCh').onclick = () => step(1);
    if (scrollToVerse) {
      const el = $(`.vs[data-v="${scrollToVerse}"]`, content);
      if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); }
    } else content.scrollTop = 0;
  }

  function step(d) {
    let b = S.b, c = S.c + d;
    if (c < 1) { b--; if (b < 1) b = 66; c = Books.chapters(b); }
    else if (c > Books.chapters(b)) { b++; if (b > 66) b = 1; c = 1; }
    S.b = b; S.c = c; S.v = 1; save();
    clearSelection(); renderRead();
  }

  function goTo(b, c, v) {
    S.b = b; S.c = c || 1; S.v = v || 1; save();
    closeAllSheets();
    if (S.tab !== 'read') { S.tab = 'read'; $$('#tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === 'read')); $('#top').classList.remove('hidden', 'nav-min'); }
    clearSelection();
    renderRead(v || 0);
  }

  // swipe for chapters
  let touch = null;
  content.addEventListener('touchstart', e => { if (S.tab === 'read' && e.touches.length === 1) touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() }; }, { passive: true });
  content.addEventListener('touchend', e => {
    if (!touch || S.tab !== 'read') return;
    const t = e.changedTouches[0], dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    if (Math.abs(dx) > 90 && Math.abs(dy) < 60 && Date.now() - touch.t < 600 && !window.getSelection().toString()) step(dx < 0 ? 1 : -1);
    touch = null;
  }, { passive: true });

  // verse selection
  function clearSelection() { sel.clear(); $$('.vs.sel').forEach(e => e.classList.remove('sel')); $('#selbar').classList.add('hidden'); }
  function toggleVerse(v) {
    if (sel.has(v)) sel.delete(v); else sel.add(v);
    $$('.vs', content).forEach(e => e.classList.toggle('sel', sel.has(+e.dataset.v)));
    if (!sel.size) { $('#selbar').classList.add('hidden'); return; }
    const vs = [...sel].sort((a, b) => a - b);
    $('#selLabel').textContent = Books.name(S.b) + ' ' + S.c + ':' + vs.join(', ');
    $('#selbar').classList.remove('hidden');
    S.v = vs[0]; save();
  }
  const selected = () => [...sel].sort((a, b) => a - b);

  $('#selbar').addEventListener('click', e => {
    const act = e.target.closest('button') && e.target.closest('button').dataset.act;
    if (!act) return;
    const vs = selected();
    if (!vs.length) return;
    if (act === 'clear') return clearSelection();
    if (act === 'study') { S.v = vs[0]; save(); return setTab('study'); }
    if (act === 'compare') return showCompare(S.b, S.c, vs[0]);
    if (act === 'highlight') return pickHighlight(vs);
    if (act === 'note') return editNote(S.b, S.c, vs[0]);
    if (act === 'bookmark') {
      let on = false;
      vs.forEach(v => { on = B('toggleBookmark', S.b, S.c, v); });
      toast(on ? t('bookmarked') : t('bm_removed')); clearSelection(); return renderRead(vs[0]);
    }
    if (act === 'copy') {
      const text = vs.map(v => { const h = B('verseText', S.bible, S.b, S.c, v); return (vs.length > 1 ? v + ' ' : '') + plainOf(h || ''); }).join(' ');
      const ref = Books.name(S.b) + ' ' + S.c + ':' + (vs.length > 1 ? vs[0] + '-' + vs[vs.length - 1] : vs[0]);
      B('share', `"${text}" — ${ref} (${abbr(S.bible)})`);
      clearSelection();
    }
  });

  function pickHighlight(vs) {
    const colors = ['yellow', 'green', 'blue', 'pink', 'orange'];
    const body = document.createElement('div');
    body.innerHTML = `<div class="colors">${colors.map(c => `<button data-c="${c}" style="background:var(--hl-${c})" aria-label="${c}"></button>`).join('')}</div><div class="btn-row"><button class="btn" data-c="">${t('remove_hl')}</button></div>`;
    body.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      vs.forEach(v => B('setHighlight', S.b, S.c, v, b.dataset.c));
      closeAllSheets(); clearSelection(); renderRead(vs[0]);
    };
    openSheet(t('highlight'), body);
  }

  function editNote(b, c, v, after) {
    const user = B('userChapter', b, c) || { notes: {} };
    const body = document.createElement('div');
    body.innerHTML = `<div class="scripture small" style="margin-bottom:10px">${B('verseText', S.bible, b, c, v) || ''}</div><textarea placeholder="${esc(t('write_note'))}"></textarea><div class="btn-row"><button class="btn primary save">${t('save')}</button><button class="btn danger del">${t('delete_note')}</button></div>`;
    const ta = $('textarea', body); ta.value = user.notes[v] || '';
    $('.save', body).onclick = () => { B('setNote', b, c, v, ta.value.trim()); closeAllSheets(); toast(t('note_saved')); clearSelection(); (after || (() => renderRead(v)))(); };
    $('.del', body).onclick = () => { B('setNote', b, c, v, ''); closeAllSheets(); clearSelection(); (after || (() => renderRead(v)))(); };
    openSheet(t('note_ref', { ref: Books.refText(b, c, v) }), body);
    setTimeout(() => ta.focus(), 200);
  }

  function showCompare(b, c, v) {
    const bibles = byType('bible');
    const body = document.createElement('div');
    body.innerHTML = bibles.map(m => {
      const h = B('verseText', m.id, b, c, v);
      return `<div class="card"><h3>${esc(m.abbr)} <span class="small">· ${esc(m.title)}</span></h3><div class="scripture${m.rtl ? ' rtl' : ''}">${h || `<span class="muted">${t('not_in_bible')}</span>`}</div></div>`;
    }).join('');
    openSheet(t('compare_ref', { ref: Books.refText(b, c, v) }), body);
  }

  /** Tap-to-peek: show one verse in the chosen peek version (e.g. Ukrainian Ohienko). */
  function showPeek(v) {
    const m = mod(S.peek);
    if (!m) return;
    const h = B('verseText', S.peek, S.b, S.c, v);
    const en = B('verseText', S.bible, S.b, S.c, v);
    const body = document.createElement('div');
    body.innerHTML = `<div class="card"><h3>${esc(abbr(S.bible))}</h3><div class="scripture">${en || ''}</div></div>`
      + `<div class="card"><h3>${esc(m.abbr)} · ${esc(m.title)}</h3><div class="scripture${m.rtl ? ' rtl' : ''}">${h || `<span class="muted">${t('not_in_version')}</span>`}</div></div>`
      + `<div class="btn-row"><button class="btn primary side">${t('side_by_side')}</button></div>`;
    $('.side', body).onclick = () => {
      if (!S.parallel.includes(S.peek)) S.parallel = [...S.parallel, S.peek].slice(0, 3);
      save(); closeAllSheets(); renderRead(v);
    };
    openSheet(Books.refText(S.b, S.c, v) + ' · ' + m.abbr, body);
  }

  // ------------------------------------------------- reference + Strong's popups
  function showRef(ref) {
    const [b, c, v, c2, v2] = ref.split('.').map(Number);
    const body = document.createElement('div');
    let h = '';
    for (let ch = c; ch <= (c2 || c); ch++) {
      const rows = B('chapter', S.bible, b, ch) || [];
      rows.forEach(([vn, html]) => {
        const inRange = (ch > c || vn >= v) && (ch < (c2 || c) || vn <= (v2 || v));
        if (inRange) h += `<div class="vs"><span class="vn">${vn}</span>${html}</div>`;
      });
    }
    body.innerHTML = `<div class="scripture">${h || `<span class="muted">${esc(t('not_found_in', { v: abbr(S.bible) }))}</span>`}</div><div class="btn-row"><button class="btn primary go">${t('open_in_bible')}</button></div>`;
    $('.go', body).onclick = () => goTo(b, c, v);
    openSheet(Books.refText(b, c, v, v2, c2) + ' (' + abbr(S.bible) + ')', body);
  }

  function showStrongs(key, morphCode) {
    const k = key.toUpperCase().replace(/^([HG])0*/, '$1');
    const dicts = byType('dictionary').filter(m => m.strongs);
    const order = [S.strongsDict, ...dicts.map(d => d.id).filter(id => id !== S.strongsDict)];
    const body = document.createElement('div');
    const parsing = morphCode && window.MORPH && window.MORPH[morphCode];
    if (parsing) {
      const p = document.createElement('div');
      p.className = 'card';
      p.innerHTML = `<h3>${t('this_word')}</h3><div class="mod">${esc(parsing)}</div>`;
      body.appendChild(p);
    }
    let used = '', shownAny = false;
    const addCard = (id, entryHtml) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `<h3>${esc(abbr(id))}</h3>`;
      card.appendChild(modHtml(entryHtml));
      body.appendChild(card);
      shownAny = true;
    };
    // Ukrainian gloss first, when installed
    if (mod('ukrstrong')) { const u = B('entry', 'ukrstrong', k); if (u) addCard('ukrstrong', u); }
    // Then every Strong's lexicon the user has, each labelled as its own card
    for (const id of order) {
      if (!id || id === 'ukrstrong') continue;
      const entryHtml = B('entry', id, k);
      if (!entryHtml) continue;
      if (!used) used = id;
      addCard(id, entryHtml);
    }
    if (shownAny) {
      const more = document.createElement('div');
      more.className = 'btn-row';
      more.innerHTML = `<button class="btn find">${esc(t('find_in_bible', { k }))}</button>`;
      $('.find', more).onclick = () => { closeAllSheets(); setTab('search'); runSearch(k, 'all', 'all'); };
      body.appendChild(more);
    } else body.innerHTML = `<div class="empty">${t('no_entry', { k: esc(k) })}</div>`;
    openSheet(k + (used ? ' · ' + abbr(used) : ''), body);
  }

  document.addEventListener('click', e => {
    const pk = e.target.closest('a.peek');
    if (pk) { e.preventDefault(); e.stopPropagation(); return showPeek(+pk.dataset.v); }
    const s = e.target.closest('sup.s, a.sref');
    if (s) { e.preventDefault(); e.stopPropagation(); return showStrongs(s.dataset.s || s.textContent.trim(), s.dataset.m); }
    const r = e.target.closest('a.ref');
    if (r) { e.preventDefault(); e.stopPropagation(); return showRef(r.dataset.ref); }
    const a = e.target.closest('a[href]');
    if (a) { e.preventDefault(); return; } // module links are not navigable
    if (S.tab === 'read' && content.contains(e.target)) {
      const vs = e.target.closest('.vs');
      if (vs && !window.getSelection().toString()) toggleVerse(+vs.dataset.v);
    }
  }, true);

  // ---------------------------------------------------- book/chapter picker
  $('#btnRef').onclick = () => {
    const body = document.createElement('div');
    const books = n => Books.list.filter(b => n ? b.n > 39 : b.n <= 39).map(b => `<button data-b="${b.n}" class="${b.n === S.b ? 'on' : ''}">${esc(b.short)}</button>`).join('');
    body.innerHTML = `<div class="field"><input type="text" placeholder="${esc(t('go_placeholder'))}" enterkeyhint="go"><button class="btn primary">${t('go')}</button></div>
      <div class="testament">${t('ot')}</div><div class="grid">${books(false)}</div>
      <div class="testament">${t('nt')}</div><div class="grid">${books(true)}</div>`;
    const inp = $('input', body);
    const go = () => { const r = Books.parseRef(inp.value); if (r) goTo(r.b, r.c, r.v); else toast(t('try_ref')); };
    $('.field .btn', body).onclick = go;
    inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    body.addEventListener('click', e => {
      const bb = e.target.closest('button[data-b]'); if (!bb) return;
      const b = +bb.dataset.b, n = Books.chapters(b);
      if (n === 1) return goTo(b, 1, 0);
      const cb = document.createElement('div');
      cb.innerHTML = `<div class="grid nums">${Array.from({ length: n }, (_, i) => `<button data-c="${i + 1}" class="${b === S.b && i + 1 === S.c ? 'on' : ''}">${i + 1}</button>`).join('')}</div>`;
      cb.onclick = ev => { const c = ev.target.closest('button[data-c]'); if (c) goTo(b, +c.dataset.c, 0); };
      openSheet(Books.name(b), cb);
    });
    openSheet(t('go_to'), body);
  };

  // ---------------------------------------------------------- version picker
  $('#btnVersion').onclick = () => {
    const bibles = byType('bible');
    const body = document.createElement('div');
    const draw = () => {
      body.innerHTML = `<p class="muted small">${t('pick_bible')}</p><ul class="list">${bibles.map(m => `
        <li><div class="row"><button class="grow" data-main="${esc(m.id)}" style="text-align:left"><b>${esc(m.abbr)}</b> ${m.id === S.bible ? '✓' : ''}<div class="sub">${esc(m.title)}</div></button>
        ${m.id === S.bible ? '' : `<label class="chk"><input type="checkbox" data-par="${esc(m.id)}" ${S.parallel.includes(m.id) ? 'checked' : ''}> ${t('side_label')}</label>`}</div></li>`).join('')}</ul>`;
    };
    draw();
    body.addEventListener('click', e => {
      const m = e.target.closest('[data-main]');
      if (m) { S.bible = m.dataset.main; S.parallel = S.parallel.filter(x => x !== S.bible); save(); closeAllSheets(); renderCurrent(); }
    });
    body.addEventListener('change', e => {
      const p = e.target.dataset.par; if (!p) return;
      if (e.target.checked) { if (S.parallel.length >= 3) { e.target.checked = false; return toast(t('up_to_4')); } S.parallel.push(p); }
      else S.parallel = S.parallel.filter(x => x !== p);
      save(); renderCurrent();
    });
    openSheet(t('bibles'), body);
  };

  // tap-to-peek settings card (only when there's another Bible to peek into)
  function peekCard() {
    const others = byType('bible').filter(m => m.id !== S.bible);
    if (!others.length) return '';
    const sel = others.find(m => m.id === S.peek) ? S.peek : others[0].id;
    return `<div class="card"><label class="chk"><input type="checkbox" id="optPeek" ${S.peekOn ? 'checked' : ''}> ${t('peek_toggle')}</label>
      <p class="small muted" style="margin:4px 0 8px">${t('peek_desc')}</p>
      <select id="peekVer">${others.map(m => `<option value="${esc(m.id)}" ${m.id === sel ? 'selected' : ''}>${esc(m.abbr)} — ${esc(m.title)}</option>`).join('')}</select></div>`;
  }

  // ------------------------------------------------------------ text settings
  $('#btnText').onclick = () => {
    const body = document.createElement('div');
    const themes = [['light', t('th_light')], ['sepia', t('th_sepia')], ['dark', t('th_dark')]];
    body.innerHTML = `
      <div class="card"><h3>${t('language')}</h3><div class="seg" id="langSeg"><button data-lang="en" class="${S.lang === 'en' ? 'on' : ''}">English</button><button data-lang="uk" class="${S.lang === 'uk' ? 'on' : ''}">Українська</button></div></div>
      <div class="card"><h3>${t('text_size')}</h3><input type="range" min="14" max="32" step="1" value="${S.fs}"><div class="scripture" style="margin-top:6px">${t('sample_verse')}</div></div>
      <div class="card"><h3>${t('theme')}</h3><div class="seg">${themes.map(([tk, lbl]) => `<button data-t="${tk}" class="${S.theme === tk ? 'on' : ''}">${lbl}</button>`).join('')}</div></div>
      <div class="card"><label class="chk"><input type="checkbox" id="optS" ${S.strongs ? 'checked' : ''}> ${t('show_strongs')}</label>
      <label class="chk"><input type="checkbox" id="optR" ${S.redLetter ? 'checked' : ''}> ${t('red_letter')}</label></div>
      ${peekCard()}`;
    $('input[type=range]', body).oninput = e => { S.fs = +e.target.value; applyLook(); save(); };
    $$('#langSeg [data-lang]', body).forEach(b => b.onclick = () => { closeAllSheets(); setLang(b.dataset.lang); });
    body.addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (t) { S.theme = t.dataset.t; applyLook(); save(); $$('[data-t]', body).forEach(x => x.classList.toggle('on', x === t)); } });
    $('#optS', body).onchange = e => { S.strongs = e.target.checked; applyLook(); save(); };
    $('#optR', body).onchange = e => { S.redLetter = e.target.checked; applyLook(); save(); };
    const pko = $('#optPeek', body); if (pko) pko.onchange = e => { S.peekOn = e.target.checked; save(); if (S.tab === 'read') renderRead(); };
    const pkv = $('#peekVer', body); if (pkv) pkv.onchange = e => { S.peek = e.target.value; save(); if (S.tab === 'read') renderRead(); };
    openSheet(t('text_display'), body);
  };

  // -------------------------------------------------------------------- study
  function renderStudy() {
    updateTop();
    const cms = byType('commentary');
    const dicts = byType('dictionary');
    const ref = Books.refText(S.b, S.c, S.v);
    let h = `<div class="card"><div class="scripture">${B('verseText', S.bible, S.b, S.c, S.v) || ''}</div>
      <div class="btn-row"><button class="btn" id="stPrev">${t('v_prev')}</button><button class="btn" id="stNext">${t('v_next')}</button><button class="btn" id="stNote">${t('my_note_btn')}</button><button class="btn" id="stCmp">${t('act_compare')}</button></div></div>`;
    const note = (B('userChapter', S.b, S.c) || { notes: {} }).notes[S.v];
    if (note) h += `<div class="card"><h3>${t('my_note')}</h3><div class="mod">${esc(note).replace(/\n/g, '<br>')}</div></div>`;
    h += `<div class="page-title" style="font-size:18px">${t('commentary')}</div>`;
    if (!cms.length) h += `<div class="card muted">${t('no_commentary')}</div>`;
    else h += `<div class="chips">${cms.map(m => `<button class="chip ${m.id === S.commentary ? 'on' : ''}" data-cm="${esc(m.id)}">${esc(m.abbr)}</button>`).join('')}</div><div id="cmBody"></div>`;
    h += `<div class="page-title" style="font-size:18px">${t('dictionary')}</div>`;
    if (!dicts.length) h += `<div class="card muted">${t('no_dict')}</div>`;
    else h += `<div class="chips">${dicts.map(m => `<button class="chip ${m.id === S.dict ? 'on' : ''}" data-dc="${esc(m.id)}">${esc(m.abbr)}</button>`).join('')}</div>
      <div class="field"><input type="search" id="dictQ" placeholder="${esc(t('lookup_ph'))}"></div><ul class="list" id="dictKeys"></ul>`;
    content.innerHTML = h;
    $('#stPrev').onclick = () => moveVerse(-1);
    $('#stNext').onclick = () => moveVerse(1);
    $('#stNote').onclick = () => editNote(S.b, S.c, S.v, renderStudy);
    $('#stCmp').onclick = () => showCompare(S.b, S.c, S.v);
    $$('[data-cm]').forEach(b => b.onclick = () => { S.commentary = b.dataset.cm; save(); renderStudy(); });
    $$('[data-dc]').forEach(b => b.onclick = () => { S.dict = b.dataset.dc; save(); renderStudy(); });
    // On web, make sure the selected commentary/dictionary are downloaded + open first.
    const web = !!window.MyBible;
    const needMods = [S.commentary, S.dict].filter(Boolean);
    const drawCm = () => { if (cms.length && $('#cmBody')) drawCommentary(); };
    if (web && window.MyBible.ensure && needMods.length) window.MyBible.ensure(needMods).then(drawCm, drawCm);
    else drawCm();
    if (dicts.length) {
      const q = $('#dictQ');
      let tm;
      q.oninput = () => { clearTimeout(tm); tm = setTimeout(() => drawKeys(q.value), 150); };
      q.onkeydown = e => { if (e.key === 'Enter') openEntry(S.dict, q.value.trim()); };
    }
    document.title = ref;
  }

  function moveVerse(d) {
    const rows = B('chapter', S.bible, S.b, S.c) || [];
    const vs = rows.map(r => r[0]);
    const i = vs.indexOf(S.v);
    if (d > 0 && i >= 0 && i < vs.length - 1) S.v = vs[i + 1];
    else if (d < 0 && i > 0) S.v = vs[i - 1];
    else {
      let b = S.b, c = S.c + d;
      if (c < 1) { b = b > 1 ? b - 1 : 66; c = Books.chapters(b); } else if (c > Books.chapters(b)) { b = b < 66 ? b + 1 : 1; c = 1; }
      S.b = b; S.c = c;
      const r2 = B('chapter', S.bible, b, c) || [];
      S.v = d > 0 ? (r2.length ? r2[0][0] : 1) : (r2.length ? r2[r2.length - 1][0] : 1);
    }
    save(); renderStudy();
  }

  function drawCommentary() {
    const box = $('#cmBody');
    const rows = B('comments', S.commentary, S.b, S.c, S.v) || [];
    const verse = rows.filter(r => r.v1 > 0), chap = rows.filter(r => r.ch1 > 0 && r.v1 === 0), book = rows.filter(r => r.ch1 === 0);
    box.innerHTML = '';
    const add = (title, list, open) => {
      if (!list.length) return;
      const card = document.createElement('div'); card.className = 'card';
      const d = document.createElement('details'); if (open) d.open = true;
      d.innerHTML = `<summary><b>${esc(title)}</b></summary>`;
      list.forEach(r => d.appendChild(modHtml(r.html)));
      card.appendChild(d); box.appendChild(card);
    };
    add(verse.length ? verse.map(r => Books.refText(S.b, r.ch1, r.v1, r.v2, r.ch2)).join(', ') : '', verse, true);
    add(t('on_ch', { ref: Books.name(S.b) + ' ' + S.c }), chap, !verse.length);
    add(t('intro_to', { book: Books.name(S.b) }), book, false);
    if (!rows.length) box.innerHTML = '<div class="card muted">' + esc(t('cm_nothing', { v: abbr(S.commentary), ref: Books.refText(S.b, S.c, S.v) })) + '</div>';
  }

  function drawKeys(q) {
    const ul = $('#dictKeys'); if (!ul) return;
    if (!q.trim()) { ul.innerHTML = ''; return; }
    const keys = B('entryKeys', S.dict, q.trim(), 40) || [];
    ul.innerHTML = keys.map(k => `<li><button data-k="${esc(k)}"><span class="grow">${esc(k)}</span><span class="chev">›</span></button></li>`).join('') || `<li class="muted small" style="padding:10px 4px">${t('no_matches')}</li>`;
    ul.onclick = e => { const b = e.target.closest('[data-k]'); if (b) openEntry(S.dict, b.dataset.k); };
  }

  function openEntry(dictId, key) {
    if (!key) return;
    if (/^[HG]0*\d{1,5}$/i.test(key) && mod(dictId) && mod(dictId).strongs) return showStrongs(key);
    const html = B('entry', dictId, key);
    if (!html) return toast(t('not_found_key', { k: key }));
    const body = document.createElement('div'); body.appendChild(modHtml(html));
    openSheet(key + ' · ' + abbr(dictId), body);
  }

  // ------------------------------------------------------------------- search
  let lastSearch = null;
  const SEARCH_ALL = '__all__';
  // Bibles excluded from "All versions" text search (original-language / word-study tools).
  const CROSS_SKIP = ['septuagint', 'interlinear'];
  function renderSearch() {
    const bibles = byType('bible');
    content.innerHTML = `<div class="page-title">${t('tab_search')}</div>
      <div class="field"><input type="search" id="q" placeholder="${esc(t('search_ph'))}" enterkeyhint="search"><button class="btn primary" id="go">${t('search_btn')}</button></div>
      <div class="field"><select id="sv"><option value="${SEARCH_ALL}">${t('all_versions')}</option>${bibles.map(m => `<option value="${esc(m.id)}" ${m.id === S.bible ? 'selected' : ''}>${esc(m.abbr)}</option>`).join('')}</select>
      <select id="ss"><option value="all">${t('whole_bible')}</option><option value="ot">${t('ot')}</option><option value="nt">${t('nt')}</option><option value="book:${S.b}">${esc(t('this_book', { book: Books.name(S.b) }))}</option><optgroup label="${esc(t('ot'))}">${Books.list.filter(b => b.n <= 39).map(b => `<option value="book:${b.n}">${esc(b.name)}</option>`).join('')}</optgroup><optgroup label="${esc(t('nt'))}">${Books.list.filter(b => b.n >= 40).map(b => `<option value="book:${b.n}">${esc(b.name)}</option>`).join('')}</optgroup></select></div>
      <div class="field"><select id="sm"><option value="any">${t('m_any')}</option><option value="all">${t('m_all')}</option><option value="phrase">${t('m_phrase')}</option></select></div>
      <p class="muted small" style="margin:-2px 2px 10px">${t('search_hint')}</p>
      <div id="sres"></div>`;
    const go = () => runSearch($('#q').value, $('#ss').value, $('#sm').value, $('#sv').value);
    $('#go').onclick = go;
    $('#q').onkeydown = e => { if (e.key === 'Enter') { e.target.blur(); go(); } };
    if (lastSearch) {
      $('#q').value = lastSearch.q; $('#ss').value = lastSearch.scope;
      if (lastSearch.mode) $('#sm').value = lastSearch.mode;
      if (lastSearch.bible) $('#sv').value = lastSearch.bible;
      drawResults(lastSearch);
    } else if (S.searchHist.length) {
      $('#sres').innerHTML = `<div class="testament">${t('recent')}</div><div class="chips" style="flex-wrap:wrap">${S.searchHist.map(q => `<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`;
      $$('[data-q]').forEach(b => b.onclick = () => { $('#q').value = b.dataset.q; go(); });
    }
  }

  function runSearch(q, scope, mode, bible) {
    q = (q || '').trim();
    if (!q) return;
    mode = mode || 'any';
    bible = bible || S.bible;
    if ($('#q')) $('#q').value = q;
    const sc = scope === 'book' ? 'book:' + S.b : scope;
    S.searchHist = [q, ...S.searchHist.filter(x => x !== q)].slice(0, 12); save();
    const web = !!window.MyBible;
    const one = (id, lim) => B('search', id, q, sc, false, lim, mode) || { total: 0, results: [] };
    const all = bible === SEARCH_ALL;
    const ids = all ? byType('bible').map(m => m.id).filter(id => CROSS_SKIP.indexOf(id) < 0) : [bible];
    const render = () => {
      lastSearch = all ? { q, scope, mode, bible, all: true, arr: searchAllVersions(ids, one) }
                       : { q, scope, mode, bible, res: one(bible, 500) };
      drawResults(lastSearch);
    };
    // On the web app, make sure the target version(s) are downloaded + open before searching.
    if (web && window.MyBible.ensure) {
      const box = $('#sres');
      if (box) box.innerHTML = `<p class="muted small">${all ? t('searching_all') : t('searching')}</p>`;
      window.MyBible.ensure(ids).then(render, render);
    } else render();
  }

  // Cross-version search: run the query against each version, merge by verse reference,
  // and rank verses that matched in more versions first. Snippet prefers the reading version.
  function searchAllVersions(ids, one) {
    const map = new Map();
    ids.forEach(id => {
      (one(id, 200).results || []).forEach(([b, c, v, h]) => {
        const k = b + '.' + c + '.' + v;
        let e = map.get(k);
        if (!e) { e = { b, c, v, hits: {} }; map.set(k, e); }
        e.hits[id] = h;
      });
    });
    const arr = [...map.values()].map(e => {
      const vers = Object.keys(e.hits);
      const snipId = e.hits[S.bible] ? S.bible : vers[0];
      return { b: e.b, c: e.c, v: e.v, h: e.hits[snipId], vers };
    });
    arr.sort((a, b) => b.vers.length - a.vers.length || a.b - b.b || a.c - b.c || a.v - b.v);
    return arr;
  }

  function drawResults(ls) {
    const box = $('#sres'); if (!box) return;
    const q = ls.q;
    const strong = /^[HG]\d+$/i.test(q);
    const words = strong ? [] : (q.match(/"[^"]+"|\S+/g) || []).map(w => w.replace(/"/g, '').toLowerCase()).filter(Boolean);
    const mark = html => {
      const d = document.createElement('div'); d.innerHTML = html;
      if (strong) { $$('sup.s', d).forEach(s => { if (s.textContent.toUpperCase() === q.toUpperCase().replace(/^([HG])0*/, '$1')) { s.style.cssText = 'background:var(--hl-yellow);color:var(--fg)'; const prev = s.previousSibling; if (prev && prev.nodeType === 3) { const m = /(\S+)\s*$/.exec(prev.nodeValue); if (m) { const mk = document.createElement('mark'); mk.textContent = m[1]; prev.nodeValue = prev.nodeValue.slice(0, m.index); s.before(mk); } } } }); return d.innerHTML; }
      if (!words.length) return html;
      const re = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      const walker = document.createTreeWalker(d, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('sup.s') ? 2 : 1 });
      const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(n => {
        if (!re.test(n.nodeValue)) return; re.lastIndex = 0;
        const span = document.createElement('span'); span.innerHTML = esc(n.nodeValue).replace(re, '<mark>$1</mark>'); n.replaceWith(...span.childNodes);
      });
      return d.innerHTML;
    };
    if (ls.all) {
      const arr = ls.arr || [];
      const shown = arr.slice(0, 500);
      const n = arr.length;
      const head = (S.lang === 'uk' ? t('found_all', { n }) : `${n} verse${n === 1 ? '' : 's'} found across all versions`) + (n > shown.length ? t('showing_first', { m: shown.length }) : '');
      box.innerHTML = `<p class="muted small">${head}</p>` +
        shown.map(it => `<div class="result" data-r="${it.b}.${it.c}.${it.v}"><div class="rr">${esc(Books.refText(it.b, it.c, it.v))} <span class="muted small">· ${it.vers.map(v => esc(abbr(v))).join(', ')}</span></div><div class="scripture small">${mark(it.h)}</div></div>`).join('');
    } else {
      const res = ls.res || { total: 0, results: [] };
      const n = res.total;
      const head = (S.lang === 'uk' ? t('found_in', { n, v: abbr(ls.bible) }) : `${n} verse${n === 1 ? '' : 's'} found in ${abbr(ls.bible)}`) + (n > res.results.length ? t('showing_first', { m: res.results.length }) : '');
      box.innerHTML = `<p class="muted small">${head}</p>` +
        res.results.map(([b, c, v, h]) => `<div class="result" data-r="${b}.${c}.${v}"><div class="rr">${esc(Books.refText(b, c, v))}</div><div class="scripture small">${mark(h)}</div></div>`).join('');
    }
    box.onclick = e => { if (e.target.closest('sup.s')) return; const r = e.target.closest('[data-r]'); if (r) { const [b, c, v] = r.dataset.r.split('.').map(Number); goTo(b, c, v); } };
  }

  // -------------------------------------------------------------------- notes
  let notesTab = 'notes';
  function renderNotes() {
    const items = B('userList', notesTab) || [];
    const labels = { notes: t('l_notes'), bookmarks: t('l_bookmarks'), highlights: t('l_highlights') };
    let h = `<div class="page-title">${t('my_study')}</div><div class="seg">${Object.keys(labels).map(k => `<button data-nt="${k}" class="${k === notesTab ? 'on' : ''}">${labels[k]}</button>`).join('')}</div>`;
    if (!items.length) h += `<div class="empty">${notesTab === 'notes' ? t('empty_notes') : notesTab === 'bookmarks' ? t('empty_bm') : t('empty_hl')}</div>`;
    else h += items.map(it => `<div class="result" data-r="${it.b}.${it.c}.${it.v}"><div class="rr">${esc(Books.refText(it.b, it.c, it.v))}${it.color ? ` <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--hl-${esc(it.color)})"></span>` : ''}</div>
      <div class="${notesTab === 'notes' ? 'mod' : 'scripture small'}">${notesTab === 'notes' ? esc(it.text).replace(/\n/g, '<br>') : (B('verseText', S.bible, it.b, it.c, it.v) || '')}</div></div>`).join('');
    h += `<div class="card" style="margin-top:20px"><h3>${t('back_up')}</h3><p class="small muted">${t('back_up_desc')}</p><div class="btn-row"><button class="btn" id="bk">${t('back_up_now')}</button><button class="btn" id="rs">${t('restore')}</button></div></div>`;
    content.innerHTML = h;
    $$('[data-nt]').forEach(b => b.onclick = () => { notesTab = b.dataset.nt; renderNotes(); });
    $$('.result', content).forEach(r => r.onclick = e => { if (e.target.closest('sup.s,a')) return; const [b, c, v] = r.dataset.r.split('.').map(Number); goTo(b, c, v); });
    $('#bk').onclick = () => B('exportBackup');
    $('#rs').onclick = () => B('restoreBackup');
  }
  window.onRestoreDone = json => { const r = JSON.parse(json); toast(r.ok ? t('restored_n', { n: r.count }) : t('restore_fail', { e: r.error }), 3500); if (S.tab === 'notes') renderNotes(); };

  // --------------------------------------------------------------------- more
  function renderMore() {
    const books = byType('book'), imgs = byType('images');
    content.innerHTML = `<div class="page-title">${t('more')}</div>
      <ul class="list">
        ${books.map(m => `<li><button data-book="${esc(m.id)}"><span class="ti">📘</span><span class="grow">${esc(m.title)}<div class="sub">${t('sub_book')}</div></span><span class="chev">›</span></button></li>`).join('')}
        ${imgs.map(m => `<li><button data-img="${esc(m.id)}"><span class="ti">🗺️</span><span class="grow">${esc(m.title)}<div class="sub">${t('sub_pics')}</div></span><span class="chev">›</span></button></li>`).join('')}
        <li><button id="mPlan"><span class="ti">📅</span><span class="grow">${t('biy')}<div class="sub">${t('reading_plan')}</div></span><span class="chev">›</span></button></li>
        <li><button id="mMods"><span class="ti">🧩</span><span class="grow">${t('my_modules')}<div class="sub">${t('mods_sub', { n: MODS.length })}</div></span><span class="chev">›</span></button></li>
        <li><button id="mText"><span class="ti">Aa</span><span class="grow">${t('text_display')}</span><span class="chev">›</span></button></li>
        <li><button id="mAbout"><span class="ti">ℹ️</span><span class="grow">${t('about')}</span><span class="chev">›</span></button></li>
      </ul>`;
    $$('[data-book]').forEach(b => b.onclick = () => openBook(b.dataset.book));
    $$('[data-img]').forEach(b => b.onclick = () => openImages(b.dataset.img));
    $('#mPlan').onclick = openPlan;
    $('#mMods').onclick = openModules;
    $('#mText').onclick = () => $('#btnText').click();
    $('#mAbout').onclick = openAbout;
  }

  function openBook(id) {
    const secs = B('sections', id) || [];
    const body = document.createElement('div');
    body.innerHTML = `<ul class="list">${secs.map(s => `<li><button data-s="${s.id}"><span class="grow">${esc(s.title || 'Section ' + s.id)}</span><span class="chev">›</span></button></li>`).join('')}</ul>`;
    body.onclick = e => { const b = e.target.closest('[data-s]'); if (b) openSection(id, secs, secs.findIndex(s => String(s.id) === b.dataset.s)); };
    openSheet((mod(id) || {}).title || 'Book', body, { full: true });
  }
  function openSection(id, secs, i) {
    const s = B('section', id, secs[i].id);
    const body = document.createElement('div');
    body.appendChild(modHtml(s.html));
    const nav = document.createElement('div'); nav.className = 'ch-nav';
    nav.innerHTML = `<button class="p" ${i ? '' : 'disabled'}>‹ Previous</button><button class="n" ${i < secs.length - 1 ? '' : 'disabled'}>Next ›</button>`;
    $('.p', nav).onclick = () => { closeSheet(); openSection(id, secs, i - 1); };
    $('.n', nav).onclick = () => { closeSheet(); openSection(id, secs, i + 1); };
    body.appendChild(nav);
    openSheet(s.title || '', body, { full: true });
  }

  function openImages(id) {
    const list = B('images', id) || [];
    const body = document.createElement('div');
    body.innerHTML = `<ul class="list">${list.map(s => `<li><button data-i="${s.id}"><span class="grow">${esc(s.title)}</span><span class="chev">›</span></button></li>`).join('')}</ul>`;
    body.onclick = e => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const v = document.createElement('div'); v.className = 'imgview';
      v.innerHTML = `<img alt=""><p class="muted small">${t('tap_zoom')}</p>`;
      $('img', v).src = B('image', id, +b.dataset.i);
      $('img', v).onclick = () => v.classList.toggle('zoom');
      openSheet(b.textContent.trim(), v, { full: true });
    };
    openSheet((mod(id) || {}).title || 'Pictures', body, { full: true });
  }

  // reading plan: the whole Bible in 365 days, in order
  const PLAN = (() => {
    const all = []; Books.list.forEach(b => { for (let c = 1; c <= b.chapters; c++) all.push([b.n, c]); });
    const days = [];
    for (let d = 0; d < 365; d++) days.push(all.slice(Math.floor(d * all.length / 365), Math.floor((d + 1) * all.length / 365)));
    return days;
  })();
  function planLabel(chs) {
    const parts = []; let cur = null;
    chs.forEach(([b, c]) => { if (cur && cur.b === b && cur.to === c - 1) cur.to = c; else { cur = { b, from: c, to: c }; parts.push(cur); } });
    return parts.map(p => Books.name(p.b) + ' ' + p.from + (p.to > p.from ? '–' + p.to : ''));
  }
  function openPlan() {
    const body = document.createElement('div');
    const draw = () => {
      const done = new Set(B('planDone', 'year') || []);
      let today = 0;
      if (S.planStart) today = Math.floor((Date.now() - new Date(S.planStart + 'T00:00:00').getTime()) / 86400000) + 1;
      body.innerHTML = `<div class="card"><b>${t('days_read', { n: done.size })}</b><div class="small muted">${S.planStart ? t('started_on', { d: esc(S.planStart) }) + (today >= 1 && today <= 365 ? t('today_is', { n: today }) : '') : t('pick_start')}</div>
        <div class="btn-row"><button class="btn" id="pStart">${S.planStart ? t('restart_today') : t('start_today')}</button>${today >= 1 && today <= 365 ? `<button class="btn" id="pToday">${t('jump_today')}</button>` : ''}</div></div>` +
        PLAN.map((chs, i) => `<div class="plan-day ${i + 1 === today ? 'today' : ''}" id="pd${i + 1}"><input type="checkbox" data-d="${i + 1}" ${done.has(i + 1) ? 'checked' : ''} aria-label="${t('day_n', { n: i + 1 })}"><div class="grow"><b>${t('day_n', { n: i + 1 })}</b><br>${planLabel(chs).map((l, j) => `<a data-go="${i}.${j}">${esc(l)}</a>`).join(' ')}</div></div>`).join('');
      const st = $('#pStart', body); st.onclick = () => { if (S.planStart && !confirm(t('confirm_restart'))) return; const d = new Date(); S.planStart = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); save(); draw(); };
      const tj = $('#pToday', body); if (tj) tj.onclick = () => $('#pd' + today, body).scrollIntoView({ block: 'center' });
    };
    draw();
    body.addEventListener('change', e => { const d = e.target.dataset.d; if (d) B('setPlanDay', 'year', +d, e.target.checked); });
    body.addEventListener('click', e => {
      const a = e.target.closest('[data-go]'); if (!a) return;
      const [i] = a.dataset.go.split('.').map(Number);
      const first = PLAN[i].find(([b]) => Books.name(b) === a.textContent.split(' ').slice(0, -1).join(' ')) || PLAN[i][0];
      goTo(first[0], first[1], 0);
    });
    openSheet(t('biy'), body, { full: true });
  }

  // ------------------------------------------------------------ module manager
  const TYPE_KEYS = ['bible', 'commentary', 'dictionary', 'book', 'images'];
  const typeLabel = tp => t('ty_' + tp);
  let importLog = '';
  function openModules() {
    const body = document.createElement('div');
    const draw = () => {
      body.innerHTML = `<div class="card"><h3>${t('add_modules')}</h3><p class="small muted">${t('add_modules_desc')}</p>
        <div class="btn-row"><button class="btn primary" id="addF">${t('add_files')}</button><button class="btn" id="addD">${t('add_folder')}</button></div><div class="progress" id="prog"></div><div id="ilog">${importLog}</div></div>` +
        TYPE_KEYS.map(tp => {
          const ms = byType(tp); if (!ms.length) return '';
          return `<div class="testament">${typeLabel(tp)}${ms.length > 1 && S.lang === 'en' ? 's' : ''}</div><ul class="list">${ms.map(m => `<li><div class="row"><span class="grow"><b>${esc(m.abbr)}</b> · ${esc(m.title)}${m.builtin ? `<div class="sub">${t('built_in')}</div>` : ''}</span>${m.builtin ? '' : `<button class="btn danger" data-del="${esc(m.id)}">${t('remove')}</button>`}</div></li>`).join('')}</ul>`;
        }).join('');
      $('#addF', body).onclick = () => { $('#prog', body).textContent = t('choose_files'); B('importFiles'); };
      $('#addD', body).onclick = () => { $('#prog', body).textContent = t('choose_folder'); B('importFolder'); };
    };
    draw();
    body.addEventListener('click', e => {
      const d = e.target.closest('[data-del]'); if (!d) return;
      if (!confirm(t('confirm_remove', { v: abbr(d.dataset.del) }))) return;
      B('deleteModule', d.dataset.del); loadModules(); draw();
    });
    window.onImportProgress = msg => { const p = $('#prog', body); if (p) p.textContent = msg; };
    window.onImportDone = json => {
      const res = JSON.parse(json);
      loadModules();
      importLog = res.length ? '<ul class="list small">' + res.map(r => `<li style="padding:6px 0">${r.ok ? '<span class="ok">✓</span>' : '<span class="bad">✕</span>'} ${esc(r.file)}${r.ok ? ` — ${esc(typeLabel(r.type))}: ${esc(r.title)}` : ` — ${esc(r.error)}`}</li>`).join('') + '</ul>' : '';
      draw();
      const ok = res.filter(r => r.ok).length;
      toast(res.length ? t('added_n', { ok, n: res.length }) : t('nothing_added'));
    };
    openSheet(t('my_modules'), body, { full: true });
  }

  function openAbout() {
    const body = document.createElement('div');
    let ver = ''; try { ver = B('version') || ''; } catch (e) { }
    body.innerHTML = `<div class="mod"><p><b>English Ukrainian Bible</b> ${esc(ver)}</p>${t('about_body')}
      <p class="small"><b>Built-in texts</b><br>King James Version — public domain. Text from the Open Bibles project; Strong's number placement from the "kjv" JSON project.<br>
      Strong's Hebrew and Greek Dictionaries — James Strong (public domain); digital edition © Open Scriptures, CC-BY-SA.</p>
      <p class="small muted">Locked (password-protected) modules can't be opened by this app.</p></div>`;
    openSheet(t('about'), body);
  }

  // ------------------------------------------------------------ back button
  window.onBack = () => {
    if (sheets.length) { closeSheet(); return true; }
    if (sel.size) { clearSelection(); return true; }
    if (S.tab !== 'read') { setTab('read'); return true; }
    return false;
  };

  function renderCurrent() { loadModules(); setTab(S.tab || 'read'); }

  // ------------------------------------------------------------------- start
  try {
    loadModules();
    applyLook();
    applyLang();
    setTab(['read', 'study', 'search', 'notes', 'more'].includes(S.tab) ? S.tab : 'read');
  } catch (e) {
    content.innerHTML = '<div class="empty">Something went wrong starting up:<br>' + esc(e.message) + '</div>';
  }
  window.App = { goTo, runSearch, showStrongs, setTab, setLang, state: () => S };
  // Web app (PWA): lets the data layer re-render once a lazily-loaded module finishes opening.
  window.__rerender = renderCurrent;
})();
