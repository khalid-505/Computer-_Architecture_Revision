/* ============================================================
   Main App Controller — CompArch Mastery
   Themes • Routing • Progress • Focus Heatmap • Hex Decoder •
   Flashcards • Printable Cheat Sheet • Global Search (Ctrl+K)
   Created by KH3LΞD ⚡
   ============================================================ */
window.App = (function () {
  const THEMES = [
    { id: 'midnight', name: 'ليلي مريح (Midnight)', swatch: '#0f172a' },
    { id: 'paper',    name: 'صباحي دافئ (Paper)',   swatch: '#f5f1e8' },
    { id: 'emerald',  name: 'زمردي هادئ (Emerald)', swatch: '#0d2623' },
    { id: 'twilight', name: 'بنفسجي ناعم (Twilight)', swatch: '#1e193b' }
  ];

  const VIEW_TITLES = {
    dashboard: 'لوحة التحكم الرئيسية',
    focus: 'خريطة تركيز الدكتورة (تحليل الامتحانات)',
    ch1: 'Chapter 1: RTL & Microoperations',
    ch2: 'Chapter 2: Basic Computer Design',
    ch3: 'Chapter 3: Programming & Assembler',
    ch4: 'Chapter 4: Memory Organization',
    simulator: 'معمل المحاكاة و Assembly',
    decoder: 'فك تشفير أوامر 16-bit (Hex/Binary)',
    mindmaps: 'الخرائط الذهنية التفاعلية',
    exams: 'بنك الامتحانات الحقيقية (8 امتحانات)',
    flashcards: 'بطاقات المراجعة السريعة',
    cheatsheet: 'ورقة ليلة الامتحان (جاهزة للطباعة)'
  };

  let currentView = 'dashboard';
  let fcIndex = 0;
  let fcFlipped = false;
  let fcFilter = 'All';

  const STORE_KEY = 'comparch_mastery_v1';
  let progress = loadProgress();

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY)) || { completedChapters: [], masteredCards: [], theme: 'midnight' };
    } catch { return { completedChapters: [], masteredCards: [], theme: 'midnight' }; }
  }
  function saveProgress() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch {}
    updateProgressUI();
  }

  function init() {
    applyTheme(progress.theme || 'midnight');
    buildThemeMenus();
    bindGlobalEvents();
    const totalQ = (window.EXAMS_DATA || []).reduce((s, e) => s + e.questions.length, 0);
    const lqc = document.getElementById('landing-q-count');
    if (lqc) lqc.textContent = totalQ;
    const neb = document.getElementById('nav-exams-badge');
    if (neb) neb.textContent = (window.EXAMS_DATA || []).length;
    updateProgressUI();
  }

  function applyTheme(id) {
    document.documentElement.setAttribute('data-theme', id);
    progress.theme = id;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch {}
    document.querySelectorAll('.theme-option').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeId === id);
    });
  }

  function buildThemeMenus() {
    document.querySelectorAll('[data-theme-menu]').forEach(menu => {
      menu.innerHTML = THEMES.map(t => `
        <button class="theme-option ${progress.theme===t.id?'active':''}" data-theme-id="${t.id}" onclick="App.setTheme('${t.id}')" type="button">
          <span class="theme-swatch" style="background:${t.swatch}"></span>
          <span>${t.name}</span>
        </button>`).join('');
    });
  }

  function bindGlobalEvents() {
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = btn.nextElementSibling;
        const wasHidden = menu.classList.contains('hidden');
        document.querySelectorAll('[data-theme-menu]').forEach(m => m.classList.add('hidden'));
        if (wasHidden) menu.classList.remove('hidden');
      });
    });
    document.addEventListener('click', () => {
      document.querySelectorAll('[data-theme-menu]').forEach(m => m.classList.add('hidden'));
    });
    document.querySelectorAll('#sidebar-nav .nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate(btn.dataset.view);
        toggleSidebar(false);
      });
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); openSearch();
      } else if (e.key === 'Escape') {
        closeSearch(); closeNoteModal();
      }
    });
  }

  function updateProgressUI() {
    const chCount = progress.completedChapters.length;
    const fcCount = progress.masteredCards.length;
    const totalFc = (window.FLASHCARDS_DATA || []).length || 1;
    const pct = Math.min(100, Math.round(((chCount / 4) * 55) + ((fcCount / totalFc) * 45)));
    const pctEl = document.getElementById('sidebar-progress-pct');
    const fillEl = document.getElementById('sidebar-progress-fill');
    const subEl = document.getElementById('sidebar-progress-sub');
    if (pctEl) pctEl.textContent = pct + '%';
    if (fillEl) fillEl.style.width = pct + '%';
    if (subEl) subEl.textContent = `${chCount}/4 شابتر مكتمل • ${fcCount}/${totalFc} بطاقة محفوظة`;
  }

  function enterPlatform(view = 'dashboard') {
    document.getElementById('landing-page').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    navigate(view === 'chapters' ? 'ch1' : view);
  }

  function showLanding() {
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('landing-page').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleSidebar(open) {
    document.getElementById('sidebar').classList.toggle('mobile-open', open);
    document.getElementById('sidebar-backdrop').classList.toggle('show', open);
    const cb = document.getElementById('sidebar-close-btn');
    if (cb) cb.style.display = open ? 'inline-flex' : 'none';
  }

  function navigate(view, opts) {
    currentView = view;
    document.querySelectorAll('#sidebar-nav .nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    document.getElementById('page-crumb').textContent = VIEW_TITLES[view] || view;
    const mc = document.getElementById('main-content');
    mc.className = 'content-container view-section';
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (view === 'dashboard') renderDashboard(mc);
    else if (view === 'focus') renderFocusMap(mc);
    else if (['ch1','ch2','ch3','ch4'].includes(view)) renderChapter(mc, view);
    else if (view === 'simulator') window.Simulator.render(mc, opts && opts.preset);
    else if (view === 'decoder') renderDecoder(mc);
    else if (view === 'mindmaps') window.MindMapsUI.render(mc);
    else if (view === 'exams') window.ExamsUI.render(mc, opts && opts.examId);
    else if (view === 'flashcards') renderFlashcards(mc);
    else if (view === 'cheatsheet') renderCheatSheet(mc);
  }

  /* ---------------- DASHBOARD ---------------- */
  function renderDashboard(mc) {
    const exams = window.EXAMS_DATA || [];
    const totalQ = exams.reduce((s, e) => s + e.questions.length, 0);
    const chDone = progress.completedChapters.length;
    mc.innerHTML = `
      <div class="page-header">
        <div>
          <h1>أهلاً بيك في منصة احتراف معمارية الحاسوب 🚀</h1>
          <p>خطة مذاكرة سريعة وذكية عشان تفهم الرسومات وتتقن الـ Assembly وتدخل تقفل الامتحان!</p>
        </div>
        <button class="btn btn-primary" onclick="App.navigate('focus')">🔥 ابدأ بخريطة تركيز الدكتورة</button>
      </div>

      <div class="grid-4 mb-3">
        <div class="card" style="margin:0"><div class="muted" style="font-size:0.82rem">الشباتر المكتملة</div><div class="mono accent" style="font-size:2rem;font-weight:900">${chDone} / 4</div></div>
        <div class="card" style="margin:0"><div class="muted" style="font-size:0.82rem">امتحانات حقيقية</div><div class="mono success" style="font-size:2rem;font-weight:900">${exams.length}</div></div>
        <div class="card" style="margin:0"><div class="muted" style="font-size:0.82rem">أسئلة مترجمة ومحلولة</div><div class="mono warning" style="font-size:2rem;font-weight:900">${totalQ}</div></div>
        <div class="card" style="margin:0"><div class="muted" style="font-size:0.82rem">بطاقات محفوظة</div><div class="mono" style="font-size:2rem;font-weight:900;color:var(--accent-2)">${progress.masteredCards.length}/${FLASHCARDS_DATA.length}</div></div>
      </div>

      <div class="card">
        <h3 class="card-title">🗺️ خطة المذاكرة الموصى بها لليلة الامتحان (4 شباتر كاملة)</h3>
        <div class="grid-4 mt-2">
          <div class="quick-portal" onclick="App.navigate('ch1')"><div class="quick-portal-icon">1️⃣</div><h3>Ch 1: RTL &amp; Circuits</h3><p>ارسم واتحكم في Adder-Subtractor و Arithmetic Circuit و Bus MUX و Shift Overflow.</p></div>
          <div class="quick-portal" onclick="App.navigate('ch2')"><div class="quick-portal-icon">2️⃣</div><h3>Ch 2: Basic Computer</h3><p>أعلى وزن (50%): تصنيف Hex، أحجام المسجلات، دورة T0–T5، ومعادلات AR/PC.</p></div>
          <div class="quick-portal" onclick="App.navigate('ch3')"><div class="quick-portal-icon">3️⃣</div><h3>Ch 3: Assembly</h3><p>المقالي بـ 10 درجات: Symbol Table، ترجمة Hex، وكتابة A−B+2C و Loops.</p></div>
          <div class="quick-portal" onclick="App.navigate('ch4')"><div class="quick-portal-icon">4️⃣</div><h3>Ch 4: Memory Org.</h3><p>RAM/ROM، الهرم الذاكري، 8 أوضاع عنونة، Cache Mapping و AMAT.</p></div>
        </div>
      </div>

      <div class="grid-2 mt-3">
        <div class="card" style="margin:0">
          <h3 class="card-title">⚡ أدوات سريعة هتنجدك في المذاكرة</h3>
          <div class="flex flex-wrap gap-2 mt-2">
            <button class="btn btn-sm btn-primary" onclick="App.navigate('simulator')">🧪 معمل Assembly الكامل</button>
            <button class="btn btn-sm btn-success" onclick="App.navigate('decoder')">🔎 فك تشفير أي Hex فورياً</button>
            <button class="btn btn-sm btn-warning" onclick="App.navigate('cheatsheet')">📄 ورقة ليلة الامتحان (Print)</button>
            <button class="btn btn-sm" onclick="App.navigate('mindmaps')">🧠 الخرائط الذهنية</button>
            <button class="btn btn-sm" onclick="App.navigate('flashcards')">🗂️ بطاقات الحفظ السريع</button>
            <button class="btn btn-sm" onclick="App.navigate('ch4')">4️⃣ Ch 4: Memory &amp; Cache</button>
          </div>
        </div>
        <div class="card" style="margin:0">
          <h3 class="card-title">🎯 ابدأ بحل أحدث الامتحانات</h3>
          <div class="flex flex-wrap gap-2 mt-2">
            <button class="btn btn-sm btn-danger" onclick="App.navigate('exams',{examId:'final-2026-fall-medical'})">🎓 Final Dec 2026 (Medical)</button>
            <button class="btn btn-sm btn-danger" onclick="App.navigate('exams',{examId:'final-2026-spring-bsu'})">🎓 Final Spring 2026</button>
            <button class="btn btn-sm btn-warning" onclick="App.navigate('exams',{examId:'mid-2026-fall-model-b'})">⏱ Midterm Fall 2026 (Model B)</button>
            <button class="btn btn-sm" onclick="App.navigate('exams',{examId:'final-2025-fall-bsnu'})">🎓 Final Fall 2025</button>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- CHAPTER VIEW ---------------- */
  function renderChapter(mc, chId) {
    const ch = window.CHAPTERS_DATA[chId];
    const isDone = progress.completedChapters.includes(chId);
    const chExamKey = 'Ch' + chId.replace('ch', '');
    const chQCount = window.ExamsUI ? window.ExamsUI.getChRawCount(chExamKey) : 0;
    mc.innerHTML = `
      <div class="page-header">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="badge" style="border-color:${ch.color};color:${ch.color}">${ch.slides}</span>
            <span class="badge badge-warning">وزن الامتحانات: ${ch.examWeight}</span>
          </div>
          <h1>${ch.title}</h1>
          <p>${ch.arTitle}</p>
        </div>
        <button class="btn ${isDone ? 'btn-success' : 'btn-primary'}" onclick="App.toggleChapterDone('${chId}')">
          ${isDone ? '✅ مكتمل — اضغط للإلغاء' : '☑️ علم كمكتمل'}
        </button>
      </div>

      <div class="callout" style="border-right-color:${ch.color}">${ch.intro}</div>

      <div class="flex flex-wrap gap-2 mb-2 no-print">
        <button class="btn btn-sm" onclick="document.querySelectorAll('.topic-card').forEach(c=>c.classList.add('open'))">⊞ افتح كل الدروس</button>
        <button class="btn btn-sm" onclick="document.querySelectorAll('.topic-card').forEach(c=>c.classList.remove('open'))">⊟ اطوِ الكل</button>
        <button class="btn btn-sm btn-warning" onclick="MindMapsUI.setCh('${chId}'); App.navigate('mindmaps')">🧠 الخريطة الذهنية للشابتر</button>
        <button class="btn btn-sm btn-success" onclick="document.getElementById('ch-practice-${chExamKey}')?.scrollIntoView({behavior:'smooth'})">🎯 تدرّب على أسئلة الامتحانات (${chQCount})</button>
      </div>

      ${ch.topics.map(t => `
        <div class="topic-card ${t.hot ? 'high-yield' : ''} ${t.open ? 'open' : ''}" id="topic-${t.id}">
          <button class="topic-header" onclick="this.parentElement.classList.toggle('open')" type="button">
            <div class="flex items-center gap-2 flex-wrap">
              <span>${t.title}</span>
              ${t.hot ? `<span class="badge badge-warning">🔥 ${t.hot}</span>` : ''}
            </div>
            <span class="topic-chevron">▼</span>
          </button>
          <div class="topic-body">${t.html}</div>
        </div>`).join('')}

      <div id="ch-practice-${chExamKey}" class="no-print"></div>`;

    window.Diagrams.hydrate(mc);
    if (window.ExamsUI && window.ExamsUI.renderChapterPractice) {
      window.ExamsUI.renderChapterPractice(chExamKey, document.getElementById(`ch-practice-${chExamKey}`));
    }
  }

  /* ---------------- FOCUS HEATMAP (REAL DATA FROM 7 EXAMS!) ---------------- */
  function renderFocusMap(mc) {
    const exams = window.EXAMS_DATA || [];
    const chTotals = { Ch1: 0, Ch2: 0, Ch3: 0, Ch4: 0 };
    const topicMap = {};
    let totalQ = 0;

    exams.forEach(ex => {
      ex.questions.forEach(q => {
        totalQ++;
        chTotals[q.ch] = (chTotals[q.ch] || 0) + 1;
        if (!topicMap[q.topic]) topicMap[q.topic] = { count: 0, exams: new Set(), ch: q.ch };
        topicMap[q.topic].count++;
        topicMap[q.topic].exams.add(ex.id);
      });
    });

    const sortedTopics = Object.entries(topicMap).sort((a, b) => b[1].count - a[1].count);
    const chColors = { Ch1: '#38bdf8', Ch2: '#818cf8', Ch3: '#34d399', Ch4: '#fbbf24' };

    const matrixRows = exams.map(ex => {
      const c = { Ch1: 0, Ch2: 0, Ch3: 0, Ch4: 0 };
      ex.questions.forEach(q => c[q.ch]++);
      const cell = (n) => {
        const alpha = Math.min(0.65, n / 22);
        return `<td class="heatmap-cell" style="background:${n ? `rgba(56,189,248,${alpha.toFixed(2)})` : 'transparent'}">${n || '—'}</td>`;
      };
      return `<tr>
        <td><strong>${ex.type === 'Final' ? '🎓' : '⏱'} ${ex.title.replace(' Exam','')}</strong><br><small class="muted">${ex.date}</small></td>
        ${cell(c.Ch1)}${cell(c.Ch2)}${cell(c.Ch3)}${cell(c.Ch4)}
        <td class="heatmap-cell accent">${ex.questions.length}</td>
      </tr>`;
    }).join('');

    mc.innerHTML = `
      <div class="page-header">
        <div>
          <h1>🔥 خريطة تركيز الدكتورة نهى يحيى (تحليل فعلي من ${exams.length} امتحانات)</h1>
          <p>تحليل إحصائي حقيقي مبني على <strong>${totalQ} سؤال</strong> من كل امتحانات الميد والفاينل المرفقة!</p>
        </div>
      </div>

      <div class="grid-2 mb-3">
        <div class="card" style="margin:0">
          <h3 class="card-title">📊 نسبة الأسئلة لكل شابتر</h3>
          ${Object.entries(chTotals).map(([k, v]) => {
            const pct = Math.round((v / totalQ) * 100);
            return `<div class="bar-row">
              <div class="bar-label"><span>${k}</span><span class="mono" style="color:${chColors[k]}">${v} سؤال (${pct}%)</span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${chColors[k]}"></div></div>
            </div>`;
          }).join('')}
        </div>
        <div class="card" style="margin:0">
          <h3 class="card-title">🏆 أكتر المواضيع تكراراً (مضمونة في كل امتحان!)</h3>
          ${sortedTopics.slice(0, 7).map(([name, info]) => {
            const pct = Math.round((info.count / sortedTopics[0][1].count) * 100);
            return `<div class="bar-row">
              <div class="bar-label"><span>${name} <span class="badge badge-neutral" style="font-size:0.68rem">${info.exams.size}/${exams.length} امتحانات</span></span><span class="mono warning">${info.count}</span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${chColors[info.ch]}"></div></div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">🗓️ Heatmap: عدد أسئلة كل شابتر في كل امتحان</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>الامتحان</th><th class="text-center">Ch 1</th><th class="text-center">Ch 2</th><th class="text-center">Ch 3</th><th class="text-center">Ch 4</th><th class="text-center">الإجمالي</th></tr></thead>
            <tbody>${matrixRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card mt-3">
        <h3 class="card-title warning">⚠️ أشهر 8 أفخاخ بتحب تجيبها الدكتورة في الامتحان</h3>
        <div class="grid-2 mt-2">
          <div class="callout callout-danger" style="margin:0"><strong>1)</strong> <code>FGI / FGO / IEN</code> ليست instructions — دي <strong>Flags</strong>!</div>
          <div class="callout callout-danger" style="margin:0"><strong>2)</strong> <code>ORG / END / DEC / HEX</code> = Pseudo-instructions، أما <code>HLT</code> = Machine Instruction!</div>
          <div class="callout callout-warning" style="margin:0"><strong>3)</strong> <code>SPA</code> يعمل Skip لو <strong>AC موجب</strong> (مش AR ومش صفر)، و<code>INC</code> يزود <strong>AC</strong> (مش PC).</div>
          <div class="callout callout-warning" style="margin:0"><strong>4)</strong> <code>FGO = 1</code> مبدئياً (الطابعة جاهزة)، بينما <code>FGI = 0</code> مبدئياً!</div>
          <div class="callout callout-purple" style="margin:0"><strong>5)</strong> Subtractor فقط = <code>FA + NOT</code> | Adder-Subtractor = <code>FA + XOR</code> | Incrementer = <code>HA فقط</code> | Decrementer = <code>FA فقط</code>.</div>
          <div class="callout callout-purple" style="margin:0"><strong>6)</strong> <code>INR(PC) = R'T1 + RT2</code> (علامة <strong>+</strong> وليس <code>^</code>)!</div>
          <div class="callout" style="margin:0"><strong>7)</strong> في <code>INPR/OUTR</code>: حجمهم دايماً <strong>8 bits</strong> حتى لو الذاكرة 24 أو 32 بت!</div>
          <div class="callout" style="margin:0"><strong>8)</strong> <code>R1 ← R4</code> يفعّل Load على <strong>R1</strong> (الشمال). التبديل <code>R3←R5, R5←R3</code> صح، لكن <code>R1←R5, R1←R6</code> غلط!</div>
        </div>
      </div>`;
  }

  /* ---------------- INSTRUCTION HEX DECODER ---------------- */
  function renderDecoder(mc) {
    mc.innerHTML = `
      <div class="page-header">
        <div>
          <h1>🔎 فك تشفير أوامر 16-bit (Hex / Binary Decoder)</h1>
          <p>اكتب أي كود من الامتحان زي <code>A755</code> أو <code>7400</code> أو <code>F080</code> أو <code>134A</code> أو <code>0110000110110100</code> وهنحلله فوراً!</p>
        </div>
      </div>
      <div class="card">
        <div class="diagram-controls">
          <input id="dec-input" class="form-input" style="font-size:1.25rem;width:230px;text-align:center" value="A755" placeholder="مثال: A755" oninput="App.runDecoder(this.value)" />
          <div class="flex flex-wrap gap-1">
            ${['A755','7400','F080','1250','534A','D34A','6400','7080','97FF','0110000110110100'].map(x => `<button class="btn btn-sm" onclick="document.getElementById('dec-input').value='${x}'; App.runDecoder('${x}')">${x.length>4?x.slice(0,8)+'…':x}</button>`).join('')}
          </div>
        </div>
        <div id="dec-out"></div>
      </div>`;
    runDecoder('A755');
  }

  function runDecoder(raw) {
    const out = document.getElementById('dec-out'); if (!out) return;
    const s = (raw || '').replace(/\s+/g, '').toUpperCase();
    let val = 0;
    if (/^[01]{16}$/.test(s)) val = parseInt(s, 2);
    else if (/^[0-9A-F]{1,4}$/.test(s)) val = parseInt(s, 16);
    else { out.innerHTML = '<div class="callout callout-warning">اكتب رقم Hex من 4 خانات (مثل <code>A755</code>) أو 16 بت Binary!</div>'; return; }
    const b = val.toString(2).padStart(16, '0');
    const h = val.toString(16).toUpperCase().padStart(4, '0');
    const I = +b[0], op = parseInt(b.slice(1,4), 2), addr = h.slice(1);
    const mriNames = ['AND','ADD','LDA','STA','BUN','BSA','ISZ'];
    let kind = '', mnem = '', rtl = '';
    if (op < 7) {
      kind = I ? 'Indirect Memory-Reference (I=1)' : 'Direct Memory-Reference (I=0)';
      mnem = `${mriNames[op]} ${addr}${I ? ' I' : ''}`;
      rtl = I ? `T3: AR←M[${addr}] ثم تنفيذ ${mriNames[op]}` : `EA = ${addr} (وصول واحد للذاكرة)`;
    } else if (I === 0) {
      kind = 'Register-Reference Instruction (7xxx)';
      const found = window.Diagrams.BC_INSTRUCTIONS.find(x => x.hex0 === h);
      mnem = found ? found.sym : 'Register-Ref';
      rtl = found ? `${found.rtl} — ${found.ar}` : 'عملية مسجل (D7=1, I=0)';
    } else {
      kind = 'Input-Output Instruction (Fxxx)';
      const found = window.Diagrams.BC_INSTRUCTIONS.find(x => x.hex0 === h);
      mnem = found ? found.sym : 'I/O Instruction';
      rtl = found ? `${found.rtl} — ${found.ar}` : 'عملية دخل/خرج (D7=1, I=1)';
    }
    out.innerHTML = `
      <div class="bit-row mt-2 mb-2">
        ${b.split('').map((bit, i) => `<div class="bit-cell ${i===0?'is-sign':(i<=3?'is-one':'')}"><small>${15-i}</small>${bit}</div>`).join('')}
      </div>
      <div class="grid-3 mt-3">
        <div class="card" style="margin:0;text-align:center"><div class="muted">Hex / Binary</div><div class="mono accent" style="font-size:1.5rem;font-weight:900">${h}</div><div class="mono muted" style="font-size:0.78rem">${b.match(/.{4}/g).join(' ')}</div></div>
        <div class="card" style="margin:0;text-align:center"><div class="muted">النوع (Classification)</div><div class="badge ${op<7?(I?'badge-danger':'badge-success'):(I?'badge-purple':'badge-warning')} mt-1">${kind}</div><div class="mono mt-1">I=${I} | Op=${b.slice(1,4)} | Addr=${addr}</div></div>
        <div class="card" style="margin:0;text-align:center"><div class="muted">الأمر (Mnemonic)</div><div class="mono success" style="font-size:1.5rem;font-weight:900">${mnem}</div><div style="font-size:0.84rem">${rtl}</div></div>
      </div>`;
  }

  /* ---------------- FLASHCARDS ---------------- */
  function renderFlashcards(mc) {
    const all = window.FLASHCARDS_DATA;
    const list = fcFilter === 'All' ? all : all.filter(c => c.cat === fcFilter);
    if (fcIndex >= list.length) fcIndex = 0;
    const card = list[fcIndex];
    const origIdx = all.indexOf(card);
    const mastered = progress.masteredCards.includes(origIdx);
    mc.innerHTML = `
      <div class="page-header">
        <div>
          <h1>🗂️ بطاقات المراجعة السريعة (Flashcards)</h1>
          <p>اضغط على البطاقة عشان تتقلب وتشوف الإجابة! (${progress.masteredCards.length}/${all.length} محفوظة)</p>
        </div>
        <div class="flex flex-wrap gap-1">
          ${['All','Ch1','Ch2','Ch3','Ch4'].map(c => `<button class="btn btn-sm ${fcFilter===c?'btn-primary':''}" onclick="App.setFCFilter('${c}')">${c}</button>`).join('')}
        </div>
      </div>
      <div class="flashcard-stage">
        <div class="flashcard ${fcFlipped?'flipped':''}" onclick="App.flipFC()">
          <div class="fc-face">
            <span class="badge mb-2">${card.cat} • ${fcIndex+1}/${list.length}</span>
            <div style="font-size:1.15rem;font-weight:800;white-space:pre-line;line-height:1.7">${card.front}</div>
            <small class="muted mt-3">اضغط لقلب البطاقة ↺</small>
          </div>
          <div class="fc-face fc-back">
            <span class="badge badge-success mb-2">الإجابة الذهبية</span>
            <div style="font-size:1rem;line-height:1.85">${card.back}</div>
          </div>
        </div>
      </div>
      <div class="flex flex-wrap justify-center gap-2 mt-3">
        <button class="btn" onclick="App.stepFC(-1)">→ السابق</button>
        <button class="btn ${mastered?'btn-success':'btn-warning'}" onclick="App.toggleFCMaster(${origIdx})">${mastered?'✅ حفظتها خلاص!':'⭐ علم إني حفظتها'}</button>
        <button class="btn btn-primary" onclick="App.stepFC(1)">التالي ←</button>
      </div>`;
  }

  /* ---------------- PRINTABLE CHEAT SHEET ---------------- */
  function renderCheatSheet(mc) {
    mc.innerHTML = `
      <div class="page-header">
        <div>
          <h1>📄 ورقة ليلة الامتحان (Cheat Sheet)</h1>
          <p>كل قوانين وجداول وتركّات المادة في صفحة واحدة منظمة — جاهزة للطباعة أو الحفظ كـ PDF!</p>
        </div>
        <button class="btn btn-primary no-print" onclick="window.print()">🖨️ طباعة / حفظ PDF</button>
      </div>
      <div class="cs-grid">
        <div class="cs-card">
          <h3><span>1. قوانين Common Bus (MUX)</span><span class="badge">Ch1</span></h3>
          <p style="margin:0;font-size:0.86rem">لـ <strong>K</strong> مسجل × <strong>N</strong> بت:<br>• عدد الـ MUX = <code>N</code><br>• حجم كل MUX = <code>K × 1</code><br>• خطوط الاختيار = <code>log₂(K)</code><br>• عرض Data Bus = <code>N bits</code></p>
        </div>
        <div class="cs-card">
          <h3><span>2. مكونات الدوائر الحسابية (4-bit)</span><span class="badge">Ch1</span></h3>
          <ul style="margin:0;padding-right:1.1rem;font-size:0.85rem">
            <li><strong>Adder</strong>: <code>4 FA</code></li>
            <li><strong>Adder-Subtractor</strong>: <code>4 FA + 4 XOR</code></li>
            <li><strong>Subtractor فقط</strong>: <code>4 FA + 4 NOT</code></li>
            <li><strong>Incrementer</strong>: <code>4 HA فقط</code></li>
            <li><strong>Decrementer</strong>: <code>4 FA فقط</code></li>
          </ul>
        </div>
        <div class="cs-card">
          <h3><span>3. Arithmetic Circuit (S1S0Cin)</span><span class="badge">Ch1</span></h3>
          <div class="mono" style="font-size:0.8rem;line-height:1.8;direction:ltr">
            000: A + B &nbsp;&nbsp;&nbsp;&nbsp;| 001: A + B + 1<br>
            010: A − B − 1 | 011: A − B<br>
            100: A &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;| 101: A + 1<br>
            110: A − 1 &nbsp;&nbsp;&nbsp;&nbsp;| 111: A
          </div>
        </div>
        <div class="cs-card">
          <h3><span>4. Logic &amp; Shift Tricks</span><span class="badge">Ch1</span></h3>
          <div style="font-size:0.84rem">
            • Mask: <code>A∧B</code> | Sel-Clear: <code>A∧B'</code> | Sel-Set: <code>A∨B</code> | Sel-Comp: <code>A⊕B</code><br>
            • Insert: <strong>AND (Mask)</strong> ثم <strong>OR</strong><br>
            • <code>ashl</code> Overflow: آخر بتّين شمال <strong>مختلفين</strong> قبل الـ shift!<br>
            • <code>ashr</code>: يحفظ الـ sign bit (لا يُفحص له overflow)
          </div>
        </div>
        <div class="cs-card">
          <h3><span>5. تصنيف أي أمر 16-bit من أول Hex</span><span class="badge">Ch2</span></h3>
          <div style="font-size:0.85rem">
            • <code>0 – 6</code>: Direct MRI (1 memory access)<br>
            • <code>8 – E</code>: Indirect MRI (2 memory accesses)<br>
            • <code>7xxx</code>: Register-Ref (<code>D7=1, I=0</code>)<br>
            • <code>Fxxx</code>: I/O (<code>D7=1, I=1</code>)<br>
            • <code>FGI/FGO/IEN</code>: Flags! &nbsp;|&nbsp; <code>ORG/END/DEC/HEX</code>: Pseudo!
          </div>
        </div>
        <div class="cs-card">
          <h3><span>6. أحجام المسجلات (2^k × W)</span><span class="badge">Ch2</span></h3>
          <div style="font-size:0.85rem">
            • <code>PC = AR = Address Bus = k bits</code><br>
            • <code>DR = AC = TR = IR = Data Bus = W bits</code><br>
            • <code>INPR = OUTR = 8 bits</code> (ثابت دائماً!)<br>
            • <code>FGI = 0</code> مبدئياً | <code>FGO = 1</code> مبدئياً!
          </div>
        </div>
        <div class="cs-card">
          <h3><span>7. أهم معادلات التحكم + RTL</span><span class="badge">Ch2</span></h3>
          <div class="mono" style="font-size:0.78rem;line-height:1.8;direction:ltr">
            T0: AR←PC | T1: IR←M[AR], PC←PC+1<br>
            T2: Decode | D7'IT3: AR←M[AR]<br>
            LD(AR) = R'T0 + R'T2 + D7'IT3<br>
            CLR(AR) = RT0 | INR(AR) = D5T4<br>
            CLR(PC) = RT1 | INR(PC) = R'T1 + RT2<br>
            BSA: M[AR]←PC, AR←AR+1; PC←AR<br>
            STA: M[AR]←AC | SPA: if(AC≥0) PC++
          </div>
        </div>
        <div class="cs-card">
          <h3><span>8. Assembly &amp; Two-Pass Assembler</span><span class="badge">Ch3</span></h3>
          <div style="font-size:0.83rem">
            • <code>X=0;</code> → <code>CLA; STA X</code> | <code>A-B</code> → <code>LDA B; CMA; INC; ADD A</code><br>
            • Indirect: <code>ADD X I</code> (حرف I في الآخر)<br>
            • Pass 1 → <strong>Symbol Table</strong> | Pass 2 → <strong>Binary/Hex</strong><br>
            • عدّ LC بالـ <strong>Hex</strong> (بعد 109 ← <code>10A</code>)، و<code>ORG</code> لا يُعدّ!
          </div>
        </div>
        <div class="cs-card">
          <h3><span>9. Memory Org. &amp; 8 Addressing Modes</span><span class="badge badge-warning">Ch4</span></h3>
          <div style="font-size:0.82rem">
            • <strong>DRAM</strong>: Capacitors/Refresh/أرخص (RAM) | <strong>SRAM</strong>: D-FF/أسرع (Cache)<br>
            • <strong>EPROM</strong>: أداة UV | <strong>EEPROM</strong>: كهربائي بايت ببايت (Non-volatile) | <strong>Flash</strong>: Blocks (أسرع)<br>
            • Word vs Byte: اضرب في <code>W/8</code> لو Byte-addressable<br>
            • Relative: <code>EA=PC+ADR</code> | Indexed: <code>EA=XR+ADR</code> | Inc: after | Dec: before
          </div>
        </div>
        <div class="cs-card">
          <h3><span>10. Cache Mapping &amp; AMAT</span><span class="badge badge-warning">Ch4</span></h3>
          <div style="font-size:0.82rem">
            • <strong>AMAT</strong>: <code>h·Tc + (1−h)·(Tc+Tm)</code> (Sequential)<br>
            • <strong>Associative</strong>: Argument Reg • أي مكان • <strong>FIFO</strong><br>
            • <strong>Direct</strong>: <code>Y = X mod N</code> • <code>[Tag | Block | Word]</code><br>
            • <strong>Set-Assoc (N-way)</strong>: <code>Sets = Blocks/N</code> • <code>[Tag | Set | Word]</code>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- SEARCH ---------------- */
  function openSearch() {
    document.getElementById('search-modal').classList.remove('hidden');
    const inp = document.getElementById('global-search-input');
    inp.value = ''; setTimeout(() => inp.focus(), 50);
  }
  function closeSearch() { document.getElementById('search-modal').classList.add('hidden'); }
  function runSearch(q) {
    const res = document.getElementById('global-search-results');
    const term = (q || '').trim().toLowerCase();
    if (term.length < 2) { res.innerHTML = '<div class="muted text-center" style="padding:1rem">اكتب حرفين على الأقل للبحث...</div>'; return; }
    const hits = [];
    // Instructions
    window.Diagrams.BC_INSTRUCTIONS.forEach(i => {
      if ((i.sym + ' ' + i.hex0 + ' ' + i.rtl + ' ' + i.ar).toLowerCase().includes(term)) {
        hits.push({ tag: 'Instruction', title: `${i.sym} (${i.hex0}${i.hex1!=='—'?' / '+i.hex1:''})`, sub: `${i.rtl} — ${i.ar}`, action: () => { closeSearch(); navigate('ch2'); } });
      }
    });
    // Exam questions
    (window.EXAMS_DATA || []).forEach(ex => {
      ex.questions.forEach(qu => {
        if ((qu.q + ' ' + (qu.ar||'') + ' ' + qu.topic).toLowerCase().includes(term)) {
          hits.push({ tag: `${ex.type} ${ex.year}`, title: qu.q.slice(0, 90), sub: qu.ar ? qu.ar.slice(0, 95) : '', action: () => { closeSearch(); navigate('exams', { examId: ex.id }); } });
        }
      });
    });
    res.innerHTML = hits.length ? hits.slice(0, 20).map((h, idx) => `
      <div class="search-result-item" data-hit="${idx}">
        <div class="flex items-center gap-2 mb-1"><span class="badge badge-neutral">${h.tag}</span><strong style="font-size:0.9rem">${h.title}</strong></div>
        <div class="muted" style="font-size:0.8rem">${h.sub}</div>
      </div>`).join('') : '<div class="muted text-center" style="padding:1rem">مفيش نتائج مطابقة. جرّب كلمة تانية!</div>';
    res.querySelectorAll('[data-hit]').forEach(el => {
      el.onclick = hits[+el.dataset.hit].action;
    });
  }

  function openNoteModal(title, bodyHtml) {
    document.getElementById('note-modal-title').innerHTML = title;
    document.getElementById('note-modal-body').innerHTML = bodyHtml;
    document.getElementById('note-modal').classList.remove('hidden');
  }
  function closeNoteModal() { document.getElementById('note-modal').classList.add('hidden'); }

  document.addEventListener('DOMContentLoaded', init);

  return {
    enterPlatform, showLanding, navigate, toggleSidebar,
    setTheme: applyTheme,
    openSimulatorPreset: (p) => navigate('simulator', { preset: p }),
    toggleChapterDone: (id) => {
      const idx = progress.completedChapters.indexOf(id);
      if (idx === -1) progress.completedChapters.push(id); else progress.completedChapters.splice(idx, 1);
      saveProgress(); renderChapter(document.getElementById('main-content'), id);
    },
    runDecoder,
    flipFC: () => { fcFlipped = !fcFlipped; document.querySelector('.flashcard')?.classList.toggle('flipped', fcFlipped); },
    stepFC: (d) => {
      const list = fcFilter === 'All' ? FLASHCARDS_DATA : FLASHCARDS_DATA.filter(c => c.cat === fcFilter);
      fcIndex = (fcIndex + d + list.length) % list.length; fcFlipped = false;
      renderFlashcards(document.getElementById('main-content'));
    },
    setFCFilter: (f) => { fcFilter = f; fcIndex = 0; fcFlipped = false; renderFlashcards(document.getElementById('main-content')); },
    toggleFCMaster: (origIdx) => {
      const i = progress.masteredCards.indexOf(origIdx);
      if (i === -1) progress.masteredCards.push(origIdx); else progress.masteredCards.splice(i, 1);
      saveProgress(); renderFlashcards(document.getElementById('main-content'));
    },
    openSearch, closeSearch, runSearch,
    openNoteModal, closeNoteModal
  };
})();
