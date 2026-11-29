/* مقتبس - كل منطق الموقع في هذا الملف.
   البيانات (الحسابات والاقتباسات والمفضلة) تُحفظ في localStorage داخل متصفح الزائر،
   لذلك يعمل الموقع على GitHub Pages بدون سيرفر. */
(() => {
    'use strict';

    /* ---------- الإعدادات: عدّل هنا ---------- */
    const CATEGORIES = {
        wisdom: 'حكمة',
        life: 'حياة',
        success: 'نجاح',
        patience: 'صبر',
        knowledge: 'علم',
        poetry: 'شعر',
        homeland: 'وطن',
    };
    const PAGE_SIZE = 8;     // كم اقتباساً في الصفحة
    const TEXT_MIN = 10;     // أقل طول للاقتباس
    const TEXT_MAX = 300;    // أطول طول للاقتباس
    const TONES = ['tone-sage', 'tone-clay', 'tone-dusk'];

    const KEYS = { users: 'mq_users', quotes: 'mq_quotes', favs: 'mq_favs', session: 'mq_session', flash: 'mq_flash' };

    /* ---------- أدوات صغيرة ---------- */
    const $ = (sel, root = document) => root.querySelector(sel);
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const params = new URLSearchParams(location.search);
    const here = () => location.pathname.split('/').pop() + location.search;

    function read(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }
    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            alert('تعذّر الحفظ في المتصفح. تأكد أنك لا تستخدم التصفح الخفي.');
        }
    }

    // نوحّد الحروف عند البحث: يتجاهل التشكيل والهمزات والتاء المربوطة
    const normalize = (s) => String(s || '')
        .replace(/[ً-ْٰ]/g, '')
        .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .toLowerCase();

    const ICON = {
        heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
        copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    };

    /* ---------- الحسابات ---------- */
    const users = () => read(KEYS.users, []);
    const findUser = (id) => users().find((u) => u.id === id);

    async function hashPassword(password, salt) {
        const data = new TextEncoder().encode(salt + password);
        if (window.crypto && crypto.subtle) {
            const buf = await crypto.subtle.digest('SHA-256', data);
            return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
        }
        let h = 5381; // احتياط إن لم يتوفر التشفير (صفحة بدون https)
        for (const b of data) h = ((h << 5) + h + b) >>> 0;
        return 'x' + h;
    }
    const randomSalt = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

    function currentUser() {
        const id = Number(sessionStorage.getItem(KEYS.session) || localStorage.getItem(KEYS.session));
        return id ? findUser(id) || null : null;
    }
    function startSession(id, remember) {
        sessionStorage.removeItem(KEYS.session);
        localStorage.removeItem(KEYS.session);
        (remember ? localStorage : sessionStorage).setItem(KEYS.session, String(id));
    }
    function endSession() {
        sessionStorage.removeItem(KEYS.session);
        localStorage.removeItem(KEYS.session);
    }

    async function createUser(name, email, password) {
        const list = users();
        const salt = randomSalt();
        const user = {
            id: list.reduce((m, u) => Math.max(m, u.id), 0) + 1,
            name, email: email.toLowerCase(), salt,
            hash: await hashPassword(password, salt),
        };
        list.push(user);
        write(KEYS.users, list);
        return user;
    }

    /* ---------- الاقتباسات والمفضلة ---------- */
    const quotes = () => read(KEYS.quotes, []);
    const quoteById = (id) => quotes().find((q) => q.id === Number(id));
    const favsMap = () => read(KEYS.favs, {});
    const isFav = (userId, quoteId) => (favsMap()[userId] || []).includes(quoteId);
    const favCount = (quoteId) => Object.values(favsMap()).filter((ids) => ids.includes(quoteId)).length;

    function toggleFav(userId, quoteId) {
        const map = favsMap();
        const ids = map[userId] || [];
        const now = !ids.includes(quoteId);
        map[userId] = now ? [quoteId, ...ids] : ids.filter((id) => id !== quoteId);
        write(KEYS.favs, map);
        return now;
    }

    function saveQuote(data, id) {
        const list = quotes();
        if (id) {
            const q = list.find((x) => x.id === id);
            Object.assign(q, data);
            write(KEYS.quotes, list);
            return id;
        }
        const newId = list.reduce((m, q) => Math.max(m, q.id), 0) + 1;
        list.push({ id: newId, ...data, created: Date.now() });
        write(KEYS.quotes, list);
        return newId;
    }

    function deleteQuote(id) {
        write(KEYS.quotes, quotes().filter((q) => q.id !== id));
        const map = favsMap();
        Object.keys(map).forEach((u) => (map[u] = map[u].filter((x) => x !== id)));
        write(KEYS.favs, map);
    }

    // أول زيارة: نملأ الموقع بالاقتباسات الأولية وحساب تجريبي
    async function seedIfEmpty() {
        if (read(KEYS.quotes, null)) return;
        const team = await createUser('فريق مقتبس', 'team@muqtabas.test', randomSalt() + randomSalt());
        const demo = await createUser('سارة', 'demo@muqtabas.test', 'password123');
        const day = 86400000;
        const rows = window.MQ_SEED || [];
        write(KEYS.quotes, rows.map(([text, author, category], i) => ({
            id: i + 1, userId: team.id, text, author, category, created: Date.now() - (rows.length - i) * day,
        })));
        const picks = rows.map((r, i) => ({ a: r[1], id: i + 1 }))
            .filter((r) => r.a === 'المتنبي' || r.a === 'محمود درويش').slice(0, 3).map((r) => r.id);
        write(KEYS.favs, { [demo.id]: picks });
    }

    /* ---------- رسائل التنبيه ---------- */
    const flash = (msg) => sessionStorage.setItem(KEYS.flash, msg);
    function showFlash() {
        const msg = sessionStorage.getItem(KEYS.flash);
        if (!msg) return;
        sessionStorage.removeItem(KEYS.flash);
        $('#flash').innerHTML = `<div class="wrap"><div class="flash" role="status">${esc(msg)}</div></div>`;
    }
    const go = (url) => { location.href = url; };

    function requireAuth() {
        const user = currentUser();
        if (!user) go('login.html?next=' + encodeURIComponent(here()));
        return user;
    }

    /* ---------- أجزاء الصفحة المشتركة ---------- */
    function renderHeader(page) {
        const user = currentUser();
        const links = [['home', 'الرئيسية', 'index.html'], ['quotes', 'الاقتباسات', 'quotes.html'], ['categories', 'التصنيفات', 'categories.html']];
        if (user) links.push(['favorites', 'مفضلتي', 'favorites.html'], ['mine', 'اقتباساتي', 'mine.html']);
        const active = page === 'quote' ? 'quotes' : page;

        $('#header').innerHTML = `
        <header class="site-header"><div class="wrap header-row">
            <a href="index.html" class="brand" aria-label="مقتبس، الصفحة الرئيسية">مقتبس<span class="brand-dot"></span></a>
            <button type="button" class="nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="site-nav">القائمة</button>
            <nav id="site-nav" class="site-nav" data-nav aria-label="التنقل الرئيسي">
                <ul class="nav-links">${links.map(([key, label, href]) =>
                    `<li><a href="${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul>
                <div class="nav-actions">${user ? `
                    <a href="add.html" class="btn btn-clay">${ICON.plus} أضف اقتباساً</a>
                    <span class="nav-user">${esc(user.name)}</span>
                    <button type="button" class="btn btn-ghost" data-logout>تسجيل الخروج</button>` : `
                    <a href="login.html" class="btn btn-ghost">تسجيل الدخول</a>
                    <a href="signup.html" class="btn btn-primary">إنشاء حساب</a>`}
                </div>
            </nav>
        </div></header>`;

        $('#footer').innerHTML = `
        <footer class="site-footer"><div class="wrap">
            <span>مقتبس · كلمات تستحق أن تُحفظ</span><span>حسابك واقتباساتك تُحفظ في متصفحك فقط</span>
        </div></footer>`;
    }

    const fab = () => `<a href="${currentUser() ? 'add.html' : 'login.html'}" class="fab" aria-label="أضف اقتباساً" title="أضف اقتباساً"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></a>`;

    function card(q, large = false) {
        const user = currentUser();
        const fav = user && isFav(user.id, q.id);
        const owner = findUser(q.userId);
        const plain = q.text + (q.author ? ' — ' + q.author : '');
        const text = large
            ? `<blockquote class="q-text">${esc(q.text)}</blockquote>`
            : `<a href="quote.html?id=${q.id}" class="q-text-link"><blockquote class="q-text">${esc(q.text)}</blockquote></a>`;
        return `
        <article class="q-card ${TONES[q.id % 3]} ${large ? 'q-card-large' : ''}" id="q-${q.id}">
            ${text}
            <footer class="q-meta">
                <div>
                    <span class="q-author">${esc(q.author || 'قائل غير معروف')}</span>
                    <span class="q-sub">
                        <a class="chip chip-sm" href="quotes.html?category=${esc(q.category)}">${esc(CATEGORIES[q.category] || '')}</a>
                        ${owner ? `<span>أضافه ${esc(owner.name)}</span>` : ''}
                    </span>
                </div>
                <div class="q-actions">
                    <button type="button" class="icon-btn" data-copy="${esc(plain)}" title="نسخ الاقتباس">${ICON.copy}<span data-copy-label>نسخ</span></button>
                    <button type="button" class="icon-btn fav-btn ${fav ? 'is-fav' : ''}" data-fav="${q.id}" aria-pressed="${fav ? 'true' : 'false'}"
                        title="${fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}">${ICON.heart}<span data-count>${favCount(q.id)}</span></button>
                </div>
            </footer>
        </article>`;
    }

    const grid = (list) => `<div class="grid-cards">${list.map((q) => card(q)).join('')}</div>`;
    const byNewest = (a, b) => b.id - a.id;
    const empty = (title, text, btn = '') => `<div class="empty"><h2>${title}</h2><p>${text}</p>${btn}</div>`;
    const countLabel = (n) => n === 0 ? 'لا اقتباسات' : n === 1 ? 'اقتباس واحد' : n === 2 ? 'اقتباسان' : n <= 10 ? `${n} اقتباسات` : `${n} اقتباساً`;
    const fmtDate = (t) => new Date(t).toLocaleDateString('ar-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

    function pager(total, page, baseParams) {
        const pages = Math.ceil(total / PAGE_SIZE);
        if (pages <= 1) return '';
        const link = (p) => { const sp = new URLSearchParams(baseParams); sp.set('page', p); return '?' + sp.toString(); };
        return `<nav class="pager" aria-label="التنقل بين الصفحات">
            ${page > 1 ? `<a class="btn btn-ghost" href="${link(page - 1)}">→ السابق</a>` : '<span class="btn btn-ghost" aria-disabled="true">→ السابق</span>'}
            <span class="hint">صفحة ${page} من ${pages}</span>
            ${page < pages ? `<a class="btn btn-ghost" href="${link(page + 1)}">التالي ←</a>` : '<span class="btn btn-ghost" aria-disabled="true">التالي ←</span>'}
        </nav>`;
    }
    const slice = (list, page) => list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const pageNo = () => Math.max(1, parseInt(params.get('page'), 10) || 1);

    function setTitle(t) { document.title = `${t} | مقتبس`; }
    function setError(name, msg) {
        const input = document.getElementById(name);
        const box = $(`[data-error-for="${name}"]`);
        if (box) box.textContent = msg || '';
        if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
        return !msg;
    }

    /* ---------- الصفحات ---------- */
    const pages = {};

    pages.home = () => {
        setTitle('الرئيسية');
        const all = quotes();
        const sorted = [...all].sort((a, b) => a.id - b.id);
        const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
        const today = sorted.length ? sorted[dayOfYear % sorted.length] : null;
        const latest = [...all].sort(byNewest).slice(0, 6);
        const user = currentUser();
        const counts = {};
        all.forEach((q) => (counts[q.category] = (counts[q.category] || 0) + 1));

        $('#app').innerHTML = `<div class="wrap">
        <section class="hero">
            <div>
                <span class="eyebrow">اقتباسات يجمعها الناس</span>
                <h1>كلمة <span class="squiggle">طيبة<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M1 6 C 10 1, 15 9, 25 5 S 40 1, 50 5 S 65 9, 75 5 S 92 2, 99 5"/></svg></span> تكفي ليومك</h1>
                <p class="lead">هنا نجمع الأبيات والحِكم والجمل التي علقت في بالنا. تصفّحها، احفظ ما يعجبك في مفضلتك، وأضف اقتباساً قرأته وأحببته ليقرأه غيرك.</p>
                <div class="hero-actions">
                    <a href="quotes.html" class="btn btn-primary btn-lg">تصفّح الاقتباسات</a>
                    <a href="${user ? 'add.html' : 'signup.html'}" class="btn btn-ghost btn-lg">${user ? 'أضف اقتباسك' : 'ابدأ بحساب جديد'}</a>
                </div>
                <p class="hero-note">في المجموعة الآن ${countLabel(all.length)}.</p>
            </div>
            ${today ? `<div class="today"><span class="today-tag">اقتباس اليوم</span>${card(today)}</div>` : ''}
        </section>

        <section class="section">
            <div class="section-row"><h2 class="section-title">آخر ما أُضيف</h2><a href="quotes.html" class="text-link">كل الاقتباسات ←</a></div>
            ${latest.length ? grid(latest) : empty('لا توجد اقتباسات بعد', 'كن أول من يضيف اقتباساً هنا.')}
        </section>

        <section class="section">
            <div class="section-row"><h2 class="section-title">تصفّح بالتصنيف</h2></div>
            <div class="chips">${Object.entries(CATEGORIES).map(([k, label]) =>
                `<a class="chip" href="quotes.html?category=${k}">${label} <small>${counts[k] || 0}</small></a>`).join('')}</div>
        </section>

        ${user ? '' : `<section class="section"><div class="invite">
            <div><h2>عندك اقتباس تحبّه؟</h2><p>أنشئ حساباً مجانياً لتحفظ مفضلتك وتضيف اقتباساتك الخاصة.</p></div>
            <div class="hero-actions" style="margin-top:0"><a href="signup.html" class="btn btn-primary">إنشاء حساب</a><a href="login.html" class="btn btn-ghost">لدي حساب</a></div>
        </div></section>`}
        </div>${fab()}`;
    };

    pages.quotes = () => {
        setTitle('الاقتباسات');
        const q = params.get('q') || '';
        const category = CATEGORIES[params.get('category')] ? params.get('category') : '';
        const sort = params.get('sort') === 'popular' ? 'popular' : 'latest';
        const term = normalize(q.trim());

        let list = quotes().filter((x) =>
            (!category || x.category === category) &&
            (!term || normalize(x.text).includes(term) || normalize(x.author).includes(term)));
        list = sort === 'popular'
            ? list.sort((a, b) => favCount(b.id) - favCount(a.id) || b.id - a.id)
            : list.sort(byNewest);

        const keep = (extra) => {
            const sp = new URLSearchParams();
            if (q) sp.set('q', q);
            if (sort === 'popular') sp.set('sort', 'popular');
            Object.entries(extra).forEach(([k, v]) => v && sp.set(k, v));
            const s = sp.toString();
            return 'quotes.html' + (s ? '?' + s : '');
        };
        const base = new URLSearchParams();
        if (q) base.set('q', q);
        if (category) base.set('category', category);
        if (sort === 'popular') base.set('sort', 'popular');
        const page = pageNo();

        $('#app').innerHTML = `<div class="wrap">
        <div class="page-head"><h1>الاقتباسات</h1><p>ابحث بكلمة من النص أو باسم القائل، أو اختر تصنيفاً.</p></div>
        <form method="GET" action="quotes.html" class="toolbar" role="search">
            ${category ? `<input type="hidden" name="category" value="${esc(category)}">` : ''}
            <input type="search" name="q" value="${esc(q)}" class="input" placeholder="ابحث في الاقتباسات…" aria-label="بحث">
            <select name="sort" class="input" aria-label="الترتيب" onchange="this.form.submit()">
                <option value="latest"${sort === 'latest' ? ' selected' : ''}>الأحدث</option>
                <option value="popular"${sort === 'popular' ? ' selected' : ''}>الأكثر حفظاً</option>
            </select>
            <button type="submit" class="btn btn-primary">بحث</button>
        </form>
        <div class="chips" style="margin-bottom:2rem">
            <a class="chip" href="${keep({})}"${!category ? ' aria-current="true"' : ''}>الكل</a>
            ${Object.entries(CATEGORIES).map(([k, label]) =>
                `<a class="chip" href="${keep({ category: k })}"${category === k ? ' aria-current="true"' : ''}>${label}</a>`).join('')}
        </div>
        ${list.length
            ? grid(slice(list, page)) + pager(list.length, page, base)
            : empty('ما وجدنا شيئاً', 'جرّب كلمة أخرى أو تصنيفاً مختلفاً، أو أضف أنت هذا الاقتباس.', '<a href="quotes.html" class="btn btn-ghost">عرض كل الاقتباسات</a>')}
        </div>${fab()}`;
    };

    pages.quote = () => {
        const quote = quoteById(params.get('id'));
        if (!quote) {
            setTitle('غير موجود');
            $('#app').innerHTML = `<div class="wrap"><div class="page-head"><h1>الاقتباس غير موجود</h1></div>${empty('ربما حُذف', 'ارجع لقائمة الاقتباسات وتصفّح غيره.', '<a href="quotes.html" class="btn btn-primary">كل الاقتباسات</a>')}</div>`;
            return;
        }
        setTitle(quote.text.slice(0, 40));
        const user = currentUser();
        const related = quotes().filter((x) => x.category === quote.category && x.id !== quote.id).sort(byNewest).slice(0, 2);

        $('#app').innerHTML = `<div class="wrap">
        <div class="page-head"><a href="quotes.html" class="text-link">→ كل الاقتباسات</a></div>
        <div style="max-width:46rem">
            ${card(quote, true)}
            <p class="hint" style="margin-top:1.4rem">أُضيف في ${fmtDate(quote.created)}</p>
            ${user && user.id === quote.userId ? `<div class="owner-actions">
                <a href="add.html?edit=${quote.id}" class="btn btn-ghost">تعديل</a>
                <button type="button" class="btn btn-danger" data-delete="${quote.id}">حذف</button>
            </div>` : ''}
        </div>
        ${related.length ? `<section class="section"><div class="section-row"><h2 class="section-title">من نفس التصنيف</h2></div>${grid(related)}</section>` : ''}
        </div>`;
    };

    pages.categories = () => {
        setTitle('التصنيفات');
        const all = quotes().sort(byNewest);
        $('#app').innerHTML = `<div class="wrap">
        <div class="page-head"><h1>التصنيفات</h1><p>اختر تصنيفاً لتصفّح اقتباساته.</p></div>
        <div class="cat-grid">${Object.entries(CATEGORIES).map(([k, label]) => {
            const inCat = all.filter((q) => q.category === k);
            const sample = inCat[0];
            return `<a href="quotes.html?category=${k}" class="cat-card">
                <span class="cat-name">${label}</span>
                <span class="cat-count">${countLabel(inCat.length)}</span>
                <span class="cat-sample">${sample ? esc(sample.text.length > 60 ? sample.text.slice(0, 60) + '…' : sample.text) : 'لا يوجد شيء هنا بعد.'}</span>
            </a>`;
        }).join('')}</div></div>`;
    };

    pages.favorites = () => {
        const user = requireAuth();
        if (!user) return;
        setTitle('مفضلتي');
        const ids = favsMap()[user.id] || [];
        const list = ids.map((id) => quoteById(id)).filter(Boolean);
        const page = pageNo();
        $('#app').innerHTML = `<div class="wrap">
        <div class="page-head"><h1>مفضلتي</h1><p>الاقتباسات التي حفظتها لترجع لها.</p></div>
        ${list.length ? grid(slice(list, page)) + pager(list.length, page, new URLSearchParams())
            : empty('مفضلتك فارغة', 'اضغط على القلب في أي اقتباس يعجبك وسيظهر هنا.', '<a href="quotes.html" class="btn btn-primary">تصفّح الاقتباسات</a>')}
        </div>`;
    };

    pages.mine = () => {
        const user = requireAuth();
        if (!user) return;
        setTitle('اقتباساتي');
        const list = quotes().filter((q) => q.userId === user.id).sort(byNewest);
        const page = pageNo();
        $('#app').innerHTML = `<div class="wrap">
        <div class="page-head"><h1>اقتباساتي</h1><p>ما أضفته أنت. افتح أي اقتباس لتعدّله أو تحذفه.</p></div>
        ${list.length ? grid(slice(list, page)) + pager(list.length, page, new URLSearchParams())
            : empty('ما أضفت شيئاً بعد', 'أول اقتباس يبدأ بجملة واحدة.', '<a href="add.html" class="btn btn-clay">أضف اقتباسك الأول</a>')}
        </div>`;
    };

    pages.add = () => {
        const user = requireAuth();
        if (!user) return;
        const editId = Number(params.get('edit')) || null;
        const editing = editId ? quoteById(editId) : null;
        if (editId && (!editing || editing.userId !== user.id)) {
            flash('ما تقدر تعدّل هذا الاقتباس.');
            return go('mine.html');
        }
        setTitle(editing ? 'تعديل الاقتباس' : 'أضف اقتباساً');

        $('#app').innerHTML = `<div class="wrap">
        <div class="page-head"><h1>${editing ? 'تعديل الاقتباس' : 'أضف اقتباساً'}</h1>
            ${editing ? '' : '<p>شيء قرأته وبقي في بالك؟ اكتبه هنا ليجده غيرك.</p>'}</div>
        <form id="quote-form" class="form-card" novalidate>
            <div class="field">
                <label for="text">نص الاقتباس <span class="counter" id="counter"></span></label>
                <textarea id="text" rows="5" maxlength="${TEXT_MAX}" class="input" placeholder="اكتب الاقتباس كما قرأته…">${esc(editing ? editing.text : '')}</textarea>
                <p class="error" data-error-for="text"></p>
            </div>
            <div class="field">
                <label for="author">من قاله؟ <small>(اختياري)</small></label>
                <input id="author" type="text" maxlength="80" class="input" placeholder="مثال: المتنبي" value="${esc(editing ? editing.author : '')}">
                <p class="error" data-error-for="author"></p>
            </div>
            <div class="field">
                <label for="category">التصنيف</label>
                <select id="category" class="input">${Object.entries(CATEGORIES).map(([k, label]) =>
                    `<option value="${k}"${(editing ? editing.category : 'wisdom') === k ? ' selected' : ''}>${label}</option>`).join('')}</select>
            </div>
            <div style="display:flex; gap:.7rem">
                <button type="submit" class="btn btn-primary btn-lg">${editing ? 'حفظ التعديل' : 'نشر الاقتباس'}</button>
                <a href="${editing ? 'quote.html?id=' + editing.id : 'quotes.html'}" class="btn btn-ghost btn-lg">إلغاء</a>
            </div>
        </form></div>`;

        const text = $('#text');
        const counter = $('#counter');
        const updateCounter = () => {
            counter.textContent = `${text.value.length} / ${TEXT_MAX}`;
            counter.classList.toggle('is-near', text.value.length > TEXT_MAX - 30);
        };
        text.addEventListener('input', updateCounter);
        updateCounter();

        $('#quote-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const data = { text: text.value.trim(), author: $('#author').value.trim(), category: $('#category').value };
            const okText = setError('text', data.text.length < TEXT_MIN ? `نص الاقتباس لازم يكون ${TEXT_MIN} أحرف على الأقل.` : '');
            const okAuthor = setError('author', data.author.length > 80 ? 'اسم القائل طويل.' : '');
            if (!okText || !okAuthor) return;
            data.userId = user.id;
            const id = saveQuote(editing ? { text: data.text, author: data.author, category: data.category } : data, editId);
            flash(editing ? 'تم حفظ التعديل.' : 'تمت إضافة اقتباسك. شكراً لمشاركتنا إياه.');
            go('quote.html?id=' + id);
        });
    };

    const authArt = `
        <div class="auth-art" aria-hidden="true">
            <svg viewBox="0 0 400 420" xmlns="http://www.w3.org/2000/svg">
                <rect x="14" y="14" width="372" height="392" rx="22" fill="#fcfaf5" stroke="#2b3733" stroke-width="2"/>
                <circle cx="276" cy="120" r="46" fill="#f1dfd3" stroke="#c07b5b" stroke-width="2.5"/>
                <path d="M14 300 C90 240 150 250 210 280 C270 310 330 250 386 270 L386 384 Q386 406 364 406 L36 406 Q14 406 14 384 Z" fill="#dde8e0" stroke="#466555" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M14 346 C80 310 140 322 200 340 C260 358 320 316 386 330" fill="none" stroke="#7a9a88" stroke-width="2.5" stroke-linecap="round"/>
                <text x="300" y="210" font-family="Amiri, serif" font-size="120" fill="#a3bdad">&#8221;</text>
                <path d="M60 150 H190 M60 176 H150 M60 202 H170" stroke="#2b3733" stroke-width="3" stroke-linecap="round" opacity=".5"/>
            </svg>
        </div>`;

    // الرابط بعد الدخول: نقبل فقط صفحات من نفس الموقع
    const safeNext = () => {
        const next = params.get('next') || '';
        return /^[\w\-]+\.html(\?[\w\-=&%.]*)?$/.test(next) ? next : 'index.html';
    };

    pages.login = () => {
        if (currentUser()) return go('index.html');
        setTitle('تسجيل الدخول');
        $('#app').innerHTML = `<div class="wrap"><div class="auth"><div>
            <h1>أهلاً بعودتك</h1>
            <p class="sub">ادخل لتصل إلى مفضلتك واقتباساتك.</p>
            <form id="login-form" novalidate>
                <div class="field">
                    <label for="email">البريد الإلكتروني</label>
                    <input id="email" type="email" class="input" autocomplete="email" dir="ltr" style="text-align:right">
                    <p class="error" data-error-for="email"></p>
                </div>
                <div class="field">
                    <label for="password">كلمة المرور</label>
                    <input id="password" type="password" class="input" autocomplete="current-password" dir="ltr" style="text-align:right">
                    <p class="error" data-error-for="password"></p>
                </div>
                <label class="check field"><input type="checkbox" id="remember" checked> ابقني مسجّلاً على هذا الجهاز</label>
                <button type="submit" class="btn btn-primary btn-lg btn-block">دخول</button>
                <p class="auth-switch">ما عندك حساب؟ <a href="signup.html" class="text-link">أنشئ واحداً</a></p>
            </form>
        </div>${authArt}</div></div>`;

        $('#login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = $('#email').value.trim().toLowerCase();
            const password = $('#password').value;
            const okE = setError('email', !email ? 'اكتب بريدك الإلكتروني.' : '');
            const okP = setError('password', !password ? 'اكتب كلمة المرور.' : '');
            if (!okE || !okP) return;

            const user = users().find((u) => u.email === email);
            const ok = user && (await hashPassword(password, user.salt)) === user.hash;
            if (!ok) return void setError('email', 'البريد أو كلمة المرور غير صحيحة.');

            startSession(user.id, $('#remember').checked);
            flash(`أهلاً بعودتك، ${user.name}.`);
            go(safeNext());
        });
    };

    pages.signup = () => {
        if (currentUser()) return go('index.html');
        setTitle('إنشاء حساب');
        $('#app').innerHTML = `<div class="wrap"><div class="auth"><div>
            <h1>حساب جديد</h1>
            <p class="sub">دقيقة واحدة وتبدأ بحفظ ما يعجبك.</p>
            <form id="signup-form" style="max-width:26rem" novalidate>
                <div class="field"><label for="name">الاسم</label>
                    <input id="name" type="text" class="input" maxlength="50" autocomplete="name">
                    <p class="error" data-error-for="name"></p></div>
                <div class="field"><label for="email">البريد الإلكتروني</label>
                    <input id="email" type="email" class="input" autocomplete="email" dir="ltr" style="text-align:right">
                    <p class="error" data-error-for="email"></p></div>
                <div class="field"><label for="password">كلمة المرور</label>
                    <input id="password" type="password" class="input" autocomplete="new-password" dir="ltr" style="text-align:right">
                    <p class="hint">8 أحرف على الأقل.</p>
                    <p class="error" data-error-for="password"></p></div>
                <div class="field"><label for="confirm">أعد كتابة كلمة المرور</label>
                    <input id="confirm" type="password" class="input" autocomplete="new-password" dir="ltr" style="text-align:right">
                    <p class="error" data-error-for="confirm"></p></div>
                <button type="submit" class="btn btn-primary btn-lg btn-block">إنشاء الحساب</button>
                <p class="auth-switch">عندك حساب؟ <a href="login.html" class="text-link">سجّل دخولك</a></p>
            </form>
        </div>${authArt}</div></div>`;

        $('#signup-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = $('#name').value.trim();
            const email = $('#email').value.trim().toLowerCase();
            const password = $('#password').value;
            const emailTaken = users().some((u) => u.email === email);
            const checks = [
                setError('name', name.length < 2 ? 'اكتب اسمك (حرفان على الأقل).' : ''),
                setError('email', !/^\S+@\S+\.\S+$/.test(email) ? 'اكتب بريداً إلكترونياً صحيحاً، مثل name@example.com' : emailTaken ? 'هذا البريد مستخدم من قبل.' : ''),
                setError('password', password.length < 8 ? 'كلمة المرور لازم تكون 8 أحرف على الأقل.' : ''),
                setError('confirm', $('#confirm').value !== password ? 'تأكيد كلمة المرور غير مطابق.' : ''),
            ];
            if (checks.includes(false)) return;

            const user = await createUser(name, email, password);
            startSession(user.id, true);
            flash('تم إنشاء حسابك. حيّاك الله في مقتبس.');
            go('index.html');
        });
    };

    /* ---------- أحداث عامة (تعمل على كل الصفحات) ---------- */
    document.addEventListener('click', async (e) => {
        const nav = e.target.closest('[data-nav-toggle]');
        if (nav) {
            const open = $('[data-nav]').classList.toggle('is-open');
            nav.setAttribute('aria-expanded', String(open));
            return;
        }

        if (e.target.closest('[data-logout]')) {
            endSession();
            flash('تم تسجيل الخروج. نراك قريباً.');
            return go('index.html');
        }

        const favBtn = e.target.closest('[data-fav]');
        if (favBtn) {
            const user = currentUser();
            if (!user) return go('login.html?next=' + encodeURIComponent(here()));
            const id = Number(favBtn.dataset.fav);
            const now = toggleFav(user.id, id);
            // نحدّث كل أزرار نفس الاقتباس في الصفحة
            document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => {
                b.classList.toggle('is-fav', now);
                b.setAttribute('aria-pressed', String(now));
                b.title = now ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة';
                $('[data-count]', b).textContent = favCount(id);
            });
            if (document.body.dataset.page === 'favorites' && !now) pages.favorites();
            return;
        }

        const copyBtn = e.target.closest('[data-copy]');
        if (copyBtn) {
            const label = $('[data-copy-label]', copyBtn);
            try {
                await navigator.clipboard.writeText(copyBtn.dataset.copy);
                const old = label.textContent;
                label.textContent = 'تم النسخ';
                setTimeout(() => (label.textContent = old), 1600);
            } catch (err) {
                window.prompt('انسخ الاقتباس من هنا:', copyBtn.dataset.copy);
            }
            return;
        }

        const delBtn = e.target.closest('[data-delete]');
        if (delBtn && confirm('هل تريد حذف هذا الاقتباس نهائياً؟')) {
            deleteQuote(Number(delBtn.dataset.delete));
            flash('تم حذف الاقتباس.');
            go('mine.html');
        }
    });

    /* ---------- التشغيل ---------- */
    (async () => {
        await seedIfEmpty();
        const page = document.body.dataset.page;
        renderHeader(page);
        showFlash();
        if (pages[page]) pages[page]();
    })();
})();
