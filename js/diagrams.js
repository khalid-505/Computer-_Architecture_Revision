/* ============================================================
   Interactive SVG Diagrams & Hardware Calculators Engine (v2)
   Textbook-grade logic gates, crisp arrowheads, zero overlaps,
   strict LTR SVG geometry, theme-aware, covers Chapters 1–4!
   ============================================================ */
window.Diagrams = (function () {
  const BC_INSTRUCTIONS = [
    { cat: 'mri', sym: 'AND', hex0: '0xxx', hex1: '8xxx', dec: 'D0', rtl: 'DR←M[AR]; AC←AC ∧ DR, SC←0', ar: 'AND بين كلمة الذاكرة و AC' },
    { cat: 'mri', sym: 'ADD', hex0: '1xxx', hex1: '9xxx', dec: 'D1', rtl: 'DR←M[AR]; AC←AC + DR, E←Cout, SC←0', ar: 'جمع كلمة الذاكرة على AC (والحمل في E)' },
    { cat: 'mri', sym: 'LDA', hex0: '2xxx', hex1: 'Axxx', dec: 'D2', rtl: 'DR←M[AR]; AC←DR, SC←0', ar: 'تحميل AC من الذاكرة' },
    { cat: 'mri', sym: 'STA', hex0: '3xxx', hex1: 'Bxxx', dec: 'D3', rtl: 'M[AR]←AC, SC←0', ar: 'تخزين AC في الذاكرة (AC → M)' },
    { cat: 'mri', sym: 'BUN', hex0: '4xxx', hex1: 'Cxxx', dec: 'D4', rtl: 'PC←AR, SC←0', ar: 'قفز غير مشروط للعنوان AR' },
    { cat: 'mri', sym: 'BSA', hex0: '5xxx', hex1: 'Dxxx', dec: 'D5', rtl: 'M[AR]←PC, AR←AR+1; PC←AR, SC←0', ar: 'حفظ عنوان الرجوع والقفز لـ Subroutine' },
    { cat: 'mri', sym: 'ISZ', hex0: '6xxx', hex1: 'Exxx', dec: 'D6', rtl: 'DR←M[AR]; DR←DR+1; M[AR]←DR, if(DR=0) PC←PC+1', ar: 'زيادة الذاكرة بـ1 وتخطي الأمر لو صفر' },
    { cat: 'rri', sym: 'CLA', hex0: '7800', hex1: '—', dec: 'rB11', rtl: 'AC ← 0', ar: 'تصفير AC' },
    { cat: 'rri', sym: 'CLE', hex0: '7400', hex1: '—', dec: 'rB10', rtl: 'E ← 0', ar: 'تصفير E' },
    { cat: 'rri', sym: 'CMA', hex0: '7200', hex1: '—', dec: 'rB9', rtl: "AC ← AC'", ar: 'متمم أحادي لـ AC' },
    { cat: 'rri', sym: 'CME', hex0: '7100', hex1: '—', dec: 'rB8', rtl: "E ← E'", ar: 'عكس E' },
    { cat: 'rri', sym: 'CIR', hex0: '7080', hex1: '—', dec: 'rB7', rtl: 'AC←shr AC, AC(15)←E, E←AC(0)', ar: 'تدوير لليمين AC و E' },
    { cat: 'rri', sym: 'CIL', hex0: '7040', hex1: '—', dec: 'rB6', rtl: 'AC←shl AC, AC(0)←E, E←AC(15)', ar: 'تدوير لليسار AC و E' },
    { cat: 'rri', sym: 'INC', hex0: '7020', hex1: '—', dec: 'rB5', rtl: 'AC ← AC + 1', ar: 'زيادة AC بـ1 (مش PC!)' },
    { cat: 'rri', sym: 'SPA', hex0: '7010', hex1: '—', dec: 'rB4', rtl: 'if (AC(15)=0) then PC←PC+1', ar: 'تخطي لو AC موجب (≥0)' },
    { cat: 'rri', sym: 'SNA', hex0: '7008', hex1: '—', dec: 'rB3', rtl: 'if (AC(15)=1) then PC←PC+1', ar: 'تخطي لو AC سالب (<0)' },
    { cat: 'rri', sym: 'SZA', hex0: '7004', hex1: '—', dec: 'rB2', rtl: 'if (AC=0) then PC←PC+1', ar: 'تخطي لو AC يساوي صفر' },
    { cat: 'rri', sym: 'SZE', hex0: '7002', hex1: '—', dec: 'rB1', rtl: 'if (E=0) then PC←PC+1', ar: 'تخطي لو E يساوي صفر' },
    { cat: 'rri', sym: 'HLT', hex0: '7001', hex1: '—', dec: 'rB0', rtl: 'S ← 0', ar: 'إيقاف الحاسوب' },
    { cat: 'io', sym: 'INP', hex0: 'F800', hex1: '—', dec: 'pB11', rtl: 'AC(0-7)←INPR, FGI←0', ar: 'إدخال حرف إلى AC وتصفير FGI' },
    { cat: 'io', sym: 'OUT', hex0: 'F400', hex1: '—', dec: 'pB10', rtl: 'OUTR←AC(0-7), FGO←0', ar: 'إخراج حرف من AC وتصفير FGO' },
    { cat: 'io', sym: 'SKI', hex0: 'F200', hex1: '—', dec: 'pB9', rtl: 'if (FGI=1) then PC←PC+1', ar: 'تخطي لو علم الإدخال = 1' },
    { cat: 'io', sym: 'SKO', hex0: 'F100', hex1: '—', dec: 'pB8', rtl: 'if (FGO=1) then PC←PC+1', ar: 'تخطي لو علم الإخراج = 1' },
    { cat: 'io', sym: 'ION', hex0: 'F080', hex1: '—', dec: 'pB7', rtl: 'IEN ← 1', ar: 'تفعيل المقاطعة (Interrupt On)' },
    { cat: 'io', sym: 'IOF', hex0: 'F040', hex1: '—', dec: 'pB6', rtl: 'IEN ← 0', ar: 'إيقاف المقاطعة (Interrupt Off)' }
  ];

  // Shared SVG arrow marker definitions (unique ID per diagram to avoid collisions)
  function defs(p) {
    return `<defs>
      <marker id="${p}-hi" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
        <path d="M0 1.2 L9 5 L0 8.8 z" fill="var(--svg-highlight)"/>
      </marker>
      <marker id="${p}-ac" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto-start-reverse">
        <path d="M0 1.2 L9 5 L0 8.8 z" fill="var(--svg-wire-active)"/>
      </marker>
      <marker id="${p}-wn" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto-start-reverse">
        <path d="M0 1.2 L9 5 L0 8.8 z" fill="var(--svg-warn)"/>
      </marker>
      <marker id="${p}-mu" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.4" markerHeight="5.4" orient="auto-start-reverse">
        <path d="M0 1.2 L9 5 L0 8.8 z" fill="var(--svg-wire)"/>
      </marker>
      <marker id="${p}-dg" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0 1.2 L9 5 L0 8.8 z" fill="var(--danger)"/>
      </marker>
    </defs>`;
  }

  function legend(items) {
    return `<div class="diagram-legend">${items.map(it =>
      `<span><i class="legend-dot" style="background:${it.c}"></i>${it.t}</span>`
    ).join('')}</div>`;
  }

  const state = {
    ctP: 1,
    busSel: 0,
    asM: 1, asA: '1110', asB: '1001',
    acS1: 0, acS0: 1, acCin: 1,
    luS1: 0, luS0: 0, luA: '1100', luB: '1010',
    alsuS: 0,
    bcBus: 1,
    addrI: 0, addrOp: 1, addrHex: '250',
    icStep: 0, icD7: 0, icI: 0,
    bsaAfter: false,
    tpPass: 1,
    // Chapter 4 states
    mhIdx: 1,
    amMode: 'direct',
    cfHit: false,
    cmTab: 'direct'
  };

  function hydrate(container) {
    if (!container) return;
    const html = container.innerHTML;
    if (html.includes('[[DIAGRAM:')) {
      container.innerHTML = html.replace(/\[\[DIAGRAM:([a-z0-9-]+)\]\]/g, (_, id) => `<div data-diagram="${id}"></div>`);
    }
    container.querySelectorAll('[data-diagram]').forEach(el => {
      renderDiagram(el.getAttribute('data-diagram'), el);
    });
    const instWrap = container.querySelector('#bc-instructions-table-wrap');
    if (instWrap) renderInstructionsTable('all', instWrap);
  }

  function renderDiagram(id, el) {
    switch (id) {
      case 'controlled-transfer': renderControlledTransfer(el); break;
      case 'common-bus-4': renderCommonBus4(el); break;
      case 'adder-subtractor': renderAdderSubtractor(el); break;
      case 'arithmetic-circuit': renderArithmeticCircuit(el); break;
      case 'logic-unit': renderLogicUnit(el); break;
      case 'alsu': renderALSU(el); break;
      case 'bc-bus': renderBCBus(el); break;
      case 'addressing-modes': renderAddressingModes(el); break;
      case 'instruction-cycle': renderInstructionCycle(el); break;
      case 'bsa-diagram': renderBSADiagram(el); break;
      case 'two-pass': renderTwoPass(el); break;
      case 'memory-hierarchy': renderMemoryHierarchy(el); break;
      case 'addressing-example': renderAddressingExample(el); break;
      case 'cache-flow': renderCacheFlow(el); break;
      case 'cache-mapping-viz': renderCacheMappingViz(el); break;
      case 'cache-calc': renderCacheCalc(el); break;
    }
  }

  function refresh(id) {
    document.querySelectorAll(`[data-diagram="${id}"]`).forEach(el => renderDiagram(id, el));
  }

  /* ============================================================
     1. Controlled Transfer & Timing Diagram (Ch1 Slide 14)
     ============================================================ */
  function renderControlledTransfer(el) {
    const p = state.ctP;
    const w = p ? 'var(--svg-highlight)' : 'var(--svg-wire)';
    const mk = p ? 'ct-hi' : 'ct-mu';
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">Control Signal <code>P</code>:
          <button class="bit-toggle ${p ? 'on' : ''}" onclick="Diagrams.toggleCT()">${p}</button>
        </div>
        <span class="badge ${p ? 'badge-success' : 'badge-neutral'}">${p ? 'P = 1 → يتم النقل R2 ← R1 عند الحافة الموجبة (t+1)' : 'P = 0 → إشارة Load = 0 (لا يتم النقل)'}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 740 285" width="740" height="285" direction="ltr">
          ${defs('ct')}
          <!-- Panel Titles -->
          <text x="20" y="22" fill="var(--svg-sub)" font-size="11" font-weight="700">BLOCK DIAGRAM — P: R2 ← R1</text>
          <text x="20" y="182" fill="var(--svg-sub)" font-size="11" font-weight="700">TIMING DIAGRAM (Positive-Edge Triggered)</text>
          <line x1="20" y1="162" x2="720" y2="162" stroke="var(--border)" stroke-dasharray="5 4"/>

          <!-- Control Circuit -->
          <rect x="65" y="64" width="135" height="58" rx="9" fill="var(--svg-box)" stroke="${p?'var(--svg-highlight)':'var(--svg-box-stroke)'}" stroke-width="2.2"/>
          <text x="132" y="89" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">Control Circuit</text>
          <text x="132" y="108" text-anchor="middle" fill="var(--svg-sub)" font-size="10">generates P</text>

          <!-- Register R2 (Destination) -->
          <rect x="335" y="48" width="170" height="42" rx="7" fill="var(--svg-box)" stroke="${p?'var(--svg-highlight)':'var(--svg-box-stroke)'}" stroke-width="2.4"/>
          <text x="415" y="74" text-anchor="middle" fill="var(--svg-text)" font-size="14" font-weight="800">R2 (Dest)</text>
          <!-- Clock triangle on R2 -->
          <polygon points="505,63 494,69 505,75" fill="none" stroke="var(--svg-wire-active)" stroke-width="1.8"/>

          <!-- Register R1 (Source) -->
          <rect x="335" y="110" width="170" height="38" rx="7" fill="var(--svg-box)" stroke="var(--svg-box-stroke)" stroke-width="2"/>
          <text x="420" y="134" text-anchor="middle" fill="var(--svg-text)" font-size="14" font-weight="800">R1 (Source)</text>

          <!-- P -> Load wire -->
          <path d="M200 76 H260 V69 H332" fill="none" stroke="${w}" stroke-width="2.5" marker-end="url(#${mk})"/>
          <text x="266" y="61" text-anchor="middle" fill="${w}" font-size="11" font-weight="800">P → Load = ${p}</text>

          <!-- R1 -> R2 (n parallel lines) -->
          <line x1="420" y1="110" x2="420" y2="93" stroke="${w}" stroke-width="2.6" marker-end="url(#${mk})"/>
          <line x1="414" y1="104" x2="426" y2="99" stroke="${w}" stroke-width="1.8"/>
          <text x="434" y="105" fill="var(--svg-sub)" font-size="10" font-weight="700">n bits</text>

          <!-- Shared Clock distribution -->
          <circle cx="585" cy="69" r="3.6" fill="var(--svg-wire-active)"/>
          <line x1="650" y1="69" x2="508" y2="69" stroke="var(--svg-wire-active)" stroke-width="2" marker-end="url(#ct-ac)"/>
          <path d="M585 69 V32 H132 V61" fill="none" stroke="var(--svg-wire-active)" stroke-width="1.9" marker-end="url(#ct-ac)"/>
          <text x="658" y="73" fill="var(--svg-wire-active)" font-size="12" font-weight="800">Clock ↑</text>

          <!-- Timing Diagram -->
          <text x="42" y="218" fill="var(--svg-text)" font-size="12" font-weight="800">Clock</text>
          <path d="M105 222 H155 V195 H225 V222 H295 V195 H365 V222 H435 V195 H505 V222 H590" fill="none" stroke="var(--svg-wire-active)" stroke-width="2.3"/>
          <!-- Rising edge arrows -->
          <line x1="295" y1="224" x2="295" y2="196" stroke="var(--svg-warn)" stroke-width="2" marker-end="url(#ct-wn)"/>
          <text x="295" y="190" text-anchor="middle" fill="var(--svg-warn)" font-size="11" font-weight="800">t</text>
          <line x1="435" y1="224" x2="435" y2="196" stroke="var(--svg-highlight)" stroke-width="2.2" marker-end="url(#ct-hi)"/>
          <text x="435" y="190" text-anchor="middle" fill="var(--svg-highlight)" font-size="11" font-weight="800">t + 1</text>

          <!-- Load waveform -->
          <text x="42" y="262" fill="var(--svg-text)" font-size="12" font-weight="800">Load</text>
          <path d="${p ? 'M105 266 H300 L314 239 H434 L448 266 H590' : 'M105 266 H590'}" fill="none" stroke="${w}" stroke-width="2.6"/>
          <!-- Vertical dashed alignment line at t and t+1 -->
          <line x1="295" y1="225" x2="295" y2="272" stroke="var(--svg-warn)" stroke-dasharray="4 3" stroke-width="1.3"/>
          <line x1="435" y1="225" x2="435" y2="272" stroke="${w}" stroke-dasharray="4 3" stroke-width="1.6"/>
          ${p ? `
            <circle cx="435" cy="240" r="4.5" fill="var(--svg-highlight)"/>
            <line x1="452" y1="242" x2="500" y2="242" stroke="var(--svg-highlight)" stroke-width="1.8" marker-start="url(#ct-hi)"/>
            <text x="508" y="246" fill="var(--svg-highlight)" font-size="11.5" font-weight="800">Transfer occurs at t+1!</text>
          ` : `
            <text x="350" y="254" text-anchor="middle" fill="var(--svg-sub)" font-size="11" font-weight="700">Load stays LOW → R2 unchanged</text>
          `}
        </svg>
        ${legend([{c:'var(--svg-wire-active)',t:'إشارة الـ Clock المشتركة'},{c:'var(--svg-highlight)',t:'مسار النقل الفعال عند P=1'},{c:'var(--svg-warn)',t:'لحظة توليد الشرط t'}])}
        <div class="diagram-caption">نفس الـ Clock تتحكم في <code>Control Circuit</code> وفي المسجل المستقبل <code>R2</code>؛ النقل الفعلي يحدث عند الحافة الموجبة التالية <strong>(t+1)</strong>.</div>
      </div>`;
  }

  /* ============================================================
     2. 4-Register x 4-bit Common Bus System (Ch1 Slide 18)
     ============================================================ */
  function renderCommonBus4(el) {
    const names = ['A', 'B', 'C', 'D'];
    const vals = ['1011', '0110', '1101', '0011'];
    const s = state.busSel;
    const selX = (s >> 1) & 1, selY = s & 1;
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">اختار المسجل (Select <code>x y</code>):</div>
        ${names.map((n, i) => `
          <button class="btn btn-sm ${s === i ? 'btn-primary' : ''}" onclick="Diagrams.setBusSel(${i})">
            ${(i>>1)&1}${i&1} → Reg ${n} (${vals[i]})
          </button>`).join('')}
        <span class="badge badge-success mono">BUS ← Reg ${names[s]} = ${vals[s]}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 780 315" width="780" height="315" direction="ltr">
          ${defs('cb')}
          <!-- 4 Registers at Top -->
          ${names.map((n, i) => {
            const rx = 55 + i * 178;
            const act = s === i;
            return `
              <rect x="${rx}" y="18" width="144" height="58" rx="8" fill="var(--svg-box)" stroke="${act?'var(--svg-highlight)':'var(--svg-box-stroke)'}" stroke-width="${act?2.8:1.8}"/>
              <text x="${rx+72}" y="38" text-anchor="middle" fill="${act?'var(--svg-highlight)':'var(--svg-text)'}" font-size="13" font-weight="800">Register ${n}</text>
              ${[0,1,2,3].map(b => {
                const bx = rx + 10 + b * 31;
                const bit = vals[i][b];
                return `<rect x="${bx}" y="46" width="29" height="22" rx="3" fill="${act?'var(--accent-soft)':'var(--svg-bg)'}" stroke="${act?'var(--svg-highlight)':'var(--svg-box-stroke)'}" stroke-width="1"/>
                        <text x="${bx+14.5}" y="61" text-anchor="middle" fill="${act?'var(--svg-highlight)':'var(--svg-text)'}" font-size="11" font-weight="700">${bit}</text>`;
              }).join('')}
              <text x="${rx+72}" y="12" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">bit 0 &nbsp;&nbsp; 1 &nbsp;&nbsp; 2 &nbsp;&nbsp; 3</text>`;
          }).join('')}

          <!-- Clean routing bus lanes from Register bit b to MUX b input i -->
          ${[0,1,2,3].map(bit => {
            const mx = 55 + bit * 178 + 20; // MUX left x
            return [0,1,2,3].map(reg => {
              const rx = 55 + reg * 178 + 24.5 + bit * 31;
              const laneY = 92 + reg * 11;
              const inX = mx + 14 + reg * 25;
              const act = reg === s;
              if (!act) {
                return `<path d="M${rx} 76 V${laneY} H${inX} V148" fill="none" stroke="var(--svg-wire)" stroke-width="1.15" opacity="0.45"/>`;
              }
              return `<path d="M${rx} 76 V${laneY} H${inX} V145" fill="none" stroke="var(--svg-highlight)" stroke-width="2.5" marker-end="url(#cb-hi)"/>
                      <circle cx="${rx}" cy="${laneY}" r="3" fill="var(--svg-highlight)"/>`;
            }).join('');
          }).join('')}

          <!-- 4 Trapezoid 4x1 Multiplexers -->
          ${[0,1,2,3].map(bit => {
            const mx = 55 + bit * 178 + 20;
            const outX = mx + 52;
            const bval = vals[s][bit];
            return `
              <polygon points="${mx},148 ${mx+104},148 ${mx+90},214 ${mx+14},214" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="2.2"/>
              <text x="${mx+14}" y="162" text-anchor="middle" fill="${s===0?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="9.5" font-weight="800">0</text>
              <text x="${mx+39}" y="162" text-anchor="middle" fill="${s===1?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="9.5" font-weight="800">1</text>
              <text x="${mx+64}" y="162" text-anchor="middle" fill="${s===2?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="9.5" font-weight="800">2</text>
              <text x="${mx+89}" y="162" text-anchor="middle" fill="${s===3?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="9.5" font-weight="800">3</text>
              <text x="${outX}" y="185" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="800">4×1 MUX</text>
              <text x="${outX}" y="201" text-anchor="middle" fill="var(--svg-highlight)" font-size="10.5" font-weight="700">${names[s]}${bit} = ${bval}</text>
              <!-- Output line to 4-line bus -->
              <line x1="${outX}" y1="214" x2="${outX}" y2="270" stroke="var(--svg-highlight)" stroke-width="2.6" marker-end="url(#cb-hi)"/>
              <rect x="${outX-38}" y="274" width="76" height="24" rx="6" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="1.6"/>
              <text x="${outX}" y="290" text-anchor="middle" fill="var(--svg-highlight)" font-size="11" font-weight="800">Line ${bit}: ${bval}</text>`;
          }).join('')}

          <!-- Shared Select Lines x, y -->
          <path d="M18 176 H69" fill="none" stroke="var(--svg-warn)" stroke-width="1.8"/>
          <path d="M18 194 H73" fill="none" stroke="var(--svg-warn)" stroke-width="1.8"/>
          <line x1="48" y1="236" x2="646" y2="236" stroke="var(--svg-warn)" stroke-width="1.6" stroke-dasharray="4 3"/>
          <text x="14" y="179" fill="var(--svg-warn)" font-size="10.5" font-weight="800">x=${selX}</text>
          <text x="14" y="197" fill="var(--svg-warn)" font-size="10.5" font-weight="800">y=${selY}</text>
          <text x="390" y="252" text-anchor="middle" fill="var(--svg-warn)" font-size="10.5" font-weight="700">Shared Select Lines (x, y) = (${selX}, ${selY}) → Selects input #${s} in ALL 4 MUXes</text>
          <text x="390" y="310" text-anchor="middle" fill="var(--svg-sub)" font-size="10.5" font-weight="700">4-Line Common Bus Output = ${vals[s]}</text>
        </svg>
        <div class="diagram-caption">لاحظ كل بت في كل Register بيتوصل بالـ MUX المناظر ليه: <strong>4 مسجلات × 4 بت → 4 MUX، حجم كل واحد 4×1، خطين اختيار (x, y)</strong>.</div>
      </div>`;
  }

  /* ============================================================
     3. 4-bit Binary Adder-Subtractor (Ch1 Slide 29)
     ============================================================ */
  function renderAdderSubtractor(el) {
    const M = state.asM;
    const A = state.asA.padStart(4, '0').slice(-4).replace(/[^01]/g, '0');
    const B = state.asB.padStart(4, '0').slice(-4).replace(/[^01]/g, '0');
    let c = M;
    const bits = [];
    for (let i = 3; i >= 0; i--) {
      const a = +A[i], b = +B[i];
      const bx = b ^ M;
      const sum = a + bx + c;
      const s = sum & 1;
      const cout = sum >> 1;
      bits.unshift({ idx: 3 - i, a, b, bx, cin: c, s, cout });
      c = cout;
    }
    const Sstr = bits.map(x => x.s).join('');
    const Srev = [...bits]; // b3, b2, b1, b0 left-to-right just like Morris Mano!
    const mColor = M ? 'var(--svg-warn)' : 'var(--svg-wire-active)';
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">Mode <code>M</code>:
          <button class="bit-toggle ${M ? 'warn-on' : 'on'}" onclick="Diagrams.toggleASM()">${M}</button>
          <span class="badge ${M ? 'badge-warning' : 'badge-success'}">${M ? "Subtract: A + B' + 1" : 'Add: A + B'}</span>
        </div>
        <div class="ctrl-group">A: <input class="form-input" style="width:76px" maxlength="4" value="${A}" oninput="Diagrams.setAS('asA', this.value)" /></div>
        <div class="ctrl-group">B: <input class="form-input" style="width:76px" maxlength="4" value="${B}" oninput="Diagrams.setAS('asB', this.value)" /></div>
        <span class="badge badge-purple mono">S3S2S1S0 = ${Sstr} | C4 = ${c}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 760 250" width="760" height="250" direction="ltr">
          ${defs('as')}
          <!-- Top M Mode Rail -->
          <line x1="115" y1="24" x2="700" y2="24" stroke="${mColor}" stroke-width="2.4"/>
          <circle cx="700" cy="24" r="3.2" fill="${mColor}"/>
          <text x="710" y="28" fill="${mColor}" font-size="13" font-weight="800">M = ${M}</text>
          <!-- M drops down to C0 of FA0 -->
          <path d="M700 24 V166 H648" fill="none" stroke="${mColor}" stroke-width="2.2" marker-end="url(#${M?'as-wn':'as-ac'})"/>
          <text x="692" y="156" text-anchor="end" fill="${mColor}" font-size="10.5" font-weight="800">C0 = ${M}</text>

          <!-- 4 Stages: FA3 (left) -> FA0 (right) -->
          ${Srev.map((bt, k) => {
            const x = 92 + k * 150;
            const xorX = x + 16;
            const faX = x + 4;
            const ax = x + 78;
            return `
              <!-- Input labels B and A -->
              <text x="${xorX+10}" y="54" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11" font-weight="700">B${bt.idx}=${bt.b}</text>
              <line x1="${xorX+10}" y1="60" x2="${xorX+10}" y2="82" stroke="var(--svg-wire-active)" stroke-width="1.9"/>

              <!-- M tap into XOR -->
              <circle cx="${xorX+24}" cy="24" r="3" fill="${mColor}"/>
              <line x1="${xorX+24}" y1="24" x2="${xorX+24}" y2="82" stroke="${mColor}" stroke-width="1.9"/>

              <!-- Curved IEEE XOR gate (pointing down) -->
              <path d="M${xorX-1} 76 Q${xorX+17} 86 ${xorX+35} 76" fill="none" stroke="${mColor}" stroke-width="1.9"/>
              <path d="M${xorX-1} 82 Q${xorX+17} 92 ${xorX+35} 82 Q${xorX+34} 105 ${xorX+17} 114 Q${xorX} 105 ${xorX-1} 82 Z" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="1.9"/>
              <text x="${xorX+17}" y="99" text-anchor="middle" fill="var(--svg-text)" font-size="8.5" font-weight="800">XOR</text>

              <!-- XOR output to FA -->
              <line x1="${xorX+17}" y1="114" x2="${xorX+17}" y2="140" stroke="var(--svg-highlight)" stroke-width="2.1" marker-end="url(#as-hi)"/>
              <text x="${xorX+7}" y="131" text-anchor="end" fill="var(--svg-highlight)" font-size="10.5" font-weight="800">${bt.bx}</text>

              <!-- A input directly to FA -->
              <text x="${ax}" y="54" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11" font-weight="700">A${bt.idx}=${bt.a}</text>
              <line x1="${ax}" y1="60" x2="${ax}" y2="140" stroke="var(--svg-wire-active)" stroke-width="2" marker-end="url(#as-ac)"/>

              <!-- Full Adder Box -->
              <rect x="${faX}" y="143" width="98" height="46" rx="8" fill="var(--svg-box)" stroke="var(--svg-highlight)" stroke-width="2.2"/>
              <text x="${faX+49}" y="171" text-anchor="middle" fill="var(--svg-text)" font-size="14" font-weight="800">FA ${bt.idx}</text>

              <!-- Carry out arrow to left -->
              ${k > 0 ? `
                <line x1="${faX}" y1="166" x2="${faX-49}" y2="166" stroke="var(--svg-warn)" stroke-width="2" marker-end="url(#as-wn)"/>
                <text x="${faX-24}" y="157" text-anchor="middle" fill="var(--svg-warn)" font-size="10.5" font-weight="700">C${bt.idx+1}=${bt.cout}</text>
              ` : `
                <line x1="${faX}" y1="166" x2="48" y2="166" stroke="var(--svg-warn)" stroke-width="2.4" marker-end="url(#as-wn)"/>
                <rect x="6" y="152" width="40" height="28" rx="6" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="1.8"/>
                <text x="26" y="170" text-anchor="middle" fill="var(--svg-warn)" font-size="11.5" font-weight="800">C4=${c}</text>
              `}

              <!-- Sum output arrow down -->
              <line x1="${faX+49}" y1="189" x2="${faX+49}" y2="213" stroke="var(--svg-highlight)" stroke-width="2.3" marker-end="url(#as-hi)"/>
              <rect x="${faX+20}" y="216" width="58" height="24" rx="5" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="1.6"/>
              <text x="${faX+49}" y="232" text-anchor="middle" fill="var(--svg-highlight)" font-size="12" font-weight="800">S${bt.idx} = ${bt.s}</text>`;
          }).join('')}
        </svg>
        ${legend([{c:'var(--svg-wire-active)',t:'مدخلات A و B'},{c:'var(--svg-warn)',t:'خط الوضع M والـ Carry'},{c:'var(--svg-highlight)',t:'ناتج XOR والخرج النهائي S'}])}
        <div class="diagram-caption">جرّب مثال الميد ترم: <code>M=1, A=1110, B=1001</code> → <code>S3S2S1S0 = 0101, C4 = 1</code>! ومكوّناتها: <strong>4 Full Adders + 4 XOR gates</strong>.</div>
      </div>`;
  }

  /* ============================================================
     4. Arithmetic Circuit — Slide 30 (THE #1 Exam Diagram!)
     ============================================================ */
  const ARITH_ROWS = [
    { s: '000', y: 'B',  out: 'D = A + B',      op: 'Add' },
    { s: '001', y: 'B',  out: 'D = A + B + 1',  op: 'Add with carry' },
    { s: '010', y: "B'", out: "D = A + B'",     op: 'Subtract with borrow (A−B−1)' },
    { s: '011', y: "B'", out: "D = A + B' + 1", op: 'Subtract (A−B)' },
    { s: '100', y: '0',  out: 'D = A',          op: 'Transfer A' },
    { s: '101', y: '0',  out: 'D = A + 1',      op: 'Increment A' },
    { s: '110', y: '1',  out: 'D = A − 1',      op: 'Decrement A' },
    { s: '111', y: '1',  out: 'D = A',          op: 'Transfer A (A−1+1)' }
  ];

  function renderArithmeticCircuit(el) {
    const code = `${state.acS1}${state.acS0}${state.acCin}`;
    const muxIdx = (state.acS1 << 1) | state.acS0;
    const row = ARITH_ROWS[parseInt(code, 2)];
    const yW = (i) => muxIdx === i ? 'var(--svg-highlight)' : 'var(--svg-wire)';
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group"><code>S1</code> <button class="bit-toggle ${state.acS1 ? 'on' : ''}" onclick="Diagrams.toggleAC('acS1')">${state.acS1}</button></div>
        <div class="ctrl-group"><code>S0</code> <button class="bit-toggle ${state.acS0 ? 'on' : ''}" onclick="Diagrams.toggleAC('acS0')">${state.acS0}</button></div>
        <div class="ctrl-group"><code>Cin</code> <button class="bit-toggle ${state.acCin ? 'warn-on' : ''}" onclick="Diagrams.toggleAC('acCin')">${state.acCin}</button></div>
        <span class="badge badge-success mono">S1S0Cin = ${code} → ${row.out} (${row.op})</span>
      </div>
      <div class="grid-2" style="align-items:center">
        <div class="diagram-box" style="margin:0">
          <svg viewBox="0 0 460 250" width="460" height="250" direction="ltr">
            ${defs('arc')}
            <!-- Cin -->
            <text x="16" y="28" fill="var(--svg-warn)" font-size="11.5" font-weight="800">Cin=${state.acCin}</text>
            <path d="M62 24 H352 V68" fill="none" stroke="${state.acCin?'var(--svg-warn)':'var(--svg-wire)'}" stroke-width="${state.acCin?2.4:1.6}" marker-end="url(#${state.acCin?'arc-wn':'arc-mu'})"/>
            <text x="360" y="64" fill="var(--svg-warn)" font-size="10">C0</text>
            <!-- S1, S0 -->
            <text x="16" y="50" fill="var(--svg-sub)" font-size="11" font-weight="700">S1=${state.acS1}</text>
            <path d="M58 46 H204 V86" fill="none" stroke="var(--svg-sub)" stroke-width="1.6"/>
            <text x="16" y="70" fill="var(--svg-sub)" font-size="11" font-weight="700">S0=${state.acS0}</text>
            <path d="M58 66 H226 V92" fill="none" stroke="var(--svg-sub)" stroke-width="1.6"/>
            <!-- A_i -->
            <text x="16" y="96" fill="var(--svg-wire-active)" font-size="12" font-weight="800">A_i</text>
            <line x1="48" y1="92" x2="310" y2="92" stroke="var(--svg-wire-active)" stroke-width="2.2" marker-end="url(#arc-ac)"/>
            <!-- B_i + NOT gate -->
            <text x="16" y="130" fill="var(--svg-wire-active)" font-size="12" font-weight="800">B_i</text>
            <line x1="48" y1="126" x2="174" y2="126" stroke="${yW(0)}" stroke-width="${muxIdx===0?2.8:1.6}"/>
            <circle cx="76" cy="126" r="3.4" fill="var(--svg-wire-active)"/>
            <path d="M76 126 V152 H102" fill="none" stroke="${yW(1)}" stroke-width="${muxIdx===1?2.4:1.6}"/>
            <polygon points="102,142 102,162 122,152" fill="var(--svg-gate)" stroke="${yW(1)}" stroke-width="1.8"/>
            <circle cx="126" cy="152" r="3.6" fill="var(--svg-bg)" stroke="${yW(1)}" stroke-width="1.8"/>
            <line x1="130" y1="152" x2="174" y2="152" stroke="${yW(1)}" stroke-width="${muxIdx===1?2.8:1.6}"/>
            <!-- Logic 0 & 1 -->
            <text x="148" y="182" text-anchor="end" fill="${yW(2)}" font-size="12" font-weight="800">0</text>
            <line x1="154" y1="178" x2="174" y2="178" stroke="${yW(2)}" stroke-width="${muxIdx===2?2.8:1.6}"/>
            <text x="148" y="208" text-anchor="end" fill="${yW(3)}" font-size="12" font-weight="800">1</text>
            <line x1="154" y1="204" x2="174" y2="204" stroke="${yW(3)}" stroke-width="${muxIdx===3?2.8:1.6}"/>

            <!-- Trapezoid 4x1 MUX -->
            <polygon points="174,80 256,98 256,204 174,222" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="2.2"/>
            <text x="186" y="130" fill="${muxIdx===0?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">0</text>
            <text x="186" y="156" fill="${muxIdx===1?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">1</text>
            <text x="186" y="182" fill="${muxIdx===2?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">2</text>
            <text x="186" y="208" fill="${muxIdx===3?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">3</text>
            <text x="219" y="148" text-anchor="middle" fill="var(--svg-text)" font-size="12" font-weight="800">4×1</text>
            <text x="219" y="164" text-anchor="middle" fill="var(--svg-text)" font-size="12" font-weight="800">MUX</text>
            <text x="219" y="184" text-anchor="middle" fill="var(--svg-highlight)" font-size="11" font-weight="800">Y=${row.y}</text>

            <!-- MUX Y -> FA -->
            <line x1="256" y1="152" x2="310" y2="152" stroke="var(--svg-highlight)" stroke-width="2.6" marker-end="url(#arc-hi)"/>
            <text x="283" y="144" text-anchor="middle" fill="var(--svg-highlight)" font-size="11" font-weight="800">Y_i</text>

            <!-- Full Adder -->
            <rect x="313" y="70" width="78" height="106" rx="9" fill="var(--svg-box)" stroke="var(--svg-highlight)" stroke-width="2.4"/>
            <text x="322" y="96" fill="var(--svg-sub)" font-size="10">X_i</text>
            <text x="322" y="156" fill="var(--svg-sub)" font-size="10">Y_i</text>
            <text x="357" y="128" text-anchor="middle" fill="var(--svg-text)" font-size="16" font-weight="800">FA</text>
            <!-- Carry out -->
            <line x1="352" y1="176" x2="352" y2="212" stroke="var(--svg-warn)" stroke-width="2" marker-end="url(#arc-wn)"/>
            <text x="362" y="206" fill="var(--svg-warn)" font-size="11" font-weight="700">C_{i+1}</text>
            <!-- Output D_i -->
            <line x1="391" y1="123" x2="430" y2="123" stroke="var(--svg-highlight)" stroke-width="2.8" marker-end="url(#arc-hi)"/>
            <text x="444" y="127" text-anchor="middle" fill="var(--svg-highlight)" font-size="13" font-weight="800">D_i</text>
            <!-- Result Banner -->
            <rect x="130" y="224" width="200" height="22" rx="11" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="1.3"/>
            <text x="230" y="239" text-anchor="middle" fill="var(--svg-highlight)" font-size="11.5" font-weight="800">${row.out}</text>
          </svg>
        </div>
        <div class="table-wrap" style="margin:0">
          <table class="ltr-table" style="font-size:0.83rem">
            <thead><tr><th>S1S0Cin</th><th>Y</th><th>Output</th><th>Microoperation</th></tr></thead>
            <tbody>
              ${ARITH_ROWS.map(r => `<tr class="${r.s === code ? 'row-active' : ''}" style="cursor:pointer" onclick="Diagrams.setAC('${r.s}')">
                <td class="mono">${r.s}</td><td class="mono">${r.y}</td><td class="mono">${r.out}</td><td>${r.op}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  /* ============================================================
     5. Logic Circuit 4x1 MUX (Ch1 Slide 33)
     ============================================================ */
  function renderLogicUnit(el) {
    const sel = (state.luS1 << 1) | state.luS0;
    const ops = [
      { n: 'AND', sym: '∧', fn: (a,b) => a & b },
      { n: 'OR',  sym: '∨', fn: (a,b) => a | b },
      { n: 'XOR', sym: '⊕', fn: (a,b) => a ^ b },
      { n: 'NOT', sym: "'", fn: (a) => a ^ 1 }
    ];
    const A = state.luA.padStart(4,'0').slice(-4).replace(/[^01]/g,'0');
    const B = state.luB.padStart(4,'0').slice(-4).replace(/[^01]/g,'0');
    const res = A.split('').map((c,i) => ops[sel].fn(+c, +B[i])).join('');
    const vals = ops.map(o => A.split('').map((c,i) => o.fn(+c, +B[i])).join(''));
    const gc = (i) => sel === i ? 'var(--svg-highlight)' : 'var(--svg-box-stroke)';
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">A: <input class="form-input" style="width:74px" maxlength="4" value="${A}" oninput="Diagrams.setLU('luA', this.value)" /></div>
        <div class="ctrl-group">B: <input class="form-input" style="width:74px" maxlength="4" value="${B}" oninput="Diagrams.setLU('luB', this.value)" /></div>
        ${ops.map((o,i) => `<button class="btn btn-sm ${sel===i?'btn-primary':''}" onclick="Diagrams.setLUSel(${i})">${(i>>1)&1}${i&1}: ${o.n}</button>`).join('')}
        <span class="badge badge-success mono">F = ${res}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 600 225" width="600" height="225" direction="ltr">
          ${defs('lu')}
          <!-- Vertical Input Rails A and B -->
          <text x="48" y="22" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11.5" font-weight="800">A = ${A}</text>
          <line x1="48" y1="28" x2="48" y2="180" stroke="var(--svg-wire-active)" stroke-width="2"/>
          <text x="96" y="22" text-anchor="middle" fill="var(--svg-warn)" font-size="11.5" font-weight="800">B = ${B}</text>
          <line x1="96" y1="28" x2="96" y2="140" stroke="var(--svg-warn)" stroke-width="2"/>

          <!-- Connections to 4 Logic Gates -->
          <!-- Gate 0: AND (y=48) -->
          <circle cx="48" cy="42" r="2.8" fill="var(--svg-wire-active)"/><line x1="48" y1="42" x2="150" y2="42" stroke="var(--svg-wire-active)" stroke-width="1.5"/>
          <circle cx="96" cy="54" r="2.8" fill="var(--svg-warn)"/><line x1="96" y1="54" x2="150" y2="54" stroke="var(--svg-warn)" stroke-width="1.5"/>
          <path d="M150 32 H178 A16 16 0 0 1 178 64 H150 Z" fill="var(--svg-gate)" stroke="${gc(0)}" stroke-width="${sel===0?2.6:1.7}"/>
          <text x="171" y="52" text-anchor="middle" fill="var(--svg-text)" font-size="9.5" font-weight="800">AND</text>

          <!-- Gate 1: OR (y=92) -->
          <circle cx="48" cy="86" r="2.8" fill="var(--svg-wire-active)"/><line x1="48" y1="86" x2="154" y2="86" stroke="var(--svg-wire-active)" stroke-width="1.5"/>
          <circle cx="96" cy="98" r="2.8" fill="var(--svg-warn)"/><line x1="96" y1="98" x2="154" y2="98" stroke="var(--svg-warn)" stroke-width="1.5"/>
          <path d="M148 76 Q158 92 148 108 H172 Q192 108 200 92 Q192 76 172 76 Z" fill="var(--svg-gate)" stroke="${gc(1)}" stroke-width="${sel===1?2.6:1.7}"/>
          <text x="173" y="96" text-anchor="middle" fill="var(--svg-text)" font-size="9.5" font-weight="800">OR</text>

          <!-- Gate 2: XOR (y=136) -->
          <circle cx="48" cy="130" r="2.8" fill="var(--svg-wire-active)"/><line x1="48" y1="130" x2="150" y2="130" stroke="var(--svg-wire-active)" stroke-width="1.5"/>
          <circle cx="96" cy="142" r="2.8" fill="var(--svg-warn)"/><line x1="96" y1="142" x2="150" y2="142" stroke="var(--svg-warn)" stroke-width="1.5"/>
          <path d="M143 120 Q153 136 143 152" fill="none" stroke="${gc(2)}" stroke-width="1.8"/>
          <path d="M149 120 Q159 136 149 152 H173 Q193 152 201 136 Q193 120 173 120 Z" fill="var(--svg-gate)" stroke="${gc(2)}" stroke-width="${sel===2?2.6:1.7}"/>
          <text x="174" y="140" text-anchor="middle" fill="var(--svg-text)" font-size="9" font-weight="800">XOR</text>

          <!-- Gate 3: NOT A (y=180) -->
          <line x1="48" y1="180" x2="152" y2="180" stroke="var(--svg-wire-active)" stroke-width="1.5"/>
          <polygon points="152,167 152,193 184,180" fill="var(--svg-gate)" stroke="${gc(3)}" stroke-width="${sel===3?2.6:1.7}"/>
          <circle cx="189" cy="180" r="4.5" fill="var(--svg-bg)" stroke="${gc(3)}" stroke-width="1.8"/>
          <text x="165" y="183" text-anchor="middle" fill="var(--svg-text)" font-size="8.5" font-weight="800">NOT</text>

          <!-- Gate Outputs to MUX -->
          ${[48, 92, 136, 180].map((y, i) => `
            <line x1="${i===3?194:201}" y1="${y}" x2="320" y2="${y}" stroke="${sel===i?'var(--svg-highlight)':'var(--svg-wire)'}" stroke-width="${sel===i?2.8:1.4}" marker-end="url(#${sel===i?'lu-hi':'lu-mu'})"/>
            <text x="260" y="${y-6}" text-anchor="middle" fill="${sel===i?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="10.5" font-weight="700">${vals[i]}</text>`).join('')}

          <!-- Trapezoid 4x1 MUX -->
          <polygon points="322,30 422,52 422,176 322,198" fill="var(--svg-box)" stroke="var(--svg-wire-active)" stroke-width="2.4"/>
          ${[48, 92, 136, 180].map((y, i) => `<text x="334" y="${y+4}" fill="${sel===i?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">${i}</text>`).join('')}
          <text x="376" y="110" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">4×1</text>
          <text x="376" y="128" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">MUX</text>

          <!-- Select lines S1, S0 at bottom -->
          <line x1="358" y1="214" x2="358" y2="191" stroke="var(--svg-warn)" stroke-width="2"/>
          <line x1="386" y1="214" x2="386" y2="185" stroke="var(--svg-warn)" stroke-width="2"/>
          <text x="358" y="223" text-anchor="middle" fill="var(--svg-warn)" font-size="10" font-weight="800">S1=${state.luS1}</text>
          <text x="386" y="223" text-anchor="middle" fill="var(--svg-warn)" font-size="10" font-weight="800">S0=${state.luS0}</text>

          <!-- Output F -->
          <line x1="422" y1="114" x2="486" y2="114" stroke="var(--svg-highlight)" stroke-width="3" marker-end="url(#lu-hi)"/>
          <rect x="490" y="96" width="94" height="36" rx="8" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="2"/>
          <text x="537" y="119" text-anchor="middle" fill="var(--svg-highlight)" font-size="13" font-weight="800">F = ${res}</text>
        </svg>
        <div class="diagram-caption">Hardware Logic Unit (Slide 33): بوابات <code>AND, OR, XOR, NOT</code> متصلة بـ <code>4×1 MUX</code>. الاختيار بـ <code>S1 S0</code>: 00=AND، 01=OR، 10=XOR، 11=NOT.</div>
      </div>`;
  }

  /* ============================================================
     6. ALSU Block Diagram (Ch1 Slide 50)
     ============================================================ */
  function renderALSU(el) {
    const opts = [
      { l: '0000', c: 0, o: 'F = A', f: 'Transfer A', p: 'arith' },
      { l: '0000', c: 1, o: 'F = A + 1', f: 'Increment A', p: 'arith' },
      { l: '0001', c: 0, o: 'F = A + B', f: 'Addition', p: 'arith' },
      { l: '0001', c: 1, o: 'F = A + B + 1', f: 'Add with carry', p: 'arith' },
      { l: '0010', c: 0, o: "F = A + B'", f: 'Sub w/ borrow', p: 'arith' },
      { l: '0010', c: 1, o: "F = A + B' + 1", f: 'Subtraction', p: 'arith' },
      { l: '0011', c: 0, o: 'F = A − 1', f: 'Decrement A', p: 'arith' },
      { l: '0011', c: 1, o: 'F = A', f: 'Transfer A', p: 'arith' },
      { l: '0100', c: 'X', o: 'F = A ∧ B', f: 'AND', p: 'logic' },
      { l: '0101', c: 'X', o: 'F = A ∨ B', f: 'OR', p: 'logic' },
      { l: '0110', c: 'X', o: 'F = A ⊕ B', f: 'XOR', p: 'logic' },
      { l: '0111', c: 'X', o: "F = A'", f: 'Complement A', p: 'logic' },
      { l: '10XX', c: 'X', o: 'F = shr A', f: 'Shift Right', p: 'shr' },
      { l: '11XX', c: 'X', o: 'F = shl A', f: 'Shift Left', p: 'shl' }
    ];
    const sel = opts[state.alsuS] || opts[0];
    const s32 = sel.l.slice(0, 2);
    const ac = (k) => sel.p === k ? 'var(--svg-highlight)' : 'var(--svg-wire)';
    el.innerHTML = `
      <div class="diagram-controls">
        <label class="ctrl-group">اختار عملية ALSU:
          <select class="form-select" onchange="Diagrams.setALSU(+this.value)">
            ${opts.map((x,i) => `<option value="${i}" ${i===state.alsuS?'selected':''}>S3S2S1S0 = ${x.l} (Cin=${x.c}) — ${x.f}</option>`).join('')}
          </select>
        </label>
        <span class="badge badge-success mono">${sel.o}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 680 265" width="680" height="265" direction="ltr">
          ${defs('al')}
          <!-- Left Input Rails -->
          <text x="18" y="34" fill="var(--svg-warn)" font-size="11" font-weight="800">S3 S2 S1 S0</text>
          <path d="M98 30 H448 V48" fill="none" stroke="var(--svg-warn)" stroke-width="1.9"/>
          <circle cx="136" cy="30" r="2.8" fill="var(--svg-warn)"/>
          <path d="M136 30 V82 H182" fill="none" stroke="var(--svg-warn)" stroke-width="1.6"/>
          <circle cx="136" cy="82" r="2.8" fill="var(--svg-warn)"/>
          <path d="M136 82 V146 H182" fill="none" stroke="var(--svg-warn)" stroke-width="1.6"/>

          <!-- C_i / C_{i+1} on Arithmetic Circuit -->
          <line x1="274" y1="36" x2="274" y2="54" stroke="var(--svg-warn)" stroke-width="1.8" marker-end="url(#al-wn)"/>
          <text x="284" y="47" fill="var(--svg-warn)" font-size="10.5" font-weight="700">C_i = ${sel.c}</text>
          <line x1="274" y1="114" x2="274" y2="128" stroke="var(--svg-warn)" stroke-width="1.6" marker-end="url(#al-wn)"/>
          <text x="284" y="125" fill="var(--svg-warn)" font-size="9.5">C_{i+1}</text>

          <!-- A_i & B_i Inputs -->
          <text x="18" y="102" fill="var(--svg-wire-active)" font-size="12" font-weight="800">A_i</text>
          <path d="M48 98 H182" fill="none" stroke="var(--svg-wire-active)" stroke-width="2"/>
          <circle cx="110" cy="98" r="2.8" fill="var(--svg-wire-active)"/>
          <path d="M110 98 V158 H182" fill="none" stroke="var(--svg-wire-active)" stroke-width="1.8"/>

          <text x="18" y="176" fill="var(--svg-wire-active)" font-size="12" font-weight="800">B_i</text>
          <path d="M48 172 H182" fill="none" stroke="var(--svg-wire-active)" stroke-width="2"/>
          <circle cx="122" cy="172" r="2.8" fill="var(--svg-wire-active)"/>
          <path d="M122 172 V106 H182" fill="none" stroke="var(--svg-wire-active)" stroke-width="1.8"/>

          <!-- Arithmetic Circuit Box -->
          <rect x="184" y="56" width="180" height="58" rx="9" fill="var(--svg-box)" stroke="${ac('arith')}" stroke-width="${sel.p==='arith'?2.8:1.8}"/>
          <text x="274" y="83" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">Arithmetic Circuit</text>
          <text x="274" y="101" text-anchor="middle" fill="var(--svg-sub)" font-size="10">S3S2 = 00</text>

          <!-- Logic Circuit Box -->
          <rect x="184" y="132" width="180" height="52" rx="9" fill="var(--svg-box)" stroke="${ac('logic')}" stroke-width="${sel.p==='logic'?2.8:1.8}"/>
          <text x="274" y="156" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">Logic Circuit</text>
          <text x="274" y="172" text-anchor="middle" fill="var(--svg-sub)" font-size="10">S3S2 = 01</text>

          <!-- 4 Inputs into Output 4x1 MUX -->
          <line x1="364" y1="84" x2="430" y2="84" stroke="${ac('arith')}" stroke-width="${sel.p==='arith'?3:1.5}" marker-end="url(#${sel.p==='arith'?'al-hi':'al-mu'})"/>
          <text x="396" y="77" text-anchor="middle" fill="${ac('arith')}" font-size="10.5" font-weight="800">D_i</text>

          <path d="M364 158 H402 V124 H430" fill="none" stroke="${ac('logic')}" stroke-width="${sel.p==='logic'?3:1.5}" marker-end="url(#${sel.p==='logic'?'al-hi':'al-mu'})"/>
          <text x="383" y="151" text-anchor="middle" fill="${ac('logic')}" font-size="10.5" font-weight="800">E_i</text>

          <text x="182" y="210" text-anchor="end" fill="${ac('shr')}" font-size="11.5" font-weight="800">A_{i−1} (shr)</text>
          <path d="M190 206 H414 V162 H430" fill="none" stroke="${ac('shr')}" stroke-width="${sel.p==='shr'?3:1.5}" marker-end="url(#${sel.p==='shr'?'al-hi':'al-mu'})"/>

          <text x="182" y="236" text-anchor="end" fill="${ac('shl')}" font-size="11.5" font-weight="800">A_{i+1} (shl)</text>
          <path d="M190 232 H422 V200 H430" fill="none" stroke="${ac('shl')}" stroke-width="${sel.p==='shl'?3:1.5}" marker-end="url(#${sel.p==='shl'?'al-hi':'al-mu'})"/>

          <!-- Output 4x1 MUX (Trapezoid) -->
          <polygon points="432,50 532,74 532,208 432,232" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="2.4"/>
          <text x="444" y="88" fill="${sel.p==='arith'?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">0</text>
          <text x="444" y="128" fill="${sel.p==='logic'?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">1</text>
          <text x="444" y="166" fill="${sel.p==='shr'?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">2</text>
          <text x="444" y="204" fill="${sel.p==='shl'?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="800">3</text>
          <text x="486" y="136" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">4×1</text>
          <text x="486" y="154" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">MUX</text>
          <text x="486" y="176" text-anchor="middle" fill="var(--svg-warn)" font-size="10.5" font-weight="800">S3S2=${s32}</text>

          <!-- Output F_i -->
          <line x1="532" y1="141" x2="582" y2="141" stroke="var(--svg-highlight)" stroke-width="3" marker-end="url(#al-hi)"/>
          <rect x="586" y="122" width="84" height="38" rx="8" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="2"/>
          <text x="628" y="146" text-anchor="middle" fill="var(--svg-highlight)" font-size="12.5" font-weight="800">F_i</text>
        </svg>
        <div class="diagram-caption">وحدة <strong>ALSU</strong> كاملة: المدخلين <code>S3 S2</code> يختاروا الوحدة (00 حسابي، 01 منطقي، 10 إزاحة يمين، 11 إزاحة شمال)، بينما <code>S1 S0 Cin</code> يحددوا العملية الفرعية!</div>
      </div>`;
  }

  /* ============================================================
     7. Basic Computer 16-bit Common Bus (Ch2 Slide 61–62)
     ============================================================ */
  function renderBCBus(el) {
    const regs = [
      { id: 7, name: 'Memory 4096×16', sub: 'Write | Read | Addr', y: 24,  h: 44, b: '111' },
      { id: 1, name: 'AR', sub: '12-bit  LD | INR | CLR', y: 78,  h: 34, b: '001' },
      { id: 2, name: 'PC', sub: '12-bit  LD | INR | CLR', y: 120, h: 34, b: '010' },
      { id: 3, name: 'DR', sub: '16-bit  LD | INR | CLR', y: 162, h: 34, b: '011' },
      { id: 4, name: 'AC', sub: '16-bit  ALU ← AC, DR, INPR', y: 212, h: 34, b: '100' },
      { id: 5, name: 'IR', sub: '16-bit  LD only', y: 262, h: 34, b: '101' },
      { id: 6, name: 'TR', sub: '16-bit  LD | INR | CLR', y: 304, h: 34, b: '110' }
    ];
    const infoMap = {
      0: 'لا يوجد مصدر مختار على الـ Bus حالياً.',
      1: 'AR (12-bit): يُملأ أعلى 4 بتات بأصفار (0000) على الـ Bus.',
      2: 'PC (12-bit): يُملأ أعلى 4 بتات بأصفار (0000) — يُستخدم في T0: AR ← PC.',
      3: 'DR (16-bit): يضع الـ Operand الكامل على الـ Bus.',
      4: 'AC (16-bit): مخرج الـ Accumulator للـ Bus أو الـ ALU.',
      5: 'IR (16-bit): يحمل كود التعليمة (لا يملك INR أو CLR).',
      6: 'TR (16-bit): المسجل المؤقت (يُستخدم في Interrupt لحفظ PC).',
      7: 'Memory (4096×16): تُقرأ الكلمة عند العنوان AR وتُوضع على الـ Bus.'
    };
    const cur = state.bcBus;
    const selBin = cur.toString(2).padStart(3, '0');
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group"><code>S2 S1 S0</code>:</div>
        ${[0,1,2,3,4,5,6,7].map(i => {
          const lb = ['None','AR','PC','DR','AC','IR','TR','Mem'][i];
          return `<button class="btn btn-sm ${cur===i?'btn-primary':''}" onclick="Diagrams.setBCBus(${i})">${i.toString(2).padStart(3,'0')}: ${lb}</button>`;
        }).join('')}
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 650 385" width="650" height="385" direction="ltr">
          ${defs('bcb')}
          <!-- Outer Common Bus Loop -->
          <path d="M555 20 V360 H65 V44" fill="none" stroke="var(--svg-wire-active)" stroke-width="5"/>
          <text x="310" y="378" text-anchor="middle" fill="var(--svg-wire-active)" font-size="12" font-weight="800">← 16-bit Common Bus →</text>

          <!-- Bus Selector Box -->
          <rect x="495" y="4" width="120" height="28" rx="6" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="1.8"/>
          <text x="555" y="22" text-anchor="middle" fill="var(--svg-warn)" font-size="11" font-weight="800">S2S1S0 = ${selBin}</text>

          <!-- Registers -->
          ${regs.map(r => {
            const act = cur === r.id;
            const cy = r.y + r.h / 2;
            return `
              <!-- Bus Input -> Reg (left side) -->
              <line x1="65" y1="${cy}" x2="188" y2="${cy}" stroke="var(--svg-wire)" stroke-width="1.6" marker-end="url(#bcb-mu)"/>
              <!-- Reg Box -->
              <rect x="192" y="${r.y}" width="225" height="${r.h}" rx="7" fill="var(--svg-box)" stroke="${act?'var(--svg-highlight)':'var(--svg-box-stroke)'}" stroke-width="${act?2.8:1.8}"/>
              <text x="208" y="${cy+4}" fill="${act?'var(--svg-highlight)':'var(--svg-text)'}" font-size="12.5" font-weight="800">${r.name}</text>
              <text x="406" y="${cy+3}" text-anchor="end" fill="var(--svg-sub)" font-size="9">${r.sub}</text>
              <!-- Reg Output -> Common Bus (right side) -->
              <line x1="417" y1="${cy}" x2="550" y2="${cy}" stroke="${act?'var(--svg-highlight)':'var(--svg-wire)'}" stroke-width="${act?3:1.5}" marker-end="url(#${act?'bcb-hi':'bcb-mu'})"/>
              <rect x="524" y="${cy-9}" width="20" height="18" rx="4" fill="${act?'var(--svg-highlight)':'var(--svg-gate)'}"/>
              <text x="534" y="${cy+4}" text-anchor="middle" fill="${act?'#052e1e':'var(--svg-text)'}" font-size="10" font-weight="800">${r.id}</text>`;
          }).join('')}

          <!-- ALU + E block feeding AC -->
          <rect x="92" y="210" width="68" height="38" rx="6" fill="var(--svg-gate)" stroke="var(--svg-warn)" stroke-width="1.8"/>
          <text x="126" y="233" text-anchor="middle" fill="var(--svg-warn)" font-size="11.5" font-weight="800">ALU + E</text>
          <line x1="160" y1="229" x2="189" y2="229" stroke="var(--svg-warn)" stroke-width="2" marker-end="url(#bcb-wn)"/>

          <!-- OUTR (destination only from bus) -->
          <line x1="65" y1="346" x2="188" y2="346" stroke="var(--svg-wire)" stroke-width="1.6" marker-end="url(#bcb-mu)"/>
          <rect x="192" y="344" width="225" height="20" rx="5" fill="var(--svg-box)" stroke="var(--svg-box-stroke)" stroke-width="1.4"/>
          <text x="304" y="358" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5" font-weight="700">OUTR (8-bit, LD only — output from Bus low byte)</text>
        </svg>
        <div class="callout callout-success" style="margin:0.5rem 0 0;direction:rtl">
          <strong>المسار النشط:</strong> <code>S2S1S0 = ${selBin}</code> ⇒ ${infoMap[cur]}
        </div>
      </div>`;
  }

  /* ============================================================
     8. Addressing Modes & Live 16-bit Format (Ch2 Slide 55–56)
     ============================================================ */
  function renderAddressingModes(el) {
    const I = state.addrI, op = state.addrOp, addr = state.addrHex.replace(/[^0-9a-fA-F]/g,'').padStart(3,'0').slice(-3).toUpperCase();
    const firstNibble = ((I << 3) | op).toString(16).toUpperCase();
    const hex = firstNibble + addr;
    const isRRI = op === 7 && I === 0;
    const isIO  = op === 7 && I === 1;
    const ops = ['AND','ADD','LDA','STA','BUN','BSA','ISZ','RRI/IO'];
    const kind = isRRI ? 'Register-Reference (7xxx)' : isIO ? 'Input-Output (Fxxx)' : (I ? 'Indirect Memory-Ref (8xxx–Exxx)' : 'Direct Memory-Ref (0xxx–6xxx)');
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">Bit 15 (<code>I</code>): <button class="bit-toggle ${I?'warn-on':'on'}" onclick="Diagrams.toggleAddrI()">${I}</button></div>
        <div class="ctrl-group">Opcode (14–12):
          <select class="form-select" onchange="Diagrams.setAddrOp(+this.value)">
            ${ops.map((n,i)=>`<option value="${i}" ${i===op?'selected':''}>${i.toString(2).padStart(3,'0')} — ${n}</option>`).join('')}
          </select>
        </div>
        <div class="ctrl-group">Address (11–0): <input class="form-input" style="width:74px" maxlength="3" value="${addr}" oninput="Diagrams.setAddrHex(this.value)" /></div>
      </div>
      <div class="grid-2" style="align-items:center">
        <div class="card" style="margin:0;text-align:center">
          <div class="muted" style="font-size:0.8rem">Hex Code الناتج</div>
          <div class="mono accent" style="font-size:2.1rem;font-weight:900">${hex}</div>
          <div class="badge ${isIO?'badge-purple':isRRI?'badge-warning':I?'badge-danger':'badge-success'} mt-1">${kind}</div>
          <div class="mono muted mt-1" style="font-size:0.8rem">[${I}] [${op.toString(2).padStart(3,'0')}] [${parseInt(addr,16).toString(2).padStart(12,'0')}]</div>
        </div>
        <div class="diagram-box" style="margin:0">
          <svg viewBox="0 0 430 165" width="430" height="165" direction="ltr">
            ${defs('adm')}
            <!-- Instruction Word -->
            <text x="16" y="20" fill="var(--svg-sub)" font-size="9.5">15 &nbsp;&nbsp; 14–12 &nbsp;&nbsp;&nbsp;&nbsp; 11–0</text>
            <rect x="14" y="26" width="32" height="32" fill="${I?'var(--warning-soft)':'var(--success-soft)'}" stroke="${I?'var(--svg-warn)':'var(--svg-highlight)'}" stroke-width="2"/>
            <text x="30" y="47" text-anchor="middle" fill="${I?'var(--svg-warn)':'var(--svg-highlight)'}" font-size="12" font-weight="800">${I}</text>
            <rect x="46" y="26" width="58" height="32" fill="var(--svg-box)" stroke="var(--svg-wire-active)" stroke-width="2"/>
            <text x="75" y="47" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">${ops[op].slice(0,3)}</text>
            <rect x="104" y="26" width="70" height="32" fill="var(--svg-box)" stroke="var(--svg-wire-active)" stroke-width="2"/>
            <text x="139" y="47" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11.5" font-weight="800">${addr}</text>

            ${I === 0 ? `
              <line x1="174" y1="42" x2="238" y2="42" stroke="var(--svg-highlight)" stroke-width="2.4" marker-end="url(#adm-hi)"/>
              <rect x="242" y="22" width="170" height="40" rx="7" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="2.2"/>
              <text x="327" y="40" text-anchor="middle" fill="var(--svg-highlight)" font-size="11" font-weight="800">M[${addr}] = Operand</text>
              <text x="327" y="55" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">EA = ${addr}</text>
              <text x="215" y="120" text-anchor="middle" fill="var(--svg-highlight)" font-size="13" font-weight="800">Direct: 1 Memory Access → EA = ${addr}</text>
            ` : `
              <line x1="174" y1="42" x2="238" y2="42" stroke="var(--svg-warn)" stroke-width="2.4" marker-end="url(#adm-wn)"/>
              <rect x="242" y="22" width="170" height="38" rx="7" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="2"/>
              <text x="327" y="46" text-anchor="middle" fill="var(--svg-warn)" font-size="11" font-weight="800">M[${addr}] → holds EA</text>
              <line x1="327" y1="60" x2="327" y2="96" stroke="var(--svg-highlight)" stroke-width="2.4" marker-end="url(#adm-hi)"/>
              <rect x="242" y="100" width="170" height="40" rx="7" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="2.2"/>
              <text x="327" y="124" text-anchor="middle" fill="var(--svg-highlight)" font-size="11" font-weight="800">M[EA] = Operand</text>
              <text x="120" y="124" text-anchor="middle" fill="var(--svg-warn)" font-size="12" font-weight="800">Indirect: 2 Accesses!</text>
            `}
          </svg>
        </div>
      </div>`;
  }

  /* ============================================================
     9. Instruction Cycle Flowchart SVG (Ch2 Slide 71)
     ============================================================ */
  function renderInstructionCycle(el) {
    const d7 = state.icD7, I = state.icI, st = state.icStep;
    const steps = [
      { t: 'T0', code: 'AR ← PC', ar: 'نسخ عنوان التعليمة القادمة من PC إلى AR.' },
      { t: 'T1', code: 'IR ← M[AR], PC ← PC + 1', ar: 'جلب التعليمة من الذاكرة إلى IR وزيادة PC بـ 1.' },
      { t: 'T2', code: 'Decode IR(12-14), AR ← IR(0-11), I ← IR(15)', ar: 'فك شفرة Opcode وتحديد العنوان وبت I.' },
      { t: 'T3', code: d7 ? (I ? 'D7IT3: Execute I/O, SC←0' : "D7I'T3: Execute Reg-Ref, SC←0") : (I ? "D7'IT3: AR ← M[AR]" : "D7'I'T3: Nothing"), ar: d7 ? 'تنفيذ أمر مسجل أو I/O ثم تصفير SC.' : (I ? 'جلب العنوان الفعلي (EA) من الذاكرة لأن I=1.' : 'العنوان المباشر موجود أصلاً في AR.') },
      { t: 'T4', code: d7 ? 'Cycle restarted at T0!' : 'Execute Memory-Reference, SC ← 0', ar: d7 ? 'انتهت التعليمة عند T3!' : 'تنفيذ تعليمة الذاكرة وتصفير العداد SC.' }
    ];
    const bc = (k) => k ? 'var(--svg-highlight)' : 'var(--svg-box-stroke)';
    const pathIO  = st >= 3 && d7 === 1 && I === 1;
    const pathRRI = st >= 3 && d7 === 1 && I === 0;
    const pathInd = st >= 3 && d7 === 0 && I === 1;
    const pathDir = st >= 3 && d7 === 0 && I === 0;
    const cur = steps[st];
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group"><code>D7</code> <button class="bit-toggle ${d7?'warn-on':'on'}" onclick="Diagrams.toggleIC('icD7')">${d7}</button> <span class="muted" style="font-size:0.78rem">${d7?'Reg/IO':'MRI'}</span></div>
        <div class="ctrl-group"><code>I</code> <button class="bit-toggle ${I?'warn-on':'on'}" onclick="Diagrams.toggleIC('icI')">${I}</button></div>
        <div class="ctrl-group">
          ${steps.map((s,i)=>`<button class="btn btn-sm ${i===st?'btn-primary':''}" onclick="Diagrams.setICStep(${i})">${s.t}</button>`).join('')}
        </div>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 700 320" width="700" height="320" direction="ltr">
          ${defs('ic')}
          <!-- T0 -->
          <rect x="260" y="10" width="180" height="34" rx="7" fill="var(--svg-box)" stroke="${bc(st===0)}" stroke-width="${st===0?2.8:1.7}"/>
          <text x="350" y="31" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="800">T0: AR ← PC</text>
          <line x1="350" y1="44" x2="350" y2="58" stroke="${bc(st>=1)}" stroke-width="2" marker-end="url(#${st>=1?'ic-hi':'ic-mu'})"/>
          <!-- T1 -->
          <rect x="220" y="61" width="260" height="34" rx="7" fill="var(--svg-box)" stroke="${bc(st===1)}" stroke-width="${st===1?2.8:1.7}"/>
          <text x="350" y="82" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="800">T1: IR ← M[AR], PC ← PC + 1</text>
          <line x1="350" y1="95" x2="350" y2="109" stroke="${bc(st>=2)}" stroke-width="2" marker-end="url(#${st>=2?'ic-hi':'ic-mu'})"/>
          <!-- T2 -->
          <rect x="180" y="112" width="340" height="34" rx="7" fill="var(--svg-box)" stroke="${bc(st===2)}" stroke-width="${st===2?2.8:1.7}"/>
          <text x="350" y="133" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">T2: Decode IR(12–14), AR←IR(0–11), I←IR(15)</text>
          <line x1="350" y1="146" x2="350" y2="158" stroke="${bc(st>=2)}" stroke-width="2"/>
          <!-- D7 Diamond -->
          <polygon points="350,158 386,178 350,198 314,178" fill="var(--svg-gate)" stroke="${bc(st>=3)}" stroke-width="2"/>
          <text x="350" y="182" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="800">D7</text>

          <!-- Left Branch: D7=1 -->
          <path d="M314 178 H175 V195" fill="none" stroke="${bc(st>=3 && d7===1)}" stroke-width="${st>=3&&d7===1?2.4:1.4}" marker-end="url(#${st>=3&&d7===1?'ic-hi':'ic-mu'})"/>
          <text x="245" y="172" text-anchor="middle" fill="var(--svg-sub)" font-size="10">D7 = 1 (Reg/IO)</text>
          <polygon points="175,198 203,214 175,230 147,214" fill="var(--svg-gate)" stroke="${bc(st>=3 && d7===1)}" stroke-width="1.8"/>
          <text x="175" y="218" text-anchor="middle" fill="var(--svg-text)" font-size="10.5" font-weight="800">I</text>
          <!-- I=1 -> IO -->
          <path d="M147 214 H86 V240" fill="none" stroke="${bc(pathIO)}" stroke-width="${pathIO?2.6:1.4}" marker-end="url(#${pathIO?'ic-hi':'ic-mu'})"/>
          <text x="115" y="209" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">I=1</text>
          <rect x="20" y="244" width="132" height="44" rx="7" fill="var(--svg-box)" stroke="${bc(pathIO)}" stroke-width="${pathIO?2.8:1.5}"/>
          <text x="86" y="263" text-anchor="middle" fill="var(--svg-text)" font-size="10.5" font-weight="800">T3: Execute I/O</text>
          <text x="86" y="279" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">SC ← 0</text>
          <!-- I=0 -> RRI -->
          <path d="M203 214 H260 V240" fill="none" stroke="${bc(pathRRI)}" stroke-width="${pathRRI?2.6:1.4}" marker-end="url(#${pathRRI?'ic-hi':'ic-mu'})"/>
          <text x="234" y="209" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">I=0</text>
          <rect x="190" y="244" width="140" height="44" rx="7" fill="var(--svg-box)" stroke="${bc(pathRRI)}" stroke-width="${pathRRI?2.8:1.5}"/>
          <text x="260" y="263" text-anchor="middle" fill="var(--svg-text)" font-size="10.5" font-weight="800">T3: Execute RRI</text>
          <text x="260" y="279" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">SC ← 0</text>

          <!-- Right Branch: D7=0 -->
          <path d="M386 178 H525 V195" fill="none" stroke="${bc(st>=3 && d7===0)}" stroke-width="${st>=3&&d7===0?2.4:1.4}" marker-end="url(#${st>=3&&d7===0?'ic-hi':'ic-mu'})"/>
          <text x="456" y="172" text-anchor="middle" fill="var(--svg-sub)" font-size="10">D7 = 0 (MRI)</text>
          <polygon points="525,198 553,214 525,230 497,214" fill="var(--svg-gate)" stroke="${bc(st>=3 && d7===0)}" stroke-width="1.8"/>
          <text x="525" y="218" text-anchor="middle" fill="var(--svg-text)" font-size="10.5" font-weight="800">I</text>
          <!-- I=1 -> Indirect -->
          <path d="M497 214 H440 V232" fill="none" stroke="${bc(pathInd)}" stroke-width="${pathInd?2.6:1.4}" marker-end="url(#${pathInd?'ic-hi':'ic-mu'})"/>
          <text x="467" y="209" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">I=1</text>
          <rect x="372" y="236" width="136" height="32" rx="6" fill="var(--svg-box)" stroke="${bc(pathInd)}" stroke-width="${pathInd?2.6:1.5}"/>
          <text x="440" y="256" text-anchor="middle" fill="var(--svg-text)" font-size="10.5" font-weight="800">T3: AR ← M[AR]</text>
          <!-- I=0 -> Direct -->
          <path d="M553 214 H610 V232" fill="none" stroke="${bc(pathDir)}" stroke-width="${pathDir?2.6:1.4}" marker-end="url(#${pathDir?'ic-hi':'ic-mu'})"/>
          <text x="582" y="209" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">I=0</text>
          <rect x="546" y="236" width="126" height="32" rx="6" fill="var(--svg-box)" stroke="${bc(pathDir)}" stroke-width="${pathDir?2.6:1.5}"/>
          <text x="609" y="256" text-anchor="middle" fill="var(--svg-text)" font-size="10.5" font-weight="800">T3: Nothing</text>
          <!-- Merge into T4 -->
          <path d="M440 268 V282 H609 V268" fill="none" stroke="${bc(st>=4 && d7===0)}" stroke-width="1.8"/>
          <line x1="525" y1="282" x2="525" y2="288" stroke="${bc(st>=4 && d7===0)}" stroke-width="1.8"/>
          <rect x="385" y="286" width="280" height="28" rx="6" fill="var(--svg-box)" stroke="${bc(st>=4 && d7===0)}" stroke-width="${st>=4&&d7===0?2.8:1.5}"/>
          <text x="525" y="304" text-anchor="middle" fill="var(--svg-text)" font-size="10.5" font-weight="800">T4: Execute MRI &amp; SC ← 0</text>
        </svg>
        <div class="callout callout-success" style="margin:0.5rem 0 0;direction:rtl">
          <strong>المرحلة الحالية (${cur.t}):</strong> <code>${cur.code}</code> — ${cur.ar}
        </div>
      </div>`;
  }

  /* ============================================================
     10. BSA Before/After Diagram (Ch2 Slide 75)
     ============================================================ */
  function renderBSADiagram(el) {
    const after = state.bsaAfter;
    el.innerHTML = `
      <div class="diagram-controls">
        <button class="btn btn-sm ${!after?'btn-primary':''}" onclick="Diagrams.setBSA(false)">قبل التنفيذ (at T4)</button>
        <button class="btn btn-sm ${after?'btn-primary':''}" onclick="Diagrams.setBSA(true)">بعد التنفيذ (After BSA)</button>
        <span class="badge ${after?'badge-success':'badge-neutral'} mono">${after ? 'M[135] = 21  |  PC = 136' : 'PC = 21  |  AR = 135'}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 600 205" width="600" height="205" direction="ltr">
          ${defs('bsa')}
          <!-- Memory Block -->
          <text x="300" y="20" text-anchor="middle" fill="var(--svg-sub)" font-size="11" font-weight="800">MEMORY — ${after ? 'AFTER BSA EXECUTION' : 'BEFORE BSA EXECUTION (AT T4)'}</text>
          ${[
            { a: '20',  c: '0  BSA  135', hi: false },
            { a: '21',  c: 'Next instruction', hi: !after },
            { a: '135', c: after ? '21  (Return Address!)' : '(empty slot)', hi: after },
            { a: '136', c: 'Subroutine start', hi: after },
            { a: '...', c: '1  BUN  135  (return)', hi: false }
          ].map((r, i) => {
            const y = 32 + i * 32;
            return `
              <text x="168" y="${y+20}" text-anchor="end" fill="var(--svg-sub)" font-size="11.5" font-weight="700">${r.a}</text>
              <rect x="180" y="${y}" width="240" height="32" fill="${r.hi?'var(--success-soft)':'var(--svg-box)'}" stroke="${r.hi?'var(--svg-highlight)':'var(--svg-box-stroke)'}" stroke-width="${r.hi?2.3:1.4}"/>
              <text x="300" y="${y+20}" text-anchor="middle" fill="${r.hi?'var(--svg-highlight)':'var(--svg-text)'}" font-size="11.5" font-weight="700">${r.c}</text>`;
          }).join('')}
          ${!after ? `
            <text x="86" y="84" text-anchor="end" fill="var(--svg-warn)" font-size="12" font-weight="800">PC = 21</text>
            <line x1="94" y1="80" x2="176" y2="80" stroke="var(--svg-warn)" stroke-width="2.2" marker-end="url(#bsa-wn)"/>
            <text x="515" y="116" fill="var(--svg-wire-active)" font-size="12" font-weight="800">AR = 135</text>
            <line x1="506" y1="112" x2="424" y2="112" stroke="var(--svg-wire-active)" stroke-width="2.2" marker-end="url(#bsa-ac)"/>
          ` : `
            <path d="M420 80 C490 80, 490 112, 424 112" fill="none" stroke="var(--svg-warn)" stroke-width="2.2" marker-end="url(#bsa-wn)"/>
            <text x="488" y="99" fill="var(--svg-warn)" font-size="10.5" font-weight="800">Save PC (21)</text>
            <text x="86" y="148" text-anchor="end" fill="var(--svg-highlight)" font-size="12" font-weight="800">PC = 136</text>
            <line x1="94" y1="144" x2="176" y2="144" stroke="var(--svg-highlight)" stroke-width="2.4" marker-end="url(#bsa-hi)"/>
          `}
        </svg>
        <div class="diagram-caption"><code>D5T4: M[AR] ← PC, AR ← AR + 1</code> &nbsp;|&nbsp; <code>D5T5: PC ← AR, SC ← 0</code> — القيمة <strong>21</strong> تُحفظ في 135 والـ PC يقفز إلى <strong>136</strong>!</div>
      </div>`;
  }

  /* ============================================================
     11. Two-Pass Assembler Flowchart SVG (Ch3 Slides 105 & 107)
     ============================================================ */
  function renderTwoPass(el) {
    const p1 = state.tpPass === 1;
    el.innerHTML = `
      <div class="diagram-controls">
        <button class="btn btn-sm ${p1?'btn-primary':''}" onclick="Diagrams.setTP(1)">First Pass (Address Symbol Table)</button>
        <button class="btn btn-sm ${!p1?'btn-primary':''}" onclick="Diagrams.setTP(2)">Second Pass (Binary Translation)</button>
      </div>
      <div class="diagram-box">
        ${p1 ? `
          <svg viewBox="0 0 680 250" width="680" height="250" direction="ltr">
            ${defs('tp1')}
            <rect x="20" y="20" width="90" height="34" rx="17" fill="var(--accent-soft)" stroke="var(--svg-wire-active)" stroke-width="2"/>
            <text x="65" y="42" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11.5" font-weight="800">LC ← 0</text>
            <line x1="110" y1="37" x2="140" y2="37" stroke="var(--svg-highlight)" stroke-width="2" marker-end="url(#tp1-hi)"/>

            <rect x="144" y="18" width="130" height="38" rx="7" fill="var(--svg-box)" stroke="var(--svg-highlight)" stroke-width="2"/>
            <text x="209" y="42" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">Scan Next Line</text>
            <line x1="209" y1="56" x2="209" y2="82" stroke="var(--svg-wire-active)" stroke-width="2" marker-end="url(#tp1-ac)"/>

            <!-- Label? -->
            <polygon points="209,85 262,110 209,135 156,110" fill="var(--svg-gate)" stroke="var(--svg-warn)" stroke-width="2"/>
            <text x="209" y="114" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">Label?</text>
            <!-- yes -> Store symbol -->
            <line x1="209" y1="135" x2="209" y2="162" stroke="var(--svg-highlight)" stroke-width="2" marker-end="url(#tp1-hi)"/>
            <text x="224" y="152" fill="var(--svg-highlight)" font-size="10" font-weight="700">yes</text>
            <rect x="120" y="166" width="178" height="44" rx="7" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="2"/>
            <text x="209" y="185" text-anchor="middle" fill="var(--svg-highlight)" font-size="10.5" font-weight="800">Store (Label, LC) in</text>
            <text x="209" y="200" text-anchor="middle" fill="var(--svg-highlight)" font-size="10.5" font-weight="800">Symbol Table</text>

            <!-- no -> ORG? -->
            <line x1="262" y1="110" x2="318" y2="110" stroke="var(--svg-wire)" stroke-width="2" marker-end="url(#tp1-mu)"/>
            <text x="290" y="103" text-anchor="middle" fill="var(--svg-sub)" font-size="10">no</text>
            <polygon points="366,85 410,110 366,135 322,110" fill="var(--svg-gate)" stroke="var(--svg-warn)" stroke-width="2"/>
            <text x="366" y="114" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">ORG?</text>
            <!-- yes -> Set LC -->
            <line x1="366" y1="85" x2="366" y2="59" stroke="var(--svg-warn)" stroke-width="2" marker-end="url(#tp1-wn)"/>
            <text x="380" y="74" fill="var(--svg-warn)" font-size="10" font-weight="700">yes</text>
            <rect x="312" y="18" width="108" height="38" rx="7" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="2"/>
            <text x="366" y="42" text-anchor="middle" fill="var(--svg-warn)" font-size="11" font-weight="800">Set LC = N</text>
            <line x1="312" y1="37" x2="278" y2="37" stroke="var(--svg-warn)" stroke-width="1.8" marker-end="url(#tp1-wn)"/>

            <!-- no -> END? -->
            <line x1="410" y1="110" x2="466" y2="110" stroke="var(--svg-wire)" stroke-width="2" marker-end="url(#tp1-mu)"/>
            <text x="438" y="103" text-anchor="middle" fill="var(--svg-sub)" font-size="10">no</text>
            <polygon points="514,85 558,110 514,135 470,110" fill="var(--svg-gate)" stroke="var(--svg-warn)" stroke-width="2"/>
            <text x="514" y="114" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">END?</text>
            <!-- yes -> Pass 2 -->
            <line x1="558" y1="110" x2="582" y2="110" stroke="var(--svg-highlight)" stroke-width="2" marker-end="url(#tp1-hi)"/>
            <rect x="586" y="88" width="84" height="44" rx="10" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="2"/>
            <text x="628" y="107" text-anchor="middle" fill="var(--svg-highlight)" font-size="10.5" font-weight="800">Go to</text>
            <text x="628" y="122" text-anchor="middle" fill="var(--svg-highlight)" font-size="10.5" font-weight="800">Pass 2</text>

            <!-- LC <- LC + 1 loop back -->
            <path d="M514 135 V188 H302" fill="none" stroke="var(--svg-wire)" stroke-width="1.8"/>
            <text x="526" y="162" fill="var(--svg-sub)" font-size="10">no</text>
            <rect x="330" y="216" width="140" height="28" rx="6" fill="var(--svg-box)" stroke="var(--svg-wire-active)" stroke-width="1.8"/>
            <text x="400" y="234" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11" font-weight="800">LC ← LC + 1</text>
            <line x1="209" y1="210" x2="209" y2="230" stroke="var(--svg-wire-active)" stroke-width="1.8"/>
            <line x1="209" y1="230" x2="326" y2="230" stroke="var(--svg-wire-active)" stroke-width="1.8" marker-end="url(#tp1-ac)"/>
            <path d="M330 230 H82 V48" fill="none" stroke="var(--svg-wire-active)" stroke-width="1.6" stroke-dasharray="4 3"/>
          </svg>
        ` : `
          <svg viewBox="0 0 680 220" width="680" height="220" direction="ltr">
            ${defs('tp2')}
            <text x="340" y="22" text-anchor="middle" fill="var(--svg-sub)" font-size="11" font-weight="800">SECOND PASS — 4 LOOKUP TABLES → 16-BIT MACHINE CODE</text>
            ${[
              { x: 24,  t: '1. Pseudo Table', s: 'ORG / END / DEC / HEX', c: 'var(--svg-warn)' },
              { x: 186, t: '2. MRI Table',    s: 'AND(0/8) .. ISZ(6/E)', c: 'var(--svg-wire-active)' },
              { x: 348, t: '3. Non-MRI Table',s: 'CLA(7800) .. IOF(F040)', c: 'var(--accent-2)' },
              { x: 510, t: '4. Symbol Table', s: 'Label → 12-bit Addr', c: 'var(--svg-highlight)' }
            ].map(b => `
              <rect x="${b.x}" y="42" width="146" height="58" rx="8" fill="var(--svg-box)" stroke="${b.c}" stroke-width="2"/>
              <text x="${b.x+73}" y="68" text-anchor="middle" fill="${b.c}" font-size="11" font-weight="800">${b.t}</text>
              <text x="${b.x+73}" y="86" text-anchor="middle" fill="var(--svg-sub)" font-size="9.5">${b.s}</text>
              <line x1="${b.x+73}" y1="100" x2="${b.x+73}" y2="128" stroke="${b.c}" stroke-width="2" marker-end="url(#tp2-hi)"/>`).join('')}

            <!-- Assembled 16-bit word -->
            <rect x="140" y="132" width="60" height="44" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="2"/>
            <text x="170" y="152" text-anchor="middle" fill="var(--svg-warn)" font-size="11" font-weight="800">I (15)</text>
            <text x="170" y="167" text-anchor="middle" fill="var(--svg-sub)" font-size="9">0 or 1</text>

            <rect x="200" y="132" width="130" height="44" fill="var(--accent-soft)" stroke="var(--svg-wire-active)" stroke-width="2"/>
            <text x="265" y="152" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11" font-weight="800">Opcode (14–12)</text>
            <text x="265" y="167" text-anchor="middle" fill="var(--svg-sub)" font-size="9">3 bits</text>

            <rect x="330" y="132" width="210" height="44" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="2"/>
            <text x="435" y="152" text-anchor="middle" fill="var(--svg-highlight)" font-size="11" font-weight="800">Symbol Address (11–0)</text>
            <text x="435" y="167" text-anchor="middle" fill="var(--svg-sub)" font-size="9">from Address Symbol Table</text>

            <text x="340" y="204" text-anchor="middle" fill="var(--svg-highlight)" font-size="12" font-weight="800">Store in Memory[LC]  →  LC ← LC + 1  →  Repeat until END</text>
          </svg>
        `}
      </div>`;
  }

  /* ============================================================
     12. NEW CH4: Memory Hierarchy Interactive Pyramid (Slide 8)
     ============================================================ */
  const HIERARCHY_TIERS = [
    { name: 'Registers',        speed: 'الأسرع على الإطلاق (~0.5 ns)', size: 'بايتات – كيلوبايت', cost: 'الأغلى جداً', tech: 'Flip-Flops داخل CPU' },
    { name: 'Cache Memory',     speed: 'سريع جداً (2 – 20 ns)',        size: 'KB – MB',           cost: 'غالٍ جداً',  tech: 'SRAM (D Flip-Flops)' },
    { name: 'Main Memory',      speed: 'متوسط (50 – 100 ns)',          size: 'GB',                cost: 'متوسط',      tech: 'DRAM (Capacitors + Refresh)' },
    { name: 'Solid State Disk', speed: 'سريع للتخزين (μs)',            size: '100s GB – TB',      cost: 'أقل',        tech: 'Flash Memory (NAND)' },
    { name: 'Magnetic Disk',    speed: 'بطيء (ms)',                    size: 'TB',                cost: 'رخيص',       tech: 'HDD Magnetic Platters' },
    { name: 'Optical Disk',     speed: 'أبطأ',                         size: 'GB (CD/DVD/BD)',    cost: 'رخيص جداً',  tech: 'Laser Read/Write' }
  ];

  function renderMemoryHierarchy(el) {
    const idx = state.mhIdx;
    const t = HIERARCHY_TIERS[idx];
    const colors = ['#fb7185', '#fbbf24', '#38bdf8', '#34d399', '#818cf8', '#64748b'];
    el.innerHTML = `
      <div class="diagram-box">
        <svg viewBox="0 0 640 310" width="640" height="310" direction="ltr">
          ${defs('mh')}
          <!-- Pyramid Tiers (trapezoids) -->
          ${HIERARCHY_TIERS.map((tier, i) => {
            const topY = 20 + i * 44;
            const botY = topY + 41;
            const topHalf = 46 + i * 36;
            const botHalf = 46 + (i + 1) * 36;
            const act = i === idx;
            return `
              <g style="cursor:pointer" onclick="Diagrams.setMH(${i})">
                <polygon points="${320-topHalf},${topY} ${320+topHalf},${topY} ${320+botHalf},${botY} ${320-botHalf},${botY}"
                  fill="${act ? colors[i] : 'var(--svg-box)'}" fill-opacity="${act ? '0.92' : '0.9'}"
                  stroke="${act ? '#fff' : colors[i]}" stroke-width="${act ? 2.6 : 1.6}"/>
                <text x="320" y="${topY+26}" text-anchor="middle" fill="${act ? '#0f172a' : 'var(--svg-text)'}" font-size="${i===0?11:13}" font-weight="800">${tier.name}</text>
              </g>`;
          }).join('')}
          <!-- Left Arrow: More Costly / Faster ↔ Less Costly / Slower -->
          <line x1="255" y1="26" x2="72" y2="275" stroke="var(--danger)" stroke-width="2.4" marker-start="url(#mh-dg)" marker-end="url(#mh-dg)"/>
          <text x="148" y="138" text-anchor="middle" fill="var(--danger)" font-size="11.5" font-weight="800" transform="rotate(-53 148 138)">More costly  /  Faster  ▲</text>
          <text x="172" y="160" text-anchor="middle" fill="var(--svg-sub)" font-size="10.5" font-weight="700" transform="rotate(-53 172 160)">Less costly  /  Slower  ▼</text>
          <!-- Right Arrow: Smaller ↔ Larger -->
          <line x1="385" y1="26" x2="568" y2="275" stroke="var(--svg-highlight)" stroke-width="2.4" marker-start="url(#mh-hi)" marker-end="url(#mh-hi)"/>
          <text x="492" y="138" text-anchor="middle" fill="var(--svg-highlight)" font-size="11.5" font-weight="800" transform="rotate(53 492 138)">Smaller in size  ▲</text>
          <text x="468" y="160" text-anchor="middle" fill="var(--svg-sub)" font-size="10.5" font-weight="700" transform="rotate(53 468 160)">Larger in size  ▼</text>
        </svg>
        <div class="callout" style="margin:0.6rem 0 0;direction:rtl;border-right-color:${colors[idx]}">
          <strong>📍 ${t.name}:</strong> &nbsp;
          ⚡ <strong>السرعة:</strong> ${t.speed} &nbsp;|&nbsp;
          📦 <strong>السعة:</strong> ${t.size} &nbsp;|&nbsp;
          💰 <strong>التكلفة:</strong> ${t.cost} &nbsp;|&nbsp;
          🔧 <strong>التقنية:</strong> ${t.tech}
        </div>
      </div>`;
  }

  /* ============================================================
     13. NEW CH4: Slide 18 Interactive 9-Mode Numerical Example
     ============================================================ */
  const ADDR_MODES_EX = [
    { id: 'direct',    name: 'Direct Address',    ea: '500', ac: '800', formula: 'EA = ADR = 500 → AC = M[500] = 800',             reg: null, memHi: ['500'], ar: 'العنوان المكتوب (500) هو عنوان البيانات مباشرة.' },
    { id: 'immediate', name: 'Immediate Operand', ea: '201', ac: '500', formula: 'Operand = Address field = 500 → AC = 500',       reg: null, memHi: ['201'], ar: 'القيمة 500 نفسها هي الـ operand (مفيش بحث إضافي!).' },
    { id: 'indirect',  name: 'Indirect Address',  ea: '800', ac: '300', formula: 'EA = M[500] = 800 → AC = M[800] = 300',          reg: null, memHi: ['500','800'], ar: 'المكان 500 يحتوي على 800، والمكان 800 يحتوي البيانات 300.' },
    { id: 'relative',  name: 'Relative Address',  ea: '702', ac: '325', formula: 'EA = PC(after fetch=202) + 500 = 702 → AC = 325', reg: 'PC', memHi: ['702'], ar: 'بعد Fetch يصبح PC=202 (لأن الأمر كلمتين 200 و201!)، فنجمع 202+500 = 702!' },
    { id: 'indexed',   name: 'Indexed Address',   ea: '600', ac: '900', formula: 'EA = XR(100) + 500 = 600 → AC = 900',            reg: 'XR', memHi: ['600'], ar: 'نجمع قيمة XR (100) على العنوان (500) فيصبح 600.' },
    { id: 'register',  name: 'Register Mode',     ea: '—',   ac: '400', formula: 'Operand is inside R1 = 400 → AC = 400',          reg: 'R1', memHi: [], ar: 'البيانات موجودة مباشرة داخل المسجل R1 بدون أي وصول للذاكرة!' },
    { id: 'regind',    name: 'Register Indirect', ea: '400', ac: '700', formula: 'EA = R1 = 400 → AC = M[400] = 700',              reg: 'R1', memHi: ['400'], ar: 'المسجل R1 يحتوي عنوان البيانات (400)، فنجلب M[400] = 700.' },
    { id: 'autoinc',   name: 'Auto-increment',    ea: '400', ac: '700', formula: 'EA = R1(400) → AC = 700, THEN R1 ← 401',         reg: 'R1', memHi: ['400'], ar: 'نستخدم 400 أولاً (700) وبعدها تزيد R1 لتصبح 401.' },
    { id: 'autodec',   name: 'Auto-decrement',    ea: '399', ac: '450', formula: 'FIRST R1 ← 400−1 = 399 → AC = M[399] = 450',     reg: 'R1', memHi: ['399'], ar: 'ننقص R1 أولاً فتصبح 399، وبعدها نقرأ M[399] = 450!' }
  ];

  function renderAddressingExample(el) {
    const m = ADDR_MODES_EX.find(x => x.id === state.amMode) || ADDR_MODES_EX[0];
    const memRows = [
      { a: '200', v: 'Load to AC | Mode' },
      { a: '201', v: 'Address = 500' },
      { a: '202', v: 'Next instruction' },
      { a: '399', v: '450' },
      { a: '400', v: '700' },
      { a: '500', v: '800' },
      { a: '600', v: '900' },
      { a: '702', v: '325' },
      { a: '800', v: '300' }
    ];
    el.innerHTML = `
      <div class="diagram-controls">
        ${ADDR_MODES_EX.map(x => `<button class="btn btn-sm ${x.id===m.id?'btn-primary':''}" onclick="Diagrams.setAM('${x.id}')">${x.name}</button>`).join('')}
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 660 285" width="660" height="285" direction="ltr">
          ${defs('ae')}
          <!-- CPU Registers (Left) -->
          <text x="112" y="20" text-anchor="middle" fill="var(--svg-sub)" font-size="11" font-weight="800">CPU REGISTERS</text>
          ${[
            { k: 'PC', v: m.id==='relative' ? '202 (after fetch)' : '200', y: 34 },
            { k: 'R1', v: '400', y: 90 },
            { k: 'XR', v: '100', y: 146 },
            { k: 'AC', v: m.ac,  y: 212 }
          ].map(r => {
            const isAC = r.k === 'AC';
            const act = r.k === m.reg || isAC;
            return `
              <rect x="24" y="${r.y}" width="176" height="42" rx="7" fill="${isAC?'var(--success-soft)':act?'var(--warning-soft)':'var(--svg-box)'}" stroke="${isAC?'var(--svg-highlight)':act?'var(--svg-warn)':'var(--svg-box-stroke)'}" stroke-width="${act?2.5:1.6}"/>
              <text x="112" y="${r.y+26}" text-anchor="middle" fill="${isAC?'var(--svg-highlight)':act?'var(--svg-warn)':'var(--svg-text)'}" font-size="12.5" font-weight="800">${r.k} = ${r.v}</text>`;
          }).join('')}

          <!-- Memory Table (Right) -->
          <text x="495" y="20" text-anchor="middle" fill="var(--svg-sub)" font-size="11" font-weight="800">MEMORY (Slide 18)</text>
          ${memRows.map((r, i) => {
            const y = 30 + i * 27;
            const hi = m.memHi.includes(r.a);
            const isFirst = m.memHi.length > 1 && m.memHi[0] === r.a;
            return `
              <text x="380" y="${y+18}" text-anchor="end" fill="${hi?'var(--svg-highlight)':'var(--svg-sub)'}" font-size="11" font-weight="${hi?800:600}">${r.a}</text>
              <rect x="390" y="${y}" width="215" height="27" fill="${hi?(isFirst?'var(--warning-soft)':'var(--success-soft)'):'var(--svg-box)'}" stroke="${hi?(isFirst?'var(--svg-warn)':'var(--svg-highlight)'):'var(--svg-box-stroke)'}" stroke-width="${hi?2.2:1.2}"/>
              <text x="497" y="${y+18}" text-anchor="middle" fill="${hi?(isFirst?'var(--svg-warn)':'var(--svg-highlight)'):'var(--svg-text)'}" font-size="11" font-weight="${hi?800:600}">${r.v}</text>`;
          }).join('')}

          <!-- Connecting Arrows -->
          ${m.id==='indirect' ? `<path d="M605 178 C642 178, 642 258, 608 258" fill="none" stroke="var(--svg-warn)" stroke-width="2.4" marker-end="url(#ae-wn)"/>
            <text x="646" y="220" text-anchor="middle" fill="var(--svg-warn)" font-size="9.5" font-weight="800" transform="rotate(90 646 220)">EA=800</text>` : ''}
          ${m.reg==='PC' ? `<path d="M200 55 H295 V232 H386" fill="none" stroke="var(--svg-warn)" stroke-width="2.2" marker-end="url(#ae-wn)"/><text x="292" y="138" fill="var(--svg-warn)" font-size="10" font-weight="800" text-anchor="middle">+ 500</text>` : ''}
          ${m.reg==='XR' ? `<path d="M200 167 H295 V205 H386" fill="none" stroke="var(--svg-warn)" stroke-width="2.2" marker-end="url(#ae-wn)"/><text x="292" y="198" fill="var(--svg-warn)" font-size="10" font-weight="800" text-anchor="middle">+ 500</text>` : ''}
          ${(m.id==='regind'||m.id==='autoinc') ? `<path d="M200 111 H310 V151 H386" fill="none" stroke="var(--svg-warn)" stroke-width="2.2" marker-end="url(#ae-wn)"/>` : ''}
          ${m.id==='autodec' ? `<path d="M200 111 H310 V124 H386" fill="none" stroke="var(--svg-warn)" stroke-width="2.2" marker-end="url(#ae-wn)"/><text x="290" y="106" fill="var(--svg-warn)" font-size="10" font-weight="800" text-anchor="middle">−1 → 399</text>` : ''}
          ${m.id==='register' ? `<path d="M112 132 V208" fill="none" stroke="var(--svg-highlight)" stroke-width="2.6" marker-end="url(#ae-hi)"/>` : ''}
          ${m.memHi.length ? `<path d="M388 ${30 + memRows.findIndex(r=>r.a===m.memHi[m.memHi.length-1])*27 + 13} H250 V233 H204" fill="none" stroke="var(--svg-highlight)" stroke-width="2.4" marker-end="url(#ae-hi)"/>` : ''}
        </svg>
        <div class="callout callout-success" style="margin:0.55rem 0 0;direction:rtl">
          <strong>${m.name}:</strong> &nbsp; <code>EA = ${m.ea}</code> &nbsp;|&nbsp; <code>AC = ${m.ac}</code><br>
          <span class="mono muted" style="font-size:0.84rem">${m.formula}</span><br>${m.ar}
        </div>
      </div>`;
  }

  /* ============================================================
     14. NEW CH4: Cache Hit vs Miss Flow (Slide 22)
     ============================================================ */
  function renderCacheFlow(el) {
    const hit = state.cfHit;
    el.innerHTML = `
      <div class="diagram-controls">
        <button class="btn btn-sm ${hit?'btn-success':''}" onclick="Diagrams.setCF(true)">✅ سيناريو Cache HIT (أسرع!)</button>
        <button class="btn btn-sm ${!hit?'btn-danger':''}" onclick="Diagrams.setCF(false)">❌ سيناريو Cache MISS (Slide 22)</button>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 700 185" width="700" height="185" direction="ltr">
          ${defs('cf')}
          <!-- CPU -->
          <rect x="24" y="42" width="136" height="106" rx="10" fill="var(--svg-box)" stroke="var(--svg-wire-active)" stroke-width="2.4"/>
          <text x="92" y="96" text-anchor="middle" fill="var(--svg-text)" font-size="18" font-weight="900">CPU</text>
          <rect x="38" y="114" width="108" height="22" rx="5" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="1.3"/>
          <text x="92" y="129" text-anchor="middle" fill="var(--svg-highlight)" font-size="9.5" font-weight="700">Data at addr X</text>

          <!-- Cache -->
          <rect x="292" y="54" width="116" height="84" rx="10" fill="var(--svg-box)" stroke="${hit?'var(--svg-highlight)':'var(--danger)'}" stroke-width="2.6"/>
          <text x="350" y="94" text-anchor="middle" fill="var(--svg-text)" font-size="15" font-weight="800">Cache</text>
          <text x="350" y="118" text-anchor="middle" fill="var(--svg-sub)" font-size="10">${hit?'Contains X!':'Block 2 (old)'}</text>
          <text x="350" y="40" text-anchor="middle" fill="${hit?'var(--svg-highlight)':'var(--danger)'}" font-size="13" font-weight="900">${hit?'HIT! ✓':'MISS! ✗'}</text>

          <!-- RAM -->
          <rect x="546" y="24" width="128" height="142" rx="10" fill="var(--svg-box)" stroke="${hit?'var(--svg-box-stroke)':'var(--svg-highlight)'}" stroke-width="${hit?1.6:2.6}"/>
          <text x="610" y="66" text-anchor="middle" fill="var(--svg-text)" font-size="17" font-weight="900">RAM</text>
          <rect x="558" y="88" width="104" height="44" rx="6" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="1.5"/>
          <text x="610" y="108" text-anchor="middle" fill="var(--svg-highlight)" font-size="10.5" font-weight="800">Data Block 1</text>
          <text x="610" y="123" text-anchor="middle" fill="var(--svg-sub)" font-size="9">X, X+1, X+2...</text>
          ${!hit ? '<text x="610" y="16" text-anchor="middle" fill="var(--svg-highlight)" font-size="12" font-weight="900">Found in RAM!</text>' : ''}

          <!-- Arrows: CPU <-> Cache -->
          <line x1="162" y1="80" x2="288" y2="80" stroke="var(--danger)" stroke-width="2.5" marker-end="url(#cf-dg)"/>
          <text x="225" y="72" text-anchor="middle" fill="var(--danger)" font-size="10" font-weight="800">1. Request X</text>
          <line x1="290" y1="114" x2="164" y2="114" stroke="var(--svg-highlight)" stroke-width="2.5" marker-end="url(#cf-hi)"/>
          <text x="225" y="131" text-anchor="middle" fill="var(--svg-highlight)" font-size="10" font-weight="800">${hit?'2. Data X (fast!)':'4. Data X'}</text>

          <!-- Arrows: Cache <-> RAM (only active on Miss!) -->
          <line x1="410" y1="80" x2="542" y2="80" stroke="${hit?'var(--svg-wire)':'var(--danger)'}" stroke-width="${hit?1.2:2.5}" stroke-dasharray="${hit?'4 3':''}" marker-end="url(#${hit?'cf-mu':'cf-dg'})"/>
          <text x="476" y="72" text-anchor="middle" fill="${hit?'var(--svg-sub)':'var(--danger)'}" font-size="10" font-weight="800">${hit?'(not needed)':'2. Request X'}</text>
          <line x1="544" y1="114" x2="412" y2="114" stroke="${hit?'var(--svg-wire)':'var(--svg-highlight)'}" stroke-width="${hit?1.2:2.5}" stroke-dasharray="${hit?'4 3':''}" marker-end="url(#${hit?'cf-mu':'cf-hi'})"/>
          <text x="476" y="131" text-anchor="middle" fill="${hit?'var(--svg-sub)':'var(--svg-highlight)'}" font-size="9.5" font-weight="800">${hit?'':'3. Block X, X+1, X+2...'}</text>
        </svg>
        <div class="diagram-caption">${hit ? 'في حالة الـ <strong>Hit</strong>: الزمن = <code>Tc</code> فقط (سريع جداً)!' : 'في حالة الـ <strong>Miss</strong>: نجلب <strong>البلوك كله</strong> (X, X+1, X+2...) من RAM إلى Cache بفضل <strong>Locality of Reference</strong>!'}</div>
      </div>`;
  }

  /* ============================================================
     15. NEW CH4: 3 Cache Mapping Visualizers (Slides 25, 29, 32)
     ============================================================ */
  function renderCacheMappingViz(el) {
    const t = state.cmTab;
    el.innerHTML = `
      <div class="diagram-controls">
        <button class="btn btn-sm ${t==='assoc'?'btn-primary':''}" onclick="Diagrams.setCMTab('assoc')">1. Associative (Slide 25)</button>
        <button class="btn btn-sm ${t==='direct'?'btn-primary':''}" onclick="Diagrams.setCMTab('direct')">2. Direct: Y = X mod N (Slide 29)</button>
        <button class="btn btn-sm ${t==='set'?'btn-primary':''}" onclick="Diagrams.setCMTab('set')">3. 2-Way Set-Associative (Slide 32)</button>
      </div>
      <div class="diagram-box">
        ${t === 'assoc' ? `
          <svg viewBox="0 0 560 225" width="560" height="225" direction="ltr">
            ${defs('cm1')}
            <text x="280" y="18" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11.5" font-weight="800">CPU Address (15 bits)</text>
            <line x1="280" y1="24" x2="280" y2="44" stroke="var(--svg-wire-active)" stroke-width="2" marker-end="url(#cm1-ac)"/>
            <rect x="170" y="48" width="220" height="32" rx="6" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="2"/>
            <text x="280" y="69" text-anchor="middle" fill="var(--svg-warn)" font-size="12" font-weight="800">Argument Register (Octal)</text>
            <line x1="280" y1="80" x2="280" y2="98" stroke="var(--svg-warn)" stroke-width="2" marker-end="url(#cm1-wn)"/>

            <rect x="130" y="102" width="150" height="26" fill="var(--bg-elevated)" stroke="var(--svg-box-stroke)"/>
            <text x="205" y="119" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">Address (tag+idx)</text>
            <rect x="280" y="102" width="150" height="26" fill="var(--bg-elevated)" stroke="var(--svg-box-stroke)"/>
            <text x="355" y="119" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">Data</text>
            ${[['01000','3450'],['02777','6710'],['22345','1234']].map((r,i)=>`
              <rect x="130" y="${128+i*28}" width="150" height="28" fill="var(--svg-box)" stroke="var(--svg-box-stroke)"/>
              <text x="205" y="${147+i*28}" text-anchor="middle" fill="var(--svg-highlight)" font-size="12" font-weight="700">${r[0]}</text>
              <rect x="280" y="${128+i*28}" width="150" height="28" fill="var(--svg-box)" stroke="var(--svg-box-stroke)"/>
              <text x="355" y="${147+i*28}" text-anchor="middle" fill="var(--svg-text)" font-size="12" font-weight="700">${r[1]}</text>`).join('')}
            <text x="280" y="220" text-anchor="middle" fill="var(--svg-sub)" font-size="10.5" font-weight="700">أي كلمة في أي مكان • بحث متوازٍ • الاستبدال عند الامتلاء: FIFO</text>
          </svg>
        ` : t === 'direct' ? `
          <svg viewBox="0 0 600 245" width="600" height="245" direction="ltr">
            ${defs('cm2')}
            <!-- Formula Badge -->
            <rect x="205" y="4" width="190" height="26" rx="13" fill="var(--accent-soft)" stroke="var(--svg-wire-active)" stroke-width="1.6"/>
            <text x="300" y="21" text-anchor="middle" fill="var(--svg-wire-active)" font-size="12" font-weight="800">Y = X mod N  (N = 10)</text>
            <!-- Cache (Left) -->
            <text x="115" y="48" text-anchor="middle" fill="var(--svg-highlight)" font-size="11.5" font-weight="800">Cache Blocks (0–9)</text>
            ${[0,1,2,3,4,5].map(i=>`
              <rect x="65" y="${56+i*28}" width="100" height="28" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="1.4"/>
              <text x="115" y="${74+i*28}" text-anchor="middle" fill="var(--svg-highlight)" font-size="11.5" font-weight="800">Block ${i}</text>`).join('')}
            <!-- Main Memory (Right) -->
            <text x="485" y="48" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11.5" font-weight="800">Main Memory Blocks</text>
            ${[0,1,2,10,11,12].map((b,i)=>`
              <rect x="435" y="${56+i*28}" width="100" height="28" fill="var(--svg-box)" stroke="var(--svg-wire-active)" stroke-width="1.4"/>
              <text x="485" y="${74+i*28}" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="700">Block ${b}</text>`).join('')}
            <!-- Mapping Arrows (Direct) -->
            ${[[0,0,'var(--svg-wire-active)'],[1,1,'var(--svg-wire-active)'],[2,2,'var(--svg-wire-active)'],[3,0,'var(--svg-warn)'],[4,1,'var(--svg-warn)'],[5,2,'var(--svg-warn)']].map(([r,c,col])=>`
              <line x1="433" y1="${70+r*28}" x2="169" y2="${70+c*28}" stroke="${col}" stroke-width="1.9" stroke-dasharray="${r>=3?'5 3':''}" marker-end="url(#${r>=3?'cm2-wn':'cm2-ac'})"/>`).join('')}
            <text x="300" y="236" text-anchor="middle" fill="var(--svg-warn)" font-size="10.5" font-weight="700">الخط المتقطع يوضح التصادم: Block 0 و Block 10 الاتنين بيروحوا لنفس Cache Block 0!</text>
          </svg>
        ` : `
          <svg viewBox="0 0 600 225" width="600" height="225" direction="ltr">
            <!-- Address Format at Top -->
            <rect x="130" y="8" width="110" height="30" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="1.8"/>
            <text x="185" y="27" text-anchor="middle" fill="var(--svg-warn)" font-size="11.5" font-weight="800">Tag</text>
            <rect x="240" y="8" width="110" height="30" fill="var(--accent-soft)" stroke="var(--svg-wire-active)" stroke-width="1.8"/>
            <text x="295" y="27" text-anchor="middle" fill="var(--svg-wire-active)" font-size="11.5" font-weight="800">Set</text>
            <rect x="350" y="8" width="110" height="30" fill="var(--success-soft)" stroke="var(--svg-highlight)" stroke-width="1.8"/>
            <text x="405" y="27" text-anchor="middle" fill="var(--svg-highlight)" font-size="11.5" font-weight="800">Word</text>

            <!-- 2-Way Set Associative Cache Table -->
            <text x="300" y="64" text-anchor="middle" fill="var(--svg-sub)" font-size="11" font-weight="800">2-WAY SET-ASSOCIATIVE CACHE (Each Set holds 2 Blocks!)</text>
            ${[
              { s: 'Set 0', t0: '01', b0: 'Block 0', t1: '02', b1: 'Block 1' },
              { s: 'Set 1', t0: '00', b0: 'Block 2', t1: '05', b1: 'Block 3' },
              { s: 'Set 2', t0: '03', b0: 'Block 4', t1: '07', b1: 'Block 5' }
            ].map((r,i)=>{
              const y = 78 + i * 38;
              return `
                <text x="92" y="${y+24}" text-anchor="end" fill="var(--svg-wire-active)" font-size="12" font-weight="800">${r.s}</text>
                <rect x="104" y="${y}" width="54" height="38" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="1.5"/>
                <text x="131" y="${y+23}" text-anchor="middle" fill="var(--svg-warn)" font-size="10.5" font-weight="700">T:${r.t0}</text>
                <rect x="158" y="${y}" width="136" height="38" fill="var(--svg-box)" stroke="var(--svg-box-stroke)" stroke-width="1.5"/>
                <text x="226" y="${y+23}" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="700">${r.b0}</text>

                <rect x="302" y="${y}" width="54" height="38" fill="var(--warning-soft)" stroke="var(--svg-warn)" stroke-width="1.5"/>
                <text x="329" y="${y+23}" text-anchor="middle" fill="var(--svg-warn)" font-size="10.5" font-weight="700">T:${r.t1}</text>
                <rect x="356" y="${y}" width="136" height="38" fill="var(--svg-box)" stroke="var(--svg-box-stroke)" stroke-width="1.5"/>
                <text x="424" y="${y+23}" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="700">${r.b1}</text>`;
            }).join('')}
            <text x="300" y="214" text-anchor="middle" fill="var(--svg-highlight)" font-size="10.5" font-weight="700">يتم الوصول للـ Set مباشرةً ثم مقارنة الـ Tag مع كل الـ Blocks داخل نفس الـ Set!</text>
          </svg>
        `}
      </div>`;
  }

  /* ============================================================
     16. CH4 Master Calculator: Direct + Set-Assoc + Word/Byte + AMAT
     ============================================================ */
  function renderCacheCalc(el) {
    el.innerHTML = `
      <div class="grid-2">
        <div class="card" style="margin:0">
          <h4 style="margin:0 0 0.65rem" class="accent">Direct &amp; Set-Associative Cache Solver</h4>
          <div class="flex flex-wrap gap-2 mb-2">
            <label class="ctrl-group">RAM (log2): <input id="cc-ram" class="form-input" style="width:62px" type="number" value="20" min="8" max="40" oninput="Diagrams.calcCache()" /></label>
            <label class="ctrl-group">Blocks: <input id="cc-blk" class="form-input" style="width:74px" type="number" value="32" min="2" oninput="Diagrams.calcCache()" /></label>
            <label class="ctrl-group">Block Size: <input id="cc-sz" class="form-input" style="width:70px" type="number" value="16" min="2" oninput="Diagrams.calcCache()" /></label>
            <label class="ctrl-group">N-Way (1=Direct): <input id="cc-way" class="form-input" style="width:60px" type="number" value="1" min="1" oninput="Diagrams.calcCache()" /></label>
          </div>
          <div class="flex flex-wrap gap-2 mb-2">
            <label class="ctrl-group">Hex Addr: <input id="cc-hex" class="form-input" style="width:120px" value="32970" oninput="Diagrams.calcCache()" /></label>
            <button class="btn btn-sm" onclick="Diagrams.presetCache('final1')">Final #1 (32970)</button>
            <button class="btn btn-sm" onclick="Diagrams.presetCache('s30')">Slide 30 (0DB63)</button>
            <button class="btn btn-sm" onclick="Diagrams.presetCache('s33')">Slide 33 (4-way)</button>
          </div>
          <div id="cc-out" class="callout callout-success" style="margin:0"></div>
        </div>
        <div class="card" style="margin:0">
          <h4 style="margin:0 0 0.65rem" class="warning">AMAT &amp; Word/Byte Address Solver</h4>
          <div class="flex flex-wrap gap-2 mb-2">
            <label class="ctrl-group">Tc (ns): <input id="am-tc" class="form-input" style="width:66px" type="number" value="20" oninput="Diagrams.calcAMAT()" /></label>
            <label class="ctrl-group">Tm (ns): <input id="am-tm" class="form-input" style="width:70px" type="number" value="100" oninput="Diagrams.calcAMAT()" /></label>
            <label class="ctrl-group">Hit h: <input id="am-h" class="form-input" style="width:64px" type="number" step="0.05" min="0" max="1" value="0.7" oninput="Diagrams.calcAMAT()" /></label>
          </div>
          <div id="am-out" class="callout" style="margin:0 0 0.7rem"></div>
          <div class="flex flex-wrap gap-2 mb-1">
            <label class="ctrl-group">Words (M): <input id="wb-m" class="form-input" style="width:62px" type="number" value="8" min="1" oninput="Diagrams.calcWB()" /></label>
            <label class="ctrl-group">Word (bits): <input id="wb-w" class="form-input" style="width:64px" type="number" value="16" min="8" step="8" oninput="Diagrams.calcWB()" /></label>
          </div>
          <div id="wb-out" class="callout callout-purple" style="margin:0"></div>
        </div>
      </div>`;
    calcCache(); calcAMAT(); calcWB();
  }

  function calcCache() {
    const out = document.getElementById('cc-out'); if (!out) return;
    const ramBits = +document.getElementById('cc-ram').value || 20;
    const blocks = Math.max(2, +document.getElementById('cc-blk').value || 32);
    const bsize = Math.max(2, +document.getElementById('cc-sz').value || 16);
    const way = Math.max(1, +document.getElementById('cc-way').value || 1);
    const hexStr = (document.getElementById('cc-hex').value || '0').replace(/[^0-9a-fA-F]/g,'');
    const sets = Math.max(1, blocks / way);
    const wBits = Math.round(Math.log2(bsize));
    const idxBits = Math.round(Math.log2(sets));
    const tBits = Math.max(0, ramBits - idxBits - wBits);
    const val = parseInt(hexStr || '0', 16);
    const word = val & ((1 << wBits) - 1);
    const idxVal = (val >> wBits) & ((1 << idxBits) - 1);
    const tagVal = val >> (wBits + idxBits);
    const lbl = way === 1 ? 'Block' : `Set (${way}-way)`;
    out.innerHTML = `<strong>Tag = ${tBits}</strong> | <strong>${lbl} = ${idxBits}</strong> | <strong>Word = ${wBits}</strong> bits<br>
      العنوان <code>${hexStr.toUpperCase()}</code> ⇒ ${lbl} #<code>${idxVal}</code> , Word #<code>${word}</code> , Tag #<code>${tagVal}</code>`;
  }

  function calcAMAT() {
    const out = document.getElementById('am-out'); if (!out) return;
    const tc = +document.getElementById('am-tc').value || 0;
    const tm = +document.getElementById('am-tm').value || 0;
    const h = Math.min(1, Math.max(0, +document.getElementById('am-h').value || 0));
    const seq = h * tc + (1 - h) * (tc + tm);
    const par = h * tc + (1 - h) * tm;
    out.innerHTML = `<strong>AMAT (Sequential):</strong> <code>${seq.toFixed(2)} ns</code> &nbsp;|&nbsp; <span class="muted">Parallel: <code>${par.toFixed(2)} ns</code></span>`;
  }

  function calcWB() {
    const out = document.getElementById('wb-out'); if (!out) return;
    const m = Math.max(1, +document.getElementById('wb-m').value || 8);
    const w = Math.max(8, +document.getElementById('wb-w').value || 16);
    const wordBits = Math.round(Math.log2(m) + 20);
    const byteBits = Math.round(wordBits + Math.log2(w / 8));
    out.innerHTML = `<strong>Word-addressable:</strong> <code>${wordBits} bits (2^${wordBits})</code><br>
      <strong>Byte-addressable:</strong> <code>${byteBits} bits (2^${byteBits})</code>`;
  }

  function renderInstructionsTable(cat, targetEl) {
    const wrap = targetEl || document.getElementById('bc-instructions-table-wrap');
    if (!wrap) return;
    const list = cat === 'all' ? BC_INSTRUCTIONS : BC_INSTRUCTIONS.filter(x => x.cat === cat);
    wrap.innerHTML = `
      <div class="table-wrap"><table class="ltr-table">
        <thead><tr><th>Sym</th><th>I=0</th><th>I=1</th><th>Cond</th><th>RTL Microoperations</th><th style="text-align:right">الشرح</th></tr></thead>
        <tbody>${list.map(x => `
          <tr>
            <td><strong>${x.sym}</strong></td>
            <td class="mono accent">${x.hex0}</td>
            <td class="mono warning">${x.hex1}</td>
            <td class="mono">${x.dec}</td>
            <td class="mono" style="font-size:0.8rem">${x.rtl}</td>
            <td style="text-align:right;direction:rtl">${x.ar}</td>
          </tr>`).join('')}
        </tbody>
      </table></div>`;
  }

  return {
    BC_INSTRUCTIONS,
    hydrate,
    renderInstructionsTable,
    filterInstructions: (cat, btn) => {
      btn.parentElement.querySelectorAll('.btn').forEach(b => b.classList.remove('btn-primary'));
      btn.classList.add('btn-primary');
      renderInstructionsTable(cat);
    },
    toggleCT: () => { state.ctP ^= 1; refresh('controlled-transfer'); },
    setBusSel: (i) => { state.busSel = i; refresh('common-bus-4'); },
    toggleASM: () => { state.asM ^= 1; refresh('adder-subtractor'); },
    setAS: (k, v) => { state[k] = v; refresh('adder-subtractor'); },
    toggleAC: (k) => { state[k] ^= 1; refresh('arithmetic-circuit'); },
    setAC: (s) => { state.acS1 = +s[0]; state.acS0 = +s[1]; state.acCin = +s[2]; refresh('arithmetic-circuit'); },
    setLU: (k, v) => { state[k] = v; refresh('logic-unit'); },
    setLUSel: (i) => { state.luS1 = (i>>1)&1; state.luS0 = i&1; refresh('logic-unit'); },
    setALSU: (i) => { state.alsuS = i; refresh('alsu'); },
    setBCBus: (i) => { state.bcBus = i; refresh('bc-bus'); },
    toggleAddrI: () => { state.addrI ^= 1; refresh('addressing-modes'); },
    setAddrOp: (v) => { state.addrOp = v; refresh('addressing-modes'); },
    setAddrHex: (v) => { state.addrHex = v; refresh('addressing-modes'); },
    toggleIC: (k) => { state[k] ^= 1; refresh('instruction-cycle'); },
    setICStep: (i) => { state.icStep = i; refresh('instruction-cycle'); },
    setBSA: (v) => { state.bsaAfter = v; refresh('bsa-diagram'); },
    setTP: (p) => { state.tpPass = p; refresh('two-pass'); },
    setMH: (i) => { state.mhIdx = i; refresh('memory-hierarchy'); },
    setAM: (id) => { state.amMode = id; refresh('addressing-example'); },
    setCF: (h) => { state.cfHit = h; refresh('cache-flow'); },
    setCMTab: (t) => { state.cmTab = t; refresh('cache-mapping-viz'); },
    presetCache: (k) => {
      const p = { final1: [20,32,16,1,'32970'], s30: [20,32,16,1,'0DB63'], s33: [26,16384,64,4,'0'] }[k];
      ['cc-ram','cc-blk','cc-sz','cc-way','cc-hex'].forEach((id,i)=>document.getElementById(id).value=p[i]);
      calcCache();
    },
    calcCache,
    calcAMAT,
    calcWB
  };
})();
