// Shared UI + motion for the modern Al Ahram designs
(function () {
  const D = window.AHRAM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (n) => n.toLocaleString('en-US');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cart = 2;

  /* ---------------- Header / footer ---------------- */
  const NAV = [
    ['home.html', 'الرئيسية', 'home', 'home'],
    ['catalog.html#cameras', 'الكاميرات والعدسات', 'photo_camera', 'cameras'],
    ['catalog.html#audio', 'الصوتيات', 'mic', 'audio'],
    ['catalog.html#lighting', 'الإضاءة', 'lightbulb', 'lighting'],
    ['catalog.html#support', 'الترايبود والمثبتات', 'videocam', 'support'],
    ['catalog.html#mobile', 'مستلزمات الموبايل', 'smartphone', 'mobile'],
  ];
  // `active` may be a nav index or a section key such as 'audio' / 'offers'
  const isActive = (active, i, key) => active === i || active === key;

  // Slide-in menu for phones: every section in one list
  function drawer(active) {
    return `
    <div id="menuBackdrop" class="fixed inset-0 z-[90] bg-ink/50 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-500"></div>
    <aside id="menuDrawer" class="fixed inset-y-0 start-0 z-[91] w-[86%] max-w-sm bg-white shadow-lift translate-x-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] flex flex-col" aria-label="القائمة" aria-hidden="true">
      <div class="flex items-center justify-between px-5 h-[72px] border-b border-line">
        <a href="home.html" class="flex items-center gap-3">
          <img src="${D.logo}" alt="" class="w-11 h-11 rounded-full object-cover ring-2 ring-line"/>
          <span class="font-display font-extrabold text-[17px]">الأهرام</span>
        </a>
        <button id="menuClose" class="w-10 h-10 rounded-xl bg-mist grid place-items-center press" aria-label="إغلاق القائمة"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div class="p-5 overflow-y-auto flex-1 space-y-5">
        <label class="flex items-center gap-3 h-12 px-4 rounded-2xl bg-mist focus-within:bg-white focus-within:ring-4 focus-within:ring-brand/10 transition">
          <span class="material-symbols-outlined text-muted">search</span>
          <input id="menuSearch" class="flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none" placeholder="ابحث عن كاميرا، مايك، إضاءة..."/>
        </label>
        <nav class="grid gap-1">
          ${NAV.map(([h, t, ic, k], i) => `<a href="${h}" class="menu-item flex items-center gap-3 h-14 px-3 rounded-2xl font-semibold ${isActive(active, i, k) ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-mist'} transition" style="--d:${80 + i * 50}ms">
            <span class="w-10 h-10 rounded-xl ${isActive(active, i, k) ? 'bg-brand text-white' : 'bg-mist text-brand'} grid place-items-center"><span class="material-symbols-outlined text-[21px]">${ic}</span></span>
            <span class="flex-1">${t}</span><span class="material-symbols-outlined text-muted text-[20px]">chevron_left</span></a>`).join('')}
          <a href="catalog.html#offers" class="menu-item flex items-center gap-3 h-14 px-3 rounded-2xl font-semibold text-rose-600 ${active === 'offers' ? 'bg-rose-50' : ''} hover:bg-rose-50 transition" style="--d:${80 + NAV.length * 50}ms">
            <span class="w-10 h-10 rounded-xl bg-rose-50 grid place-items-center"><span class="material-symbols-outlined icon-fill text-[21px]">local_fire_department</span></span>
            <span class="flex-1">العروض الخاصة</span><span class="material-symbols-outlined text-[20px]">chevron_left</span></a>
        </nav>
      </div>
      <div class="p-5 border-t border-line space-y-3">
        <a href="${D.wa}" target="_blank" class="h-12 rounded-2xl bg-wa text-white font-bold flex items-center justify-center gap-2 press"><span class="material-symbols-outlined icon-fill">chat</span>اطلب عبر واتساب</a>
        <p class="text-xs text-muted text-center">معرض الخليل — واد الهرية · <span class="num" dir="ltr">${D.phone}</span></p>
      </div>
    </aside>`;
  }

  function header(active) {
    return `
    <div class="scroll-progress" id="scrollProgress"></div>
    <header class="site-header fixed top-0 inset-x-0 z-50" id="siteHeader">
      <div class="bg-ink text-white/70 text-[12px]">
        <div class="max-w-7xl mx-auto px-5 lg:px-10 h-9 flex items-center justify-between gap-4">
          <div class="flex items-center gap-2 overflow-hidden whitespace-nowrap">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot text-emerald-400"></span>
            <span>توصيل سريع لجميع مناطق الضفة الغربية والقدس خلال 24-48 ساعة</span>
            <span class="hidden md:inline text-white/25">•</span>
            <span class="hidden md:inline">معرض الخليل — واد الهرية</span>
          </div>
          <div class="flex items-center gap-4 shrink-0">
            <a href="tel:${D.phone}" class="hidden sm:inline num hover:text-white transition" dir="ltr">${D.phone}</a>
            <span class="text-white/25">|</span>
            <button class="font-latin font-semibold hover:text-white transition">EN</button>
          </div>
        </div>
      </div>
      <div class="bar bg-white/95 backdrop-blur-xl border-b border-line/70">
        <div class="max-w-7xl mx-auto px-5 lg:px-10 h-[72px] flex items-center gap-3 md:gap-6">
          <button id="menuBtn" class="lg:hidden w-11 h-11 -ms-1 rounded-2xl grid place-items-center hover:bg-mist transition press shrink-0" aria-label="فتح القائمة" aria-expanded="false"><span class="material-symbols-outlined text-[26px]">menu</span></button>
          <a href="home.html" class="flex items-center gap-3 shrink-0 group">
            <img src="${D.logo}" alt="شعار الأهرام" class="w-12 h-12 rounded-full object-cover ring-2 ring-line shadow-soft transition-transform duration-700 group-hover:rotate-[-10deg] group-hover:scale-105"/>
            <span class="leading-tight">
              <span class="block font-display font-extrabold text-[17px] text-ink">الأهرام</span>
              <span class="block font-latin text-[10px] tracking-[.22em] text-muted">AL AHRAM STORE</span>
            </span>
          </a>
          <div class="flex-1 max-w-xl mx-auto hidden md:block">
            <label class="group relative flex items-center">
              <span class="material-symbols-outlined absolute start-4 text-muted text-[20px] transition group-focus-within:text-brand">search</span>
              <input type="text" placeholder="ابحث عن كاميرا، عدسة، مايك، إضاءة..." class="w-full h-12 ps-12 pe-24 rounded-2xl bg-mist border border-transparent text-sm text-ink placeholder:text-muted focus:outline-none focus:bg-white focus:border-brand/40 focus:ring-4 focus:ring-brand/10 transition-all duration-300"/>
              <kbd class="absolute end-3 font-latin text-[11px] text-muted bg-white border border-line rounded-lg px-2 py-1">Ctrl K</kbd>
            </label>
          </div>
          <div class="flex items-center gap-2 ms-auto md:ms-0">
            <a href="${D.wa}" target="_blank" class="hidden lg:inline-flex items-center gap-2 h-11 px-4 rounded-2xl text-wa bg-emerald-50 hover:bg-wa hover:text-white text-[13px] font-semibold transition-all duration-300 press">
              <span class="material-symbols-outlined text-[19px]">forum</span><span>استشارة سريعة</span>
            </a>
            <button class="w-11 h-11 rounded-2xl grid place-items-center hover:bg-mist transition press" aria-label="المفضلة"><span class="material-symbols-outlined text-[22px]">favorite</span></button>
            <button id="cartBtn" class="relative w-11 h-11 rounded-2xl grid place-items-center bg-ink text-white hover:bg-brand transition press" aria-label="السلة">
              <span class="material-symbols-outlined text-[22px]">shopping_bag</span>
              <span id="cartCount" class="absolute -top-1.5 -start-1.5 min-w-[20px] h-5 px-1 rounded-full bg-brand ring-2 ring-white text-[11px] font-bold num grid place-items-center">${cart}</span>
            </button>
          </div>
        </div>
        <nav class="nav-fade max-w-7xl mx-auto px-5 lg:px-10 h-12 flex items-center gap-7 text-[13px] font-semibold text-muted overflow-x-auto no-scrollbar whitespace-nowrap">
          ${NAV.map(([h, t, ic, k], i) => `<a href="${h}" class="nav-link hover:text-ink transition ${isActive(active, i, k) ? 'is-active text-ink' : ''}">${t}</a>`).join('')}
          <a href="catalog.html#offers" class="nav-link inline-flex items-center gap-1.5 text-rose-600 ${active === 'offers' ? 'is-active' : ''}"><span class="material-symbols-outlined icon-fill text-[16px]">local_fire_department</span>العروض الخاصة</a>
        </nav>
      </div>
    </header>
    <div class="toast-wrap" id="toasts"></div>
    ${drawer(active)}`;
  }

  function setupMenu() {
    const btn = $('#menuBtn'), dr = $('#menuDrawer'), bd = $('#menuBackdrop'); if (!btn || !dr) return;
    const set = (open) => {
      dr.classList.toggle('translate-x-full', !open); dr.classList.toggle('is-open', open);
      bd.classList.toggle('opacity-0', !open); bd.classList.toggle('pointer-events-none', !open);
      dr.setAttribute('aria-hidden', String(!open)); btn.setAttribute('aria-expanded', String(open));
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => $('#menuClose').focus(), 350); else btn.focus();
    };
    btn.addEventListener('click', () => set(true));
    $('#menuClose').addEventListener('click', () => set(false));
    bd.addEventListener('click', () => set(false));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && dr.classList.contains('is-open')) set(false); });
  }

  function footer() {
    return `
    <footer class="relative bg-ink text-white/70 mt-24 overflow-hidden noise">
      <div class="aurora opacity-40"><i></i><i></i></div>
      <div class="relative max-w-7xl mx-auto px-5 lg:px-10 pt-20 pb-10">
        <div class="grid lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          <div class="lg:col-span-5 space-y-6" data-reveal>
            <div class="flex items-center gap-3">
              <img src="${D.logo}" alt="شعار الأهرام" class="w-14 h-14 rounded-full object-cover ring-2 ring-white/15"/>
              <span class="font-display font-extrabold text-xl text-white">الأهرام لمستلزمات التصوير والموبايل</span>
            </div>
            <p class="text-sm leading-7 max-w-md">الوجهة الأولى المعتمدة لعتاد التصوير السينمائي والفوتوغرافي في فلسطين. وكلاء وموزعون لأحدث الكاميرات والمايكات وحلول الإضاءة لصناع المحتوى.</p>
            <form class="flex items-center gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10 max-w-md focus-within:border-brand/60 transition" onsubmit="event.preventDefault();AhramUI.toast('تم الاشتراك بنجاح 🎉','ستصلك أحدث العروض أولاً بأول')">
              <input class="flex-1 bg-transparent px-3 text-sm text-white placeholder:text-white/40 focus:outline-none" placeholder="بريدك لتصلك العروض الحصرية"/>
              <button class="h-11 px-5 rounded-xl bg-brand text-white text-sm font-bold btn-shine press">اشترك</button>
            </form>
          </div>
          <div class="lg:col-span-2 space-y-4" data-reveal style="--d:100ms">
            <h4 class="text-white font-bold text-sm">الأقسام</h4>
            <ul class="space-y-3 text-sm">${[['كاميرات ميرورليس', 'cameras'], ['العدسات والملحقات', 'cameras'], ['ميكروفونات صناع المحتوى', 'audio'], ['إضاءات الاستوديو', 'lighting'], ['الجيمبل والمثبتات', 'support']].map(([t, k]) => `<li><a href="catalog.html#${k}" class="hover:text-white hover:ps-1 transition-all">${t}</a></li>`).join('')}</ul>
          </div>
          <div class="lg:col-span-2 space-y-4" data-reveal style="--d:200ms">
            <h4 class="text-white font-bold text-sm">خدمة الزبائن</h4>
            <ul class="space-y-3 text-sm">${['سياسة التوصيل', 'الضمان والصيانة', 'الشراء بالتقسيط', 'فروع الأهرام', 'عروض المؤسسات'].map((t) => `<li><a href="#" class="hover:text-white hover:ps-1 transition-all">${t}</a></li>`).join('')}</ul>
          </div>
          <div class="lg:col-span-3 space-y-4" data-reveal style="--d:300ms">
            <h4 class="text-white font-bold text-sm">زورونا</h4>
            <p class="text-sm leading-7 flex gap-2"><span class="material-symbols-outlined text-cyanx text-[20px]">location_on</span>الخليل — واد الهرية — مصنع نيروخ — مقابل مسجد صحابة رسول الله</p>
            <p class="text-sm flex gap-2 num" dir="ltr"><span class="material-symbols-outlined text-cyanx text-[20px]">call</span>+972 56-823-4539 · +972 59-937-2826</p>
            <div class="flex gap-2 pt-2">${['₪ نقداً', 'Visa / MC', 'PalPay'].map((t) => `<span class="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] font-semibold text-white/80">${t}</span>`).join('')}</div>
          </div>
        </div>
        <div class="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>© 2026 الأهرام لمستلزمات التصوير والموبايل. جميع الحقوق محفوظة.</p>
          <div class="flex gap-6"><a href="#" class="hover:text-white transition">الشروط والأحكام</a><a href="#" class="hover:text-white transition">سياسة الخصوصية</a></div>
        </div>
      </div>
      <div class="relative font-display font-black text-[18vw] leading-none text-center text-white/[.03] select-none -mb-[4vw]">AL AHRAM</div>
    </footer>
    <a href="${D.wa}" target="_blank" class="wa-ring fixed bottom-6 end-6 z-40 w-14 h-14 rounded-full bg-wa text-white grid place-items-center shadow-lg press isolate" aria-label="واتساب">
      <span class="material-symbols-outlined icon-fill text-[26px]">chat</span>
    </a>`;
  }

  /* ---------------- Product card ---------------- */
  const tone = { brand: 'bg-brand text-white', dark: 'bg-ink text-white', green: 'bg-emerald-500 text-white' };
  function card(p, i = 0, opts = {}) {
    return `
    <article class="p-card group relative bg-white rounded-3xl border border-line p-3 flex flex-col ${opts.enter ? 'enter' : ''}" ${opts.enter ? '' : 'data-reveal'} style="--d:${(i % 4) * 90}ms" data-tilt>
      <div class="p-shine rounded-3xl"></div>
      <div class="relative block rounded-2xl bg-mist overflow-hidden aspect-[4/3.4]">
        <img src="${p.img}" alt="${p.name}" loading="lazy" class="p-img w-full h-full ${p.fit === 'contain' ? 'object-contain bg-white' : 'object-cover'}"/>
        <a href="product.html" class="absolute inset-0" aria-label="${p.short}"></a>
        ${p.badge ? `<span class="absolute top-3 start-3 px-2.5 py-1 rounded-full text-[11px] font-bold ${tone[p.badgeTone]}">${p.badge}</span>` : `<span class="absolute top-3 start-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/90 backdrop-blur text-emerald-600 inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>متوفر</span>`}
        <button class="absolute top-3 end-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur grid place-items-center text-ink hover:text-rose-500 transition press" data-fav aria-label="مفضلة"><span class="material-symbols-outlined text-[19px]">favorite</span></button>
        <div class="p-quick absolute inset-x-3 bottom-3 flex gap-2">
          <a href="product.html" class="flex-1 h-10 rounded-xl bg-white/90 backdrop-blur text-ink text-xs font-bold grid place-items-center hover:bg-white">عرض سريع</a>
          <a href="${D.wa}" target="_blank" onclick="event.stopPropagation()" class="w-10 h-10 rounded-xl bg-wa text-white grid place-items-center"><span class="material-symbols-outlined text-[19px]">chat</span></a>
        </div>
      </div>
      <div class="px-2 pt-4 pb-1 flex-1 flex flex-col">
        <div class="flex items-center justify-between text-[11px]">
          <span class="font-latin font-bold tracking-[.14em] uppercase text-brand">${p.brand}</span>
          <span class="inline-flex items-center gap-0.5 text-amber-500 num font-semibold"><span class="material-symbols-outlined icon-fill text-[14px]">star</span>${p.rating.toFixed(1)}</span>
        </div>
        <h3 class="mt-1.5 text-[15px] font-bold text-ink leading-snug line-clamp-1">${p.short}</h3>
        ${opts.tags !== false ? `<div class="mt-2 flex flex-wrap gap-1.5">${p.tags.map((t) => `<span class="text-[11px] text-muted bg-mist rounded-md px-2 py-0.5">${t}</span>`).join('')}</div>` : ''}
        <div class="mt-auto pt-4 flex items-end justify-between gap-2">
          ${p.price == null ? `
          <div class="leading-tight"><span class="block text-[11px] text-muted">السعر</span><span class="text-[15px] font-bold text-ink">عند الطلب</span></div>
          <a href="${D.wa}" target="_blank" class="h-11 px-4 rounded-2xl bg-wa text-white text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-emerald-700 transition-colors btn-shine press">
            <span class="material-symbols-outlined icon-fill text-[18px]">chat</span><span>اسأل عن السعر</span>
          </a>` : `
          <div class="leading-none">
            ${p.old ? `<span class="block num text-[12px] text-muted line-through mb-1">${fmt(p.old)} ₪</span>` : ''}
            <span class="num text-xl font-extrabold text-ink">${fmt(p.price)}</span> <span class="text-sm font-bold text-ink">₪</span>
          </div>
          <button data-add="${p.id}" class="h-11 ps-4 pe-3 rounded-2xl bg-ink text-white text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-brand transition-colors btn-shine press">
            <span>أضف</span><span class="material-symbols-outlined text-[19px]">add_shopping_cart</span>
          </button>`}
        </div>
      </div>
    </article>`;
  }

  /* ---------------- Motion ---------------- */
  let io;
  function observeReveal(root = document) {
    if (!io) {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); countUp(e.target); } }), { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    }
    $$('[data-reveal], .split, [data-count]', root).forEach((el) => io.observe(el));
  }

  function splitWords() {
    $$('.split').forEach((el) => {
      if (el.dataset.done) return; el.dataset.done = 1;
      const base = +(el.dataset.delay || 0);
      let i = 0;
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((w) => {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
              const o = document.createElement('span'); o.className = 'w';
              const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--d', base + i++ * 70 + 'ms');
              o.appendChild(s); frag.appendChild(o);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(el);
    });
  }

  function countUp(el) {
    const targets = el.matches('[data-count]') ? [el] : $$('[data-count]', el);
    targets.forEach((t) => {
      if (t.dataset.counted) return; t.dataset.counted = 1;
      const end = +t.dataset.count, dur = 1600, t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / dur); const v = Math.round(end * (1 - Math.pow(1 - k, 4))); t.textContent = fmt(v) + (t.dataset.suffix || ''); if (k < 1) requestAnimationFrame(step); };
      reduce ? (t.textContent = fmt(end) + (t.dataset.suffix || '')) : requestAnimationFrame(step);
    });
  }

  function tilt(root = document) {
    if (reduce || matchMedia('(hover: none)').matches) return;
    $$('[data-tilt]', root).forEach((el) => {
      if (el.dataset.tiltOn) return; el.dataset.tiltOn = 1;
      const max = +(el.dataset.tilt || 6);
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateY(-6px)`;
        el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  function magnetic() {
    if (reduce || matchMedia('(hover: none)').matches) return;
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  function parallax() {
    const els = $$('[data-parallax]'); if (!els.length || reduce) return;
    const run = () => { const y = scrollY; els.forEach((el) => { el.style.transform = `translate3d(0, ${y * +el.dataset.parallax}px, 0)`; }); };
    addEventListener('scroll', () => requestAnimationFrame(run), { passive: true }); run();
  }

  function headerScroll() {
    const h = $('#siteHeader'), bar = $('#scrollProgress'); if (!h) return;
    let last = 0;
    const run = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      h.classList.toggle('is-scrolled', y > 10);
      h.classList.toggle('is-hidden', y > 400 && y > last);
      last = y;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    };
    addEventListener('scroll', () => requestAnimationFrame(run), { passive: true }); run();
  }

  /* ---------------- Cart + toast ---------------- */
  function toast(title, sub, img) {
    const wrap = $('#toasts'); if (!wrap) return;
    const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = `${img ? `<img src="${img}" class="w-11 h-11 rounded-xl object-cover"/>` : `<span class="w-11 h-11 rounded-xl bg-brand grid place-items-center"><span class="material-symbols-outlined">check</span></span>`}
      <div class="flex-1"><p class="text-sm font-bold">${title}</p>${sub ? `<p class="text-xs text-white/60 mt-0.5">${sub}</p>` : ''}</div>
      <a href="#" class="text-xs font-bold text-cyanx">عرض السلة</a>`;
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 2800);
  }

  function addToCart(btn, id, qty = 1) {
    const p = D.products.find((x) => x.id === id) || D.products[0];
    const target = $('#cartBtn') || $('[data-cart-target]');
    const host = btn.closest('article, [data-fly-from]');
    const img = host && $('img', host);
    if (img && target && !reduce) {
      const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
      const f = img.cloneNode(); f.className = 'fly-img';
      Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
      document.body.appendChild(f);
      requestAnimationFrame(() => {
        const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
        f.style.transform = `translate(${dx}px, ${dy}px) scale(${24 / a.width})`; f.style.opacity = '.4'; f.style.borderRadius = '50%';
      });
      setTimeout(() => { f.remove(); bumpCart(qty); }, 850);
    } else bumpCart(qty);
    const label = btn.innerHTML; btn.innerHTML = `<span class="material-symbols-outlined text-[19px]">check</span><span>تمت</span>`; btn.classList.add('!bg-emerald-600');
    setTimeout(() => { btn.innerHTML = label; btn.classList.remove('!bg-emerald-600'); }, 1600);
    setTimeout(() => toast('أُضيف إلى السلة', p.short + ' · ' + fmt(p.price) + ' ₪', p.img), 500);
  }
  function bumpCart(qty) {
    cart += qty;
    $$('#cartCount, [data-cart-count]').forEach((c) => { c.textContent = cart; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); });
    const b = $('#cartBtn .material-symbols-outlined') || $('[data-cart-target] .material-symbols-outlined');
    if (b) { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); }
  }

  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); addToCart(add, add.dataset.add, +(add.dataset.qty || 1)); return; }
    const fav = e.target.closest('[data-fav]');
    if (fav) { e.preventDefault(); const i = $('.material-symbols-outlined', fav); const on = i.classList.toggle('icon-fill'); fav.classList.toggle('!text-rose-500', on); i.classList.remove('bump'); void i.offsetWidth; i.classList.add('bump'); }
  });

  /* ---------------- Boot ---------------- */
  function init({ active = -1, chrome = true } = {}) {
    if (chrome) {
      const h = $('#site-header'); if (h) h.outerHTML = header(active);
      const f = $('#site-footer'); if (f) f.outerHTML = footer();
    }
    splitWords(); observeReveal(); tilt(); magnetic(); parallax(); headerScroll(); setupMenu();
    addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); const i = $('#siteHeader input'); i && i.focus(); } });
  }

  window.AhramUI = { init, card, observeReveal, tilt, toast, fmt, data: D };
})();
