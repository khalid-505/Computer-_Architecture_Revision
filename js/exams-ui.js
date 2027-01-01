/* ============================================================
   Exams UI — Complete Exam Hub (Dynamic Real Exams)
   Filters + Arabic Translate Toggle per Question +
   Study Mode (with explanations) vs Practice Quiz Mode
   ============================================================ */
window.ExamsUI = (function () {
  let filterType = 'All';
  let selectedExamId = null;
  let mode = 'study'; // 'study' | 'practice'
  let translateAll = false;
  let openTranslations = new Set();
  let userAnswers = {}; // key -> chosen opt
  let chapterFilter = 'All';

  function getArithMiniSVG() {
    return `<div class="diagram-box" style="margin:0.65rem 0;padding:0.75rem">
      <svg viewBox="0 0 460 175" width="460" height="175" direction="ltr">
        <defs>
          <marker id="ex-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-highlight)"/>
          </marker>
          <marker id="ex-arr-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-wire-active)"/>
          </marker>
          <marker id="ex-arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-warn)"/>
          </marker>
        </defs>
        <!-- Cin -->
        <text x="18" y="22" fill="var(--svg-warn)" font-size="11" font-weight="700">Cin</text>
        <path d="M46 18 H345 V42" fill="none" stroke="var(--svg-warn)" stroke-width="1.8" marker-end="url(#ex-arr-c)"/>
        <text x="353" y="39" fill="var(--svg-warn)" font-size="10">C0</text>
        <!-- S1, S0 -->
        <text x="18" y="38" fill="var(--svg-sub)" font-size="10" font-weight="700">S1</text>
        <path d="M38 34 H215 V52" fill="none" stroke="var(--svg-sub)" stroke-width="1.5"/>
        <text x="18" y="52" fill="var(--svg-sub)" font-size="10" font-weight="700">S0</text>
        <path d="M38 48 H233 V58" fill="none" stroke="var(--svg-sub)" stroke-width="1.5"/>
        <!-- A0 -->
        <text x="18" y="72" fill="var(--svg-wire-active)" font-size="11" font-weight="700">A0</text>
        <path d="M42 68 H312" fill="none" stroke="var(--svg-wire-active)" stroke-width="1.9" marker-end="url(#ex-arr-w)"/>
        <!-- B0 + NOT gate -->
        <text x="18" y="100" fill="var(--svg-wire-active)" font-size="11" font-weight="700">B0</text>
        <line x1="42" y1="96" x2="180" y2="96" stroke="var(--svg-wire-active)" stroke-width="1.8"/>
        <circle cx="80" cy="96" r="3.2" fill="var(--svg-wire-active)"/>
        <path d="M80 96 V116 H105" fill="none" stroke="var(--svg-wire-active)" stroke-width="1.6"/>
        <!-- NOT triangle -->
        <polygon points="105,107 105,125 123,116" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="1.6"/>
        <circle cx="127" cy="116" r="3.5" fill="var(--svg-bg)" stroke="var(--svg-wire-active)" stroke-width="1.6"/>
        <line x1="131" y1="116" x2="180" y2="116" stroke="var(--svg-wire-active)" stroke-width="1.6"/>
        <!-- 0 and 1 constants -->
        <text x="168" y="140" text-anchor="end" fill="var(--svg-sub)" font-size="11" font-weight="700">0</text>
        <line x1="172" y1="136" x2="180" y2="136" stroke="var(--svg-sub)" stroke-width="1.6"/>
        <text x="168" y="160" text-anchor="end" fill="var(--svg-sub)" font-size="11" font-weight="700">1</text>
        <line x1="172" y1="156" x2="180" y2="156" stroke="var(--svg-sub)" stroke-width="1.6"/>
        <!-- Trapezoid 4x1 MUX -->
        <polygon points="180,48 258,64 258,150 180,166" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="2"/>
        <text x="189" y="100" fill="var(--svg-sub)" font-size="10">0</text>
        <text x="189" y="120" fill="var(--svg-sub)" font-size="10">1</text>
        <text x="189" y="140" fill="var(--svg-sub)" font-size="10">2</text>
        <text x="189" y="159" fill="var(--svg-sub)" font-size="10">3</text>
        <text x="223" y="106" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">4×1</text>
        <text x="223" y="121" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">MUX</text>
        <!-- MUX -> FA -->
        <line x1="258" y1="112" x2="312" y2="112" stroke="var(--svg-highlight)" stroke-width="2" marker-end="url(#ex-arr)"/>
        <text x="285" y="106" text-anchor="middle" fill="var(--svg-highlight)" font-size="10" font-weight="700">Y0</text>
        <!-- FA Box -->
        <rect x="314" y="42" width="76" height="94" rx="8" fill="var(--svg-box)" stroke="var(--svg-highlight)" stroke-width="2.2"/>
        <text x="322" y="72" fill="var(--svg-sub)" font-size="10">X0</text>
        <text x="322" y="116" fill="var(--svg-sub)" font-size="10">Y0</text>
        <text x="358" y="95" text-anchor="middle" fill="var(--svg-text)" font-size="14" font-weight="800">FA</text>
        <!-- C1 out -->
        <line x1="352" y1="136" x2="352" y2="160" stroke="var(--svg-warn)" stroke-width="1.8" marker-end="url(#ex-arr-c)"/>
        <text x="360" y="160" fill="var(--svg-warn)" font-size="10" font-weight="700">C1</text>
        <!-- D0 out -->
        <line x1="390" y1="89" x2="430" y2="89" stroke="var(--svg-highlight)" stroke-width="2.4" marker-end="url(#ex-arr)"/>
        <text x="436" y="93" fill="var(--svg-highlight)" font-size="12" font-weight="800">D0</text>
      </svg>
    </div>`;
  }

  function render(container, initialExamId) {
    const exams = window.EXAMS_DATA || [];
    if (initialExamId) selectedExamId = initialExamId;
    if (!selectedExamId && exams.length) selectedExamId = exams[0].id;

    const filteredExams = exams.filter(e => filterType === 'All' || e.type === filterType);
    if (!filteredExams.find(e => e.id === selectedExamId) && filteredExams.length) {
      selectedExamId = filteredExams[0].id;
    }
    const activeExam = exams.find(e => e.id === selectedExamId);
    const totalAllQ = exams.reduce((s, e) => s + e.questions.length, 0);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>📝 بنك الامتحانات الحقيقية (${exams.length} امتحانات — ${totalAllQ} سؤال)</h1>
          <p>كل امتحانات الميد ترم والفاينل (د. نهى يحيى) مرتبة بالنوع والسنة والجامعة — مع زرار <strong>ترجمة للعربي</strong> جنب كل سؤال!</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-sm ${filterType==='All'?'btn-primary':''}" onclick="ExamsUI.setFilter('All')">الكل (${exams.length})</button>
          <button class="btn btn-sm ${filterType==='Midterm'?'btn-primary':''}" onclick="ExamsUI.setFilter('Midterm')">ميد ترم (${exams.filter(e=>e.type==='Midterm').length})</button>
          <button class="btn btn-sm ${filterType==='Final'?'btn-primary':''}" onclick="ExamsUI.setFilter('Final')">فاينل (${exams.filter(e=>e.type==='Final').length})</button>
        </div>
      </div>

      <div class="exam-selector-grid">
        ${filteredExams.map(e => `
          <div class="exam-tile ${e.id === selectedExamId ? 'active' : ''}" onclick="ExamsUI.selectExam('${e.id}')">
            <div class="flex justify-between items-center gap-1">
              <span class="badge ${e.type==='Final'?'badge-danger':'badge-warning'}">${e.type === 'Final' ? '🎓 FINAL' : '⏱ MIDTERM'}${e.model ? ' • ' + e.model : ''}</span>
              <span class="badge badge-neutral mono">${e.year}</span>
            </div>
            <h4>${e.title}</h4>
            <div class="muted" style="font-size:0.8rem">${e.university} — ${e.program}</div>
            <div class="flex flex-wrap gap-1 mt-1" style="font-size:0.75rem">
              <span class="badge badge-purple">📅 ${e.date}</span>
              <span class="badge badge-success">${e.questions.length} سؤال</span>
              <span class="badge badge-neutral">${e.marks} درجة</span>
            </div>
          </div>`).join('')}
      </div>

      ${activeExam ? renderActiveExam(activeExam) : ''}`;
  }

  function renderActiveExam(exam) {
    const qs = exam.questions.filter(q => chapterFilter === 'All' || q.ch === chapterFilter);
    const mcqs = qs.filter(q => q.type === 'mcq' || q.type === 'tf');
    let answered = 0, correct = 0;
    mcqs.forEach(q => {
      const k = `${exam.id}:${q.id}`;
      if (userAnswers[k] !== undefined) {
        answered++;
        if (String(userAnswers[k]) === String(q.ans)) correct++;
      }
    });

    return `
      <div class="exam-toolbar">
        <div>
          <strong style="font-size:1.05rem">${exam.title}</strong>
          <div class="muted" style="font-size:0.82rem">${exam.semester} ${exam.year} • ${exam.date} • ${exam.duration} • ${exam.marks} Marks</div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-sm ${mode==='study'?'btn-primary':''}" onclick="ExamsUI.setMode('study')">📖 وضع المذاكرة بالحل</button>
          <button class="btn btn-sm ${mode==='practice'?'btn-success':''}" onclick="ExamsUI.setMode('practice')">🎯 اختبر نفسك</button>
          <button class="btn btn-sm ${translateAll?'btn-warning':''}" onclick="ExamsUI.toggleTranslateAll()">
            🌐 ${translateAll ? 'إخفاء كل الترجمات' : 'ترجم كل الأسئلة'}
          </button>
          <select class="form-select" style="padding:0.35rem 0.6rem;font-size:0.82rem" onchange="ExamsUI.setChapterFilter(this.value)">
            ${['All','Ch1','Ch2','Ch3','Ch4'].map(c => `<option value="${c}" ${c===chapterFilter?'selected':''}>${c==='All'?'كل الشباتر':c}</option>`).join('')}
          </select>
        </div>
      </div>

      ${mode === 'practice' ? `
        <div class="quiz-score-bar">
          <div class="flex items-center gap-3">
            <strong class="accent">النتيجة: <span class="mono">${correct} / ${mcqs.length}</span></strong>
            <span class="badge badge-neutral">أُجيب: ${answered} / ${mcqs.length}</span>
            ${answered ? `<span class="badge ${correct/answered>=0.7?'badge-success':'badge-danger'}">${Math.round((correct/answered)*100)}%</span>` : ''}
          </div>
          <button class="btn btn-sm btn-danger" onclick="ExamsUI.resetQuiz('${exam.id}')">↺ إعادة الاختبار</button>
        </div>` : ''}

      <div id="exam-questions-list">
        ${qs.map(q => renderQuestionCard(exam, q)).join('')}
      </div>`;
  }

  function renderQuestionCard(exam, q) {
    const key = `${exam.id}:${q.id}`;
    const isTransOpen = translateAll || openTranslations.has(key);
    const chosen = userAnswers[key];
    const showSolution = mode === 'study' || chosen !== undefined;
    let statusCls = '';
    if (mode === 'practice' && chosen !== undefined && q.type !== 'written') {
      statusCls = String(chosen) === String(q.ans) ? 'correct' : 'wrong';
    }

    let bodyHtml = '';
    if (q.type === 'mcq') {
      bodyHtml = `<div class="q-options">
        ${Object.entries(q.opts).map(([letter, text]) => {
          let cls = '';
          if (showSolution && letter === q.ans) cls = 'is-correct';
          else if (mode === 'practice' && chosen === letter && letter !== q.ans) cls = 'is-wrong';
          return `<button class="q-opt ${cls}" onclick="ExamsUI.answer('${exam.id}','${q.id}','${letter}')" type="button">
            <span class="q-opt-letter">${letter}.</span>
            <span>${text}</span>
          </button>`;
        }).join('')}
      </div>`;
    } else if (q.type === 'tf') {
      bodyHtml = `<div class="q-options" style="max-width:360px">
        ${['True', 'False'].map(val => {
          let cls = '';
          if (showSolution && val === q.ans) cls = 'is-correct';
          else if (mode === 'practice' && chosen === val && val !== q.ans) cls = 'is-wrong';
          return `<button class="q-opt ${cls}" onclick="ExamsUI.answer('${exam.id}','${q.id}','${val}')" type="button">
            <span>${val === 'True' ? '✅ True' : '❌ False'}</span>
          </button>`;
        }).join('')}
      </div>`;
    } else {
      bodyHtml = `<div class="mt-2">
        ${mode === 'study' ? q.solutionHtml : `<details class="card" style="padding:0.8rem"><summary style="cursor:pointer;font-weight:700;color:var(--accent)">👀 اعرض الحل النموذجي</summary><div class="mt-2">${q.solutionHtml}</div></details>`}
      </div>`;
    }

    return `
      <div class="q-card ${statusCls}" id="qcard-${exam.id}-${q.id}">
        <div class="q-head">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="q-num">${typeof q.id === 'number' ? 'Q' + q.id : q.id}</span>
            <span class="badge ${q.ch==='Ch1'?'':q.ch==='Ch2'?'badge-purple':q.ch==='Ch3'?'badge-success':'badge-warning'}">${q.ch}</span>
            <span class="badge badge-neutral">${q.topic}</span>
          </div>
          <button class="translate-btn ${isTransOpen ? 'active' : ''}" onclick="ExamsUI.toggleTranslate('${key}')" type="button">
            🌐 ${isTransOpen ? 'إخفاء الترجمة' : 'ترجمة للعربي'}
          </button>
        </div>

        <div class="q-en">${q.q}</div>
        ${q.miniDiagram === 'arith' ? getArithMiniSVG() : ''}

        ${isTransOpen ? `<div class="q-ar-box"><strong>الترجمة بالعربي:</strong> ${q.ar}</div>` : ''}

        ${bodyHtml}

        ${showSolution && q.exp ? `<div class="q-explain"><strong>💡 الشرح:</strong> ${q.exp}</div>` : ''}
        ${showSolution && q.trap ? `<div class="q-trap"><strong>⚠️ تنبيه فخ:</strong> ${q.trap}</div>` : ''}
      </div>`;
  }

  function refresh() {
    const mc = document.getElementById('main-content');
    if (mc) render(mc);
  }

  /* ============================================================
     CHAPTER-END PRACTICE BANK (Dynamically pulled from all 7 exams!)
     ============================================================ */
  const chState = {}; // chKey -> { mode, topic, type, dedup, translateAll, answers: {}, openTrans: Set, expanded, containerId }

  function getChState(chKey) {
    if (!chState[chKey]) {
      chState[chKey] = {
        mode: 'practice',
        topic: 'All',
        qtype: 'All',
        dedup: true,
        translateAll: false,
        answers: {},
        openTrans: new Set(),
        expanded: true,
        containerId: `ch-practice-${chKey}`
      };
    }
    return chState[chKey];
  }

  function normText(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isContextualFollowup(qText) {
    return /^(same|using)\b/i.test(String(qText || '').trim());
  }

  function shortExamLabel(ex) {
    const yr = (ex.year || '').split('/')[1] ? ex.year.split('/')[1].trim() : ex.year;
    const tag = ex.type === 'Final' ? 'Final' : 'Mid';
    const mdl = ex.model ? ` ${ex.model.replace('Model ', 'M')}` : '';
    const prog = ex.program && ex.program.toLowerCase().includes('med') ? ' Med'
               : ex.program && ex.program.toLowerCase().includes('cyber') ? ' Cyb' : '';
    return `${tag} ${yr}${mdl}${prog}`;
  }

  function collectChapterQuestions(chKey, dedup) {
    const exams = window.EXAMS_DATA || [];
    const all = [];
    exams.forEach(ex => {
      ex.questions.forEach(q => {
        if (q.ch !== chKey) return;
        all.push({
          exam: ex,
          q,
          key: `${ex.id}:${q.id}`,
          examLabel: shortExamLabel(ex),
          sources: [shortExamLabel(ex)],
          repeatCount: 1
        });
      });
    });

    if (!dedup) return { items: all, rawTotal: all.length, uniqueTotal: all.length };

    const seen = new Map();
    const unique = [];
    all.forEach(item => {
      const q = item.q;
      // Never merge context-dependent follow-up questions ("Same (Q28)...", "Using Q32...")
      if (isContextualFollowup(q.q)) {
        unique.push({ ...item, sources: [...item.sources] });
        return;
      }
      const optSig = q.opts ? Object.values(q.opts).join('|').toLowerCase().replace(/\s+/g, '') : '';
      const sig = `${q.type}::${normText(q.q)}::${optSig}::${String(q.ans || '')}`;
      if (seen.has(sig)) {
        const existing = seen.get(sig);
        existing.repeatCount++;
        if (!existing.sources.includes(item.examLabel)) existing.sources.push(item.examLabel);
      } else {
        const clone = { ...item, sources: [...item.sources] };
        seen.set(sig, clone);
        unique.push(clone);
      }
    });
    unique.sort((a, b) => b.repeatCount - a.repeatCount);
    return { items: unique, rawTotal: all.length, uniqueTotal: unique.length };
  }

  function renderChapterPractice(chKey, containerEl) {
    const st = getChState(chKey);
    const el = containerEl || document.getElementById(st.containerId);
    if (!el) return;

    const rawData = collectChapterQuestions(chKey, false);
    const dedupData = collectChapterQuestions(chKey, true);
    const activeData = st.dedup ? dedupData : rawData;

    const topics = ['All', ...new Set(rawData.items.map(it => it.q.topic))];
    const filtered = activeData.items.filter(it =>
      (st.topic === 'All' || it.q.topic === st.topic) &&
      (st.qtype === 'All' || it.q.type === st.qtype)
    );

    const gradable = filtered.filter(it => it.q.type === 'mcq' || it.q.type === 'tf');
    let answered = 0, correct = 0;
    gradable.forEach(it => {
      if (st.answers[it.key] !== undefined) {
        answered++;
        if (String(st.answers[it.key]) === String(it.q.ans)) correct++;
      }
    });

    const maxRepeat = dedupData.items.reduce((m, it) => Math.max(m, it.repeatCount), 1);

    el.innerHTML = `
      <div class="card mt-4" id="ch-exam-section-${chKey}" style="border-color:var(--accent)">
        <div class="flex flex-wrap justify-between items-center gap-2" style="padding-bottom:0.9rem;border-bottom:1px solid var(--border)">
          <div>
            <h2 class="card-title" style="margin:0;font-size:1.25rem">
              🎯 تدرّب على أسئلة الامتحانات الخاصة بـ ${chKey}
            </h2>
            <p class="muted" style="margin:0.25rem 0 0;font-size:0.86rem">
              مجمّعة تلقائياً من الـ <strong>${(window.EXAMS_DATA || []).length} امتحانات</strong> — إجمالي <strong>${rawData.rawTotal}</strong> سؤال (${dedupData.uniqueTotal} بدون تكرار${maxRepeat > 1 ? ` • أعلى تكرار: ${maxRepeat} امتحانات` : ''})
            </p>
          </div>
          <button class="btn btn-sm ${st.expanded ? 'btn-ghost' : 'btn-primary'}" onclick="ExamsUI.chToggleExpand('${chKey}')" type="button">
            ${st.expanded ? '⊟ طي الأسئلة' : '⊞ افتح أسئلة التدريب'}
          </button>
        </div>

        ${st.expanded ? `
          <div class="exam-toolbar mt-3" style="margin-bottom:0.9rem">
            <div class="flex flex-wrap gap-2">
              <button class="btn btn-sm ${st.mode==='practice'?'btn-success':''}" onclick="ExamsUI.chSetMode('${chKey}','practice')" type="button">🎯 اختبر نفسك</button>
              <button class="btn btn-sm ${st.mode==='study'?'btn-primary':''}" onclick="ExamsUI.chSetMode('${chKey}','study')" type="button">📖 بالمود المحلول</button>
              <button class="btn btn-sm ${st.dedup?'btn-warning':''}" onclick="ExamsUI.chToggleDedup('${chKey}')" type="button">
                ${st.dedup ? `✨ بدون تكرار (${dedupData.uniqueTotal})` : `📚 كل التكرارات (${rawData.rawTotal})`}
              </button>
              <button class="btn btn-sm ${st.translateAll?'btn-primary':''}" onclick="ExamsUI.chToggleTranslateAll('${chKey}')" type="button">
                🌐 ${st.translateAll ? 'إخفاء الترجمة' : 'ترجم الكل'}
              </button>
            </div>
            <div class="flex flex-wrap gap-2">
              <select class="form-select" style="padding:0.35rem 0.6rem;font-size:0.82rem" onchange="ExamsUI.chSetTopic('${chKey}', this.value)">
                ${topics.map(t => `<option value="${t}" ${t===st.topic?'selected':''}>${t==='All'?'كل المواضيع':t}</option>`).join('')}
              </select>
              <select class="form-select" style="padding:0.35rem 0.6rem;font-size:0.82rem" onchange="ExamsUI.chSetType('${chKey}', this.value)">
                <option value="All" ${st.qtype==='All'?'selected':''}>كل الأنواع</option>
                <option value="mcq" ${st.qtype==='mcq'?'selected':''}>MCQ</option>
                <option value="tf" ${st.qtype==='tf'?'selected':''}>True / False</option>
                <option value="written" ${st.qtype==='written'?'selected':''}>مقالي</option>
              </select>
            </div>
          </div>

          ${st.mode === 'practice' && gradable.length ? `
            <div class="quiz-score-bar">
              <div class="flex flex-wrap items-center gap-2">
                <strong class="accent">درجتك في ${chKey}: <span class="mono">${correct} / ${gradable.length}</span></strong>
                <span class="badge badge-neutral">أُجيب: ${answered} / ${gradable.length}</span>
                ${answered ? `<span class="badge ${correct/answered>=0.7?'badge-success':'badge-danger'}">${Math.round((correct/answered)*100)}%</span>` : ''}
              </div>
              <button class="btn btn-sm btn-danger" onclick="ExamsUI.chReset('${chKey}')" type="button">↺ إعادة التدريب</button>
            </div>` : ''}

          <div>
            ${filtered.length ? filtered.map((item, idx) => renderChapterQCard(chKey, st, item, idx)).join('') : '<div class="muted text-center" style="padding:1.5rem">مفيش أسئلة مطابقة للفلتر ده.</div>'}
          </div>
        ` : ''}
      </div>`;
  }

  function renderChapterQCard(chKey, st, item, idx) {
    const q = item.q;
    const key = item.key;
    const isTransOpen = st.translateAll || st.openTrans.has(key);
    const chosen = st.answers[key];
    const showSolution = st.mode === 'study' || chosen !== undefined;
    let statusCls = '';
    if (st.mode === 'practice' && chosen !== undefined && q.type !== 'written') {
      statusCls = String(chosen) === String(q.ans) ? 'correct' : 'wrong';
    }

    let bodyHtml = '';
    if (q.type === 'mcq') {
      bodyHtml = `<div class="q-options">
        ${Object.entries(q.opts).map(([letter, text]) => {
          let cls = '';
          if (showSolution && letter === q.ans) cls = 'is-correct';
          else if (st.mode === 'practice' && chosen === letter && letter !== q.ans) cls = 'is-wrong';
          return `<button class="q-opt ${cls}" onclick="ExamsUI.chAnswer('${chKey}','${key}','${letter}')" type="button">
            <span class="q-opt-letter">${letter}.</span>
            <span>${text}</span>
          </button>`;
        }).join('')}
      </div>`;
    } else if (q.type === 'tf') {
      bodyHtml = `<div class="q-options" style="max-width:360px">
        ${['True', 'False'].map(val => {
          let cls = '';
          if (showSolution && val === q.ans) cls = 'is-correct';
          else if (st.mode === 'practice' && chosen === val && val !== q.ans) cls = 'is-wrong';
          return `<button class="q-opt ${cls}" onclick="ExamsUI.chAnswer('${chKey}','${key}','${val}')" type="button">
            <span>${val === 'True' ? '✅ True' : '❌ False'}</span>
          </button>`;
        }).join('')}
      </div>`;
    } else {
      bodyHtml = `<div class="mt-2">
        ${st.mode === 'study' ? q.solutionHtml : `<details class="card" style="padding:0.8rem"><summary style="cursor:pointer;font-weight:700;color:var(--accent)">👀 اعرض الحل النموذجي</summary><div class="mt-2">${q.solutionHtml}</div></details>`}
      </div>`;
    }

    const srcBadges = st.dedup && item.repeatCount > 1
      ? `<span class="badge badge-danger">🔥 تكرر ${item.repeatCount} امتحانات</span>` +
        item.sources.slice(0, 4).map(s => `<span class="badge badge-neutral" style="font-size:0.68rem">${s}</span>`).join('') +
        (item.sources.length > 4 ? `<span class="badge badge-neutral" style="font-size:0.68rem">+${item.sources.length - 4}</span>` : '')
      : `<span class="badge badge-purple" style="font-size:0.7rem">${item.examLabel}</span>`;

    return `
      <div class="q-card ${statusCls}">
        <div class="q-head">
          <div class="flex items-center gap-1 flex-wrap">
            <span class="q-num">#${idx + 1}</span>
            <span class="badge badge-neutral">${q.topic}</span>
            ${srcBadges}
          </div>
          <button class="translate-btn ${isTransOpen ? 'active' : ''}" onclick="ExamsUI.chToggleTranslate('${chKey}','${key}')" type="button">
            🌐 ${isTransOpen ? 'إخفاء الترجمة' : 'ترجمة للعربي'}
          </button>
        </div>

        <div class="q-en">${q.q}</div>
        ${q.miniDiagram === 'arith' ? getArithMiniSVG() : ''}
        ${isTransOpen ? `<div class="q-ar-box"><strong>الترجمة بالعربي:</strong> ${q.ar}</div>` : ''}
        ${bodyHtml}
        ${showSolution && q.exp ? `<div class="q-explain"><strong>💡 الشرح:</strong> ${q.exp}</div>` : ''}
        ${showSolution && q.trap ? `<div class="q-trap"><strong>⚠️ تنبيه فخ:</strong> ${q.trap}</div>` : ''}
      </div>`;
  }

  return {
    render,
    setFilter: (f) => { filterType = f; refresh(); },
    selectExam: (id) => { selectedExamId = id; chapterFilter = 'All'; refresh(); },
    setMode: (m) => { mode = m; refresh(); },
    setChapterFilter: (c) => { chapterFilter = c; refresh(); },
    toggleTranslateAll: () => { translateAll = !translateAll; refresh(); },
    toggleTranslate: (key) => {
      if (openTranslations.has(key)) openTranslations.delete(key);
      else openTranslations.add(key);
      refresh();
    },
    answer: (examId, qId, val) => {
      if (mode !== 'practice') return;
      userAnswers[`${examId}:${qId}`] = val;
      refresh();
    },
    resetQuiz: (examId) => {
      Object.keys(userAnswers).forEach(k => { if (k.startsWith(examId + ':')) delete userAnswers[k]; });
      refresh();
    },
    // Chapter-end practice exports
    renderChapterPractice,
    getChRawCount: (chKey) => collectChapterQuestions(chKey, false).rawTotal,
    chToggleExpand: (chKey) => { const st = getChState(chKey); st.expanded = !st.expanded; renderChapterPractice(chKey); },
    chSetMode: (chKey, m) => { getChState(chKey).mode = m; renderChapterPractice(chKey); },
    chSetTopic: (chKey, t) => { getChState(chKey).topic = t; renderChapterPractice(chKey); },
    chSetType: (chKey, t) => { getChState(chKey).qtype = t; renderChapterPractice(chKey); },
    chToggleDedup: (chKey) => { const st = getChState(chKey); st.dedup = !st.dedup; renderChapterPractice(chKey); },
    chToggleTranslateAll: (chKey) => { const st = getChState(chKey); st.translateAll = !st.translateAll; renderChapterPractice(chKey); },
    chToggleTranslate: (chKey, key) => {
      const st = getChState(chKey);
      if (st.openTrans.has(key)) st.openTrans.delete(key); else st.openTrans.add(key);
      renderChapterPractice(chKey);
    },
    chAnswer: (chKey, key, val) => {
      const st = getChState(chKey);
      if (st.mode !== 'practice') return;
      st.answers[key] = val;
      renderChapterPractice(chKey);
    },
    chReset: (chKey) => {
      getChState(chKey).answers = {};
      renderChapterPractice(chKey);
    }
  };
})();
