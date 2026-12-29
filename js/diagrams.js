/* ============================================================
   Interactive SVG Diagrams & Hardware Calculators Engine
   Theme-aware, responsive, crystal-clear visual learning!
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

  // State objects
  const state = {
    ctP: 1,
    busSel: 0,
    asM: 1, asA: '1110', asB: '1001',
    acS1: 0, acS0: 1, acCin: 1,
    luS1: 0, luS0: 0, luA: '1100', luB: '1010',
    alsuS: 0, alsuCin: 0,
    bcBus: 1,
    addrI: 0, addrOp: 1, addrHex: '250',
    icStep: 0, icD7: 0, icI: 0,
    bsaAfter: false,
    tpPass: 1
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
      case 'cache-calc': renderCacheCalc(el); break;
    }
  }

  function refresh(id) {
    document.querySelectorAll(`[data-diagram="${id}"]`).forEach(el => renderDiagram(id, el));
  }

  /* 1. Controlled Transfer & Timing Diagram (Slide 14) */
  function renderControlledTransfer(el) {
    const p = state.ctP;
    const w = p ? 'var(--svg-highlight)' : 'var(--svg-wire)';
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">Control Signal <code>P</code>:
          <button class="bit-toggle ${p ? 'on' : ''}" onclick="Diagrams.toggleCT()">${p}</button>
        </div>
        <span class="badge ${p ? 'badge-success' : 'badge-neutral'}">${p ? 'P = 1 → Transfer R2 ← R1 عند الحافة (t+1)' : 'P = 0 → لا يتم النقل'}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 700 220" width="700" height="220">
          <!-- Block diagram -->
          <rect x="40" y="34" width="120" height="46" rx="8" fill="var(--svg-box)" stroke="var(--svg-box-stroke)" stroke-width="2"/>
          <text x="100" y="54" text-anchor="middle" fill="var(--svg-text)" font-family="Cairo" font-size="13" font-weight="700">Control</text>
          <text x="100" y="71" text-anchor="middle" fill="var(--svg-text)" font-family="Cairo" font-size="13" font-weight="700">Circuit</text>

          <rect x="260" y="25" width="145" height="36" rx="6" fill="var(--svg-box)" stroke="${p ? 'var(--svg-highlight)' : 'var(--svg-box-stroke)'}" stroke-width="2.2"/>
          <text x="332" y="48" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="14" font-weight="700">R2 (Dest)</text>

          <rect x="260" y="92" width="145" height="36" rx="6" fill="var(--svg-box)" stroke="var(--svg-box-stroke)" stroke-width="2"/>
          <text x="332" y="115" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="14" font-weight="700">R1 (Source)</text>

          <!-- P -> Load -->
          <line x1="160" y1="44" x2="260" y2="44" stroke="${w}" stroke-width="2.8"/>
          <text x="210" y="37" text-anchor="middle" fill="${w}" font-family="JetBrains Mono" font-size="12" font-weight="700">P → Load (${p})</text>
          <!-- R1 -> R2 (n lines) -->
          <line x1="332" y1="92" x2="332" y2="62" stroke="${w}" stroke-width="3"/>
          <polygon points="326,70 338,70 332,61" fill="${w}"/>
          <text x="352" y="81" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="11">n bits</text>
          <!-- Clock -->
          <path d="M100 34 V12 H455 V110 H405 M455 44 H405" fill="none" stroke="var(--svg-wire-active)" stroke-width="1.8"/>
          <text x="466" y="48" fill="var(--svg-wire-active)" font-family="JetBrains Mono" font-size="12" font-weight="700">Clock ↑</text>

          <!-- Timing Diagram -->
          <text x="40" y="162" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="12" font-weight="700">Clock</text>
          <path d="M95 166 H150 V142 H220 V166 H290 V142 H360 V166 H430 V142 H500 V166 H580" fill="none" stroke="var(--svg-wire-active)" stroke-width="2.2"/>
          <text x="290" y="137" text-anchor="middle" fill="var(--svg-warn)" font-family="JetBrains Mono" font-size="11" font-weight="700">t</text>
          <text x="430" y="137" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="11" font-weight="700">t+1 ↑</text>

          <text x="40" y="200" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="12" font-weight="700">Load</text>
          <path d="${p ? 'M95 204 H292 L304 180 H428 L440 204 H580' : 'M95 204 H580'}" fill="none" stroke="${w}" stroke-width="2.5"/>
          <line x1="430" y1="142" x2="430" y2="208" stroke="var(--svg-highlight)" stroke-dasharray="4 3" stroke-width="1.4"/>
          ${p ? '<text x="495" y="192" fill="var(--svg-highlight)" font-family="Cairo" font-size="12" font-weight="700">← Transfer occurs here!</text>' : ''}
        </svg>
        <div class="diagram-caption">لاحظ: نفس الـ Clock توصل للـ Control Circuit وللمسجل <code>R2</code>؛ القيمة تتنقل في الحافة الموجبة التالية <strong>(t+1)</strong>.</div>
      </div>`;
  }

  /* 2. 4-Register x 4-bit Common Bus (Slide 18) */
  function renderCommonBus4(el) {
    const names = ['A', 'B', 'C', 'D'];
    const vals = ['1011', '0110', '1101', '0011'];
    const s = state.busSel;
    const x = (s >> 1) & 1, y = s & 1;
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
        <svg viewBox="0 0 740 250" width="740" height="250">
          ${names.map((n, i) => {
            const rx = 55 + i * 170;
            const act = s === i;
            return `
              <rect x="${rx}" y="18" width="130" height="44" rx="8" fill="var(--svg-box)" stroke="${act ? 'var(--svg-highlight)' : 'var(--svg-box-stroke)'}" stroke-width="${act ? 2.8 : 1.8}"/>
              <text x="${rx+65}" y="36" text-anchor="middle" fill="${act ? 'var(--svg-highlight)' : 'var(--svg-text)'}" font-family="JetBrains Mono" font-size="13" font-weight="800">Reg ${n}</text>
              <text x="${rx+65}" y="53" text-anchor="middle" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="12">${vals[i]}</text>
              <line x1="${rx+65}" y1="62" x2="${rx+65}" y2="108" stroke="${act ? 'var(--svg-highlight)' : 'var(--svg-wire)'}" stroke-width="${act ? 3 : 1.4}" stroke-dasharray="${act ? '' : '4 3'}"/>`;
          }).join('')}
          ${[0,1,2,3].map(bit => {
            const mx = 55 + bit * 170;
            const bval = vals[s][bit];
            return `
              <rect x="${mx+12}" y="108" width="106" height="62" rx="8" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="2"/>
              <text x="${mx+65}" y="133" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="12" font-weight="800">4×1 MUX #${bit}</text>
              <text x="${mx+65}" y="152" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="12" font-weight="700">in${s}: ${names[s]}${bit} = ${bval}</text>
              <line x1="${mx+65}" y1="170" x2="${mx+65}" y2="210" stroke="var(--svg-highlight)" stroke-width="2.6"/>
              <circle cx="${mx+65}" cy="212" r="4.5" fill="var(--svg-highlight)"/>
              <text x="${mx+65}" y="232" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="12" font-weight="800">Line ${bit}: ${bval}</text>`;
          }).join('')}
          <line x1="25" y1="190" x2="700" y2="190" stroke="var(--svg-warn)" stroke-width="1.6"/>
          <text x="16" y="185" fill="var(--svg-warn)" font-family="JetBrains Mono" font-size="11" font-weight="700">Select x=${x}, y=${y}</text>
        </svg>
        <div class="diagram-caption">4 مسجلات × 4 بت → احتاجوا <strong>4 Multiplexers</strong>، حجم كل واحد <strong>4×1</strong>، وخطين اختيار (<code>x, y</code>).</div>
      </div>`;
  }

  /* 3. 4-bit Binary Adder-Subtractor (Slide 29) */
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
    const Srev = [...bits].reverse();
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">Mode <code>M</code>:
          <button class="bit-toggle ${M ? 'warn-on' : 'on'}" onclick="Diagrams.toggleASM()">${M}</button>
          <span class="badge ${M ? 'badge-warning' : 'badge-success'}">${M ? 'Subtract (A + B\' + 1)' : 'Add (A + B)'}</span>
        </div>
        <div class="ctrl-group">A: <input class="form-input" style="width:76px" maxlength="4" value="${A}" oninput="Diagrams.setAS('asA', this.value)" /></div>
        <div class="ctrl-group">B: <input class="form-input" style="width:76px" maxlength="4" value="${B}" oninput="Diagrams.setAS('asB', this.value)" /></div>
        <span class="badge badge-purple mono">S3S2S1S0 = ${Sstr} | C4 = ${c}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 700 200" width="700" height="200">
          <line x1="65" y1="22" x2="650" y2="22" stroke="${M ? 'var(--svg-warn)' : 'var(--svg-wire)'}" stroke-width="2.2"/>
          <text x="658" y="26" fill="${M ? 'var(--svg-warn)' : 'var(--svg-text)'}" font-family="JetBrains Mono" font-size="12" font-weight="800">M=${M}</text>
          ${Srev.map((bt, k) => {
            const x = 90 + k * 145;
            return `
              <text x="${x+25}" y="42" text-anchor="middle" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="11">B${bt.idx}=${bt.b}</text>
              <line x1="${x+25}" y1="46" x2="${x+25}" y2="62" stroke="var(--svg-wire)" stroke-width="1.8"/>
              <line x1="${x+40}" y1="22" x2="${x+40}" y2="62" stroke="${M ? 'var(--svg-warn)' : 'var(--svg-wire)'}" stroke-width="1.8"/>
              <rect x="${x+10}" y="62" width="46" height="24" rx="10" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="1.8"/>
              <text x="${x+33}" y="78" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="10" font-weight="700">XOR</text>
              <line x1="${x+33}" y1="86" x2="${x+33}" y2="112" stroke="var(--svg-highlight)" stroke-width="2"/>
              <text x="${x+15}" y="103" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="10">${bt.bx}</text>
              <text x="${x+76}" y="42" text-anchor="middle" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="11">A${bt.idx}=${bt.a}</text>
              <line x1="${x+76}" y1="46" x2="${x+76}" y2="112" stroke="var(--svg-wire-active)" stroke-width="1.8"/>
              <rect x="${x+6}" y="112" width="90" height="44" rx="8" fill="var(--svg-box)" stroke="var(--svg-box-stroke)" stroke-width="2"/>
              <text x="${x+51}" y="138" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="13" font-weight="800">FA ${bt.idx}</text>
              <line x1="${x+51}" y1="156" x2="${x+51}" y2="176" stroke="var(--svg-highlight)" stroke-width="2.2"/>
              <text x="${x+51}" y="191" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="12" font-weight="800">S${bt.idx}=${bt.s}</text>
              ${k < 3 ? `<line x1="${x+6}" y1="134" x2="${x-49}" y2="134" stroke="var(--svg-warn)" stroke-width="1.8"/><text x="${x-22}" y="127" text-anchor="middle" fill="var(--svg-warn)" font-family="JetBrains Mono" font-size="10">C=${bt.cout}</text>` : ''}`;
          }).join('')}
          <path d="M650 22 V134 H621" fill="none" stroke="${M ? 'var(--svg-warn)' : 'var(--svg-wire)'}" stroke-width="2"/>
          <text x="655" y="126" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="10">C0=${M}</text>
          <line x1="96" y1="134" x2="48" y2="134" stroke="var(--svg-warn)" stroke-width="2.2"/>
          <text x="26" y="138" text-anchor="middle" fill="var(--svg-warn)" font-family="JetBrains Mono" font-size="12" font-weight="800">C4=${c}</text>
        </svg>
        <div class="diagram-caption">جرّب مثال الميد ترم الشهير: <code>M=1, A=1110, B=1001</code> → هتلاقي الناتج <code>S=0101, C4=1</code>!</div>
      </div>`;
  }

  /* 4. Arithmetic Circuit — Slide 30 (THE #1 Exam Diagram!) */
  const ARITH_ROWS = [
    { s: '000', y: 'B',  out: 'D = A + B',     op: 'Add' },
    { s: '001', y: 'B',  out: 'D = A + B + 1', op: 'Add with carry' },
    { s: '010', y: "B'", out: "D = A + B'",    op: 'Subtract with borrow (A−B−1)' },
    { s: '011', y: "B'", out: "D = A + B'+ 1", op: 'Subtract (A−B)' },
    { s: '100', y: '0',  out: 'D = A',         op: 'Transfer A' },
    { s: '101', y: '0',  out: 'D = A + 1',     op: 'Increment A' },
    { s: '110', y: '1',  out: 'D = A − 1',     op: 'Decrement A' },
    { s: '111', y: '1',  out: 'D = A',         op: 'Transfer A (A−1+1)' }
  ];

  function renderArithmeticCircuit(el) {
    const code = `${state.acS1}${state.acS0}${state.acCin}`;
    const muxIdx = (state.acS1 << 1) | state.acS0;
    const row = ARITH_ROWS[parseInt(code, 2)];
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group"><code>S1</code> <button class="bit-toggle ${state.acS1 ? 'on' : ''}" onclick="Diagrams.toggleAC('acS1')">${state.acS1}</button></div>
        <div class="ctrl-group"><code>S0</code> <button class="bit-toggle ${state.acS0 ? 'on' : ''}" onclick="Diagrams.toggleAC('acS0')">${state.acS0}</button></div>
        <div class="ctrl-group"><code>Cin</code> <button class="bit-toggle ${state.acCin ? 'warn-on' : ''}" onclick="Diagrams.toggleAC('acCin')">${state.acCin}</button></div>
        <span class="badge badge-success mono">S1S0Cin = ${code} → ${row.out} (${row.op})</span>
      </div>
      <div class="grid-2">
        <div class="diagram-box" style="margin:0">
          <svg viewBox="0 0 390 230" width="390" height="230">
            <text x="16" y="34" fill="var(--svg-warn)" font-family="JetBrains Mono" font-size="11" font-weight="700">Cin=${state.acCin}</text>
            <path d="M58 30 H322 V78" fill="none" stroke="${state.acCin ? 'var(--svg-warn)' : 'var(--svg-wire)'}" stroke-width="2.2"/>
            <text x="16" y="60" fill="var(--svg-wire-active)" font-family="JetBrains Mono" font-size="11" font-weight="700">A_i</text>
            <path d="M44 56 H280 V106" fill="none" stroke="var(--svg-wire-active)" stroke-width="2.2"/>
            <!-- Inputs to 4x1 MUX -->
            ${[
              { idx: 0, label: 'B_i', y: 112 },
              { idx: 1, label: "B_i'", y: 136 },
              { idx: 2, label: '0', y: 160 },
              { idx: 3, label: '1', y: 184 }
            ].map(inp => {
              const act = muxIdx === inp.idx;
              return `
                <text x="64" y="${inp.y+4}" text-anchor="end" fill="${act ? 'var(--svg-highlight)' : 'var(--svg-sub)'}" font-family="JetBrains Mono" font-size="12" font-weight="${act ? 800 : 500}">${inp.label}</text>
                <line x1="72" y1="${inp.y}" x2="128" y2="${inp.y}" stroke="${act ? 'var(--svg-highlight)' : 'var(--svg-wire)'}" stroke-width="${act ? 3.2 : 1.5}"/>`;
            }).join('')}
            <!-- MUX box -->
            <rect x="128" y="92" width="90" height="110" rx="8" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="2.2"/>
            <text x="173" y="140" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="13" font-weight="800">4×1 MUX</text>
            <text x="173" y="160" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="11" font-weight="700">Y = ${row.y}</text>
            <text x="173" y="185" text-anchor="middle" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="10">S1=${state.acS1} S0=${state.acS0}</text>
            <!-- Y -> FA -->
            <line x1="218" y1="146" x2="274" y2="146" stroke="var(--svg-highlight)" stroke-width="2.8"/>
            <text x="246" y="138" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="11" font-weight="700">Y_i</text>
            <!-- FA box -->
            <rect x="274" y="78" width="76" height="90" rx="8" fill="var(--svg-box)" stroke="var(--svg-highlight)" stroke-width="2.4"/>
            <text x="312" y="128" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="15" font-weight="800">FA</text>
            <!-- Output D -->
            <line x1="350" y1="122" x2="378" y2="122" stroke="var(--svg-highlight)" stroke-width="3"/>
            <text x="378" y="114" text-anchor="end" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="11" font-weight="800">D_i</text>
            <text x="195" y="220" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="12" font-weight="800">Output: ${row.out}</text>
          </svg>
        </div>
        <div class="table-wrap" style="margin:0">
          <table class="ltr-table" style="font-size:0.82rem">
            <thead><tr><th>S1S0Cin</th><th>Y</th><th>Output</th><th>Op</th></tr></thead>
            <tbody>
              ${ARITH_ROWS.map(r => `<tr class="${r.s === code ? 'row-active' : ''}" style="cursor:pointer" onclick="Diagrams.setAC('${r.s}')">
                <td class="mono">${r.s}</td><td class="mono">${r.y}</td><td class="mono">${r.out}</td><td>${r.op}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  /* 5. Logic Circuit 4x1 MUX (Slide 33) */
  function renderLogicUnit(el) {
    const sel = (state.luS1 << 1) | state.luS0;
    const ops = [
      { n: 'AND', sym: '∧', fn: (a,b) => a & b },
      { n: 'OR',  sym: '∨', fn: (a,b) => a | b },
      { n: 'XOR', sym: '⊕', fn: (a,b) => a ^ b },
      { n: 'NOT A', sym: "'", fn: (a) => a ^ 1 }
    ];
    const A = state.luA.padStart(4,'0').slice(-4).replace(/[^01]/g,'0');
    const B = state.luB.padStart(4,'0').slice(-4).replace(/[^01]/g,'0');
    const res = A.split('').map((c,i) => ops[sel].fn(+c, +B[i])).join('');
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">A: <input class="form-input" style="width:74px" maxlength="4" value="${A}" oninput="Diagrams.setLU('luA', this.value)" /></div>
        <div class="ctrl-group">B: <input class="form-input" style="width:74px" maxlength="4" value="${B}" oninput="Diagrams.setLU('luB', this.value)" /></div>
        ${ops.map((o,i) => `<button class="btn btn-sm ${sel===i?'btn-primary':''}" onclick="Diagrams.setLUSel(${i})">${(i>>1)&1}${i&1}: ${o.n}</button>`).join('')}
        <span class="badge badge-success mono">F = ${res}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 540 165" width="540" height="165">
          ${ops.map((o, i) => {
            const y = 30 + i * 32;
            const act = sel === i;
            return `
              <rect x="90" y="${y-13}" width="110" height="24" rx="6" fill="var(--svg-gate)" stroke="${act ? 'var(--svg-highlight)' : 'var(--svg-box-stroke)'}" stroke-width="${act ? 2.4 : 1.4}"/>
              <text x="145" y="${y+3}" text-anchor="middle" fill="${act ? 'var(--svg-highlight)' : 'var(--svg-text)'}" font-family="JetBrains Mono" font-size="11" font-weight="700">${o.n} (${o.sym})</text>
              <line x1="200" y1="${y}" x2="290" y2="${y}" stroke="${act ? 'var(--svg-highlight)' : 'var(--svg-wire)'}" stroke-width="${act ? 3 : 1.4}"/>
              <text x="245" y="${y-5}" text-anchor="middle" fill="${act ? 'var(--svg-highlight)' : 'var(--svg-sub)'}" font-family="JetBrains Mono" font-size="10">${i}</text>`;
          }).join('')}
          <text x="42" y="76" text-anchor="middle" fill="var(--svg-wire-active)" font-family="JetBrains Mono" font-size="12" font-weight="700">A = ${A}</text>
          <text x="42" y="96" text-anchor="middle" fill="var(--svg-warn)" font-family="JetBrains Mono" font-size="12" font-weight="700">B = ${B}</text>
          <rect x="290" y="18" width="110" height="128" rx="8" fill="var(--svg-box)" stroke="var(--svg-wire-active)" stroke-width="2.2"/>
          <text x="345" y="74" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="13" font-weight="800">4×1 MUX</text>
          <text x="345" y="96" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="11">S1=${state.luS1} S0=${state.luS0}</text>
          <line x1="400" y1="82" x2="462" y2="82" stroke="var(--svg-highlight)" stroke-width="3"/>
          <text x="498" y="86" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="13" font-weight="800">${res}</text>
        </svg>
        <div class="diagram-caption">Hardware Logic Unit (Slide 33): بوابات <code>AND, OR, XOR, NOT</code> داخلة على <code>4×1 MUX</code> وتختار العملية بـ <code>S1 S0</code>.</div>
      </div>`;
  }

  /* 6. ALSU Block Diagram (Slide 50) */
  function renderALSU(el) {
    const opts = [
      { l: '0000', c: 0, o: 'F = A', f: 'Transfer A', p: 'arith' },
      { l: '0000', c: 1, o: 'F = A + 1', f: 'Increment A', p: 'arith' },
      { l: '0001', c: 0, o: 'F = A + B', f: 'Addition', p: 'arith' },
      { l: '0001', c: 1, o: 'F = A + B + 1', f: 'Add with carry', p: 'arith' },
      { l: '0010', c: 0, o: "F = A + B'", f: 'Sub w/ borrow', p: 'arith' },
      { l: '0010', c: 1, o: "F = A + B'+ 1", f: 'Subtraction', p: 'arith' },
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
    el.innerHTML = `
      <div class="diagram-controls">
        <label class="ctrl-group">اختار عملية ALSU:
          <select class="form-select" onchange="Diagrams.setALSU(+this.value)">
            ${opts.map((x,i) => `<option value="${i}" ${i===state.alsuS?'selected':''}>${x.l} (Cin=${x.c}) — ${x.f} (${x.o})</option>`).join('')}
          </select>
        </label>
        <span class="badge badge-success mono">${sel.o}</span>
      </div>
      <div class="diagram-box">
        <svg viewBox="0 0 640 210" width="640" height="210">
          <rect x="130" y="25" width="150" height="62" rx="10" fill="var(--svg-box)" stroke="${sel.p==='arith'?'var(--svg-highlight)':'var(--svg-box-stroke)'}" stroke-width="${sel.p==='arith'?3:1.8}"/>
          <text x="205" y="53" text-anchor="middle" fill="var(--svg-text)" font-family="Cairo" font-size="13" font-weight="800">Arithmetic Circuit</text>
          <text x="205" y="72" text-anchor="middle" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="10">S3 S2 = 00</text>

          <rect x="130" y="102" width="150" height="54" rx="10" fill="var(--svg-box)" stroke="${sel.p==='logic'?'var(--svg-highlight)':'var(--svg-box-stroke)'}" stroke-width="${sel.p==='logic'?3:1.8}"/>
          <text x="205" y="128" text-anchor="middle" fill="var(--svg-text)" font-family="Cairo" font-size="13" font-weight="800">Logic Circuit</text>
          <text x="205" y="145" text-anchor="middle" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="10">S3 S2 = 01</text>

          <line x1="280" y1="56" x2="395" y2="56" stroke="${sel.p==='arith'?'var(--svg-highlight)':'var(--svg-wire)'}" stroke-width="${sel.p==='arith'?3:1.6}"/>
          <text x="338" y="49" text-anchor="middle" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="11">0: D_i</text>
          <line x1="280" y1="128" x2="395" y2="96" stroke="${sel.p==='logic'?'var(--svg-highlight)':'var(--svg-wire)'}" stroke-width="${sel.p==='logic'?3:1.6}"/>
          <text x="338" y="105" text-anchor="middle" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="11">1: E_i</text>
          <line x1="120" y1="172" x2="395" y2="132" stroke="${sel.p==='shr'?'var(--svg-highlight)':'var(--svg-wire)'}" stroke-width="${sel.p==='shr'?3:1.6}"/>
          <text x="205" y="166" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="11">2: shr (A_{i-1}) — S3S2=10</text>
          <line x1="120" y1="194" x2="395" y2="162" stroke="${sel.p==='shl'?'var(--svg-highlight)':'var(--svg-wire)'}" stroke-width="${sel.p==='shl'?3:1.6}"/>
          <text x="205" y="191" fill="var(--svg-sub)" font-family="JetBrains Mono" font-size="11">3: shl (A_{i+1}) — S3S2=11</text>

          <rect x="395" y="34" width="110" height="145" rx="10" fill="var(--svg-gate)" stroke="var(--svg-wire-active)" stroke-width="2.4"/>
          <text x="450" y="96" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="14" font-weight="800">4×1 MUX</text>
          <text x="450" y="118" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="11">S3S2=${sel.l.slice(0,2)}</text>

          <line x1="505" y1="106" x2="560" y2="106" stroke="var(--svg-highlight)" stroke-width="3.2"/>
          <text x="598" y="110" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="13" font-weight="800">F_i</text>
          <text x="55" y="88" text-anchor="middle" fill="var(--svg-wire-active)" font-family="JetBrains Mono" font-size="12" font-weight="700">A_i, B_i</text>
          <text x="55" y="106" text-anchor="middle" fill="var(--svg-warn)" font-family="JetBrains Mono" font-size="11">S1 S0 Cin</text>
        </svg>
        <div class="diagram-caption">المدخلين <code>S3 S2</code> يختاروا النوع (00 حسابي، 01 منطقي، 10 إزاحة يمين، 11 إزاحة شمال)!</div>
      </div>`;
  }

  /* 7. Basic Computer 16-bit Common Bus (Slide 61-62) */
  function renderBCBus(el) {
    const items = [
      { id: 0, code: '000', name: 'None', info: 'لا يوجد مصدر مختار' },
      { id: 1, code: '001', name: 'AR (12b)', info: '12 بت → أعلى 4 بتات تُملأ بأصفار (0000)' },
      { id: 2, code: '010', name: 'PC (12b)', info: '12 بت → أعلى 4 بتات تُملأ بأصفار (0000)' },
      { id: 3, code: '011', name: 'DR (16b)', info: 'كلمة كاملة 16 بت للـ Common Bus' },
      { id: 4, code: '100', name: 'AC (16b)', info: 'Accumulator → متصل بـ ALU و Bus' },
      { id: 5, code: '101', name: 'IR (16b)', info: 'Instruction Register (لا يملك INR/CLR)' },
      { id: 6, code: '110', name: 'TR (16b)', info: 'Temporary Register' },
      { id: 7, code: '111', name: 'Memory (4096×16)', info: 'مخرجات الذاكرة للعنوان AR (عند Read=1)' }
    ];
    const cur = items[state.bcBus];
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group"><code>S2 S1 S0</code>:</div>
        ${items.map(it => `<button class="btn btn-sm ${state.bcBus===it.id?'btn-primary':''}" onclick="Diagrams.setBCBus(${it.id})">${it.code}: ${it.name.split(' ')[0]}</button>`).join('')}
      </div>
      <div class="callout callout-success" style="margin:0.4rem 0">
        <strong>المسار النشط الآن:</strong> <code>S2S1S0 = ${cur.code}</code> ⇒ <strong>${cur.name}</strong> — ${cur.info}
      </div>`;
  }

  /* 8. Addressing Modes & Live Instruction Decoder (Slide 55-56) */
  function renderAddressingModes(el) {
    const I = state.addrI, op = state.addrOp, addr = state.addrHex.replace(/[^0-9a-fA-F]/g,'').padStart(3,'0').slice(-3).toUpperCase();
    const firstNibble = ((I << 3) | op).toString(16).toUpperCase();
    const hex = firstNibble + addr;
    const isRRI = op === 7 && I === 0;
    const isIO  = op === 7 && I === 1;
    const ops = ['AND','ADD','LDA','STA','BUN','BSA','ISZ','RRI/IO'];
    const kind = isRRI ? 'Register-Reference (7xxx)' : isIO ? 'Input-Output (Fxxx)' : (I ? 'Indirect Memory-Reference (8xxx–Exxx)' : 'Direct Memory-Reference (0xxx–6xxx)');
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group">Bit 15 (<code>I</code>): <button class="bit-toggle ${I?'warn-on':'on'}" onclick="Diagrams.toggleAddrI()">${I}</button></div>
        <div class="ctrl-group">Opcode (14–12):
          <select class="form-select" onchange="Diagrams.setAddrOp(+this.value)">
            ${ops.map((n,i)=>`<option value="${i}" ${i===op?'selected':''}>${i.toString(2).padStart(3,'0')} — ${n}</option>`).join('')}
          </select>
        </div>
        <div class="ctrl-group">Address (11–0 Hex): <input class="form-input" style="width:74px" maxlength="3" value="${addr}" oninput="Diagrams.setAddrHex(this.value)" /></div>
      </div>
      <div class="grid-2">
        <div class="card" style="margin:0;text-align:center">
          <div class="muted" style="font-size:0.8rem">Hex Code الناتج</div>
          <div class="mono accent" style="font-size:2rem;font-weight:900">${hex}</div>
          <div class="badge ${isIO?'badge-purple':isRRI?'badge-warning':I?'badge-danger':'badge-success'} mt-1">${kind}</div>
          <div class="mono muted mt-1" style="font-size:0.8rem">[${I}] [${op.toString(2).padStart(3,'0')}] [${parseInt(addr,16).toString(2).padStart(12,'0')}]</div>
        </div>
        <div class="diagram-box" style="margin:0">
          <svg viewBox="0 0 360 140" width="360" height="140">
            <rect x="20" y="18" width="140" height="32" rx="6" fill="var(--svg-box)" stroke="var(--svg-highlight)" stroke-width="2"/>
            <text x="90" y="39" text-anchor="middle" fill="var(--svg-text)" font-family="JetBrains Mono" font-size="11">${I} | ${ops[op].slice(0,3)} | ${addr}</text>
            ${I === 0 ? `
              <line x1="160" y1="34" x2="215" y2="34" stroke="var(--svg-highlight)" stroke-width="2.2"/>
              <rect x="215" y="18" width="125" height="32" rx="6" fill="var(--svg-box)" stroke="var(--svg-highlight)" stroke-width="2"/>
              <text x="277" y="39" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="11">M[${addr}] = Operand</text>
              <text x="180" y="96" text-anchor="middle" fill="var(--svg-highlight)" font-family="Cairo" font-size="13" font-weight="800">Direct: 1 Memory Access → EA = ${addr}</text>
            ` : `
              <line x1="160" y1="34" x2="215" y2="34" stroke="var(--svg-warn)" stroke-width="2.2"/>
              <rect x="215" y="18" width="125" height="32" rx="6" fill="var(--svg-box)" stroke="var(--svg-warn)" stroke-width="2"/>
              <text x="277" y="39" text-anchor="middle" fill="var(--svg-warn)" font-family="JetBrains Mono" font-size="11">M[${addr}] = EA</text>
              <line x1="277" y1="50" x2="277" y2="80" stroke="var(--svg-highlight)" stroke-width="2.2"/>
              <rect x="215" y="80" width="125" height="32" rx="6" fill="var(--svg-box)" stroke="var(--svg-highlight)" stroke-width="2"/>
              <text x="277" y="101" text-anchor="middle" fill="var(--svg-highlight)" font-family="JetBrains Mono" font-size="11">M[EA] = Operand</text>
              <text x="105" y="100" text-anchor="middle" fill="var(--svg-warn)" font-family="Cairo" font-size="12" font-weight="800">Indirect: 2 Accesses!</text>
            `}
          </svg>
        </div>
      </div>`;
  }

  /* 9. Instruction Cycle Flowchart (Slide 71) */
  function renderInstructionCycle(el) {
    const steps = [
      { t: 'T0', code: 'AR ← PC', ar: 'نسخ عنوان التعليمة القادمة من PC إلى AR.' },
      { t: 'T1', code: 'IR ← M[AR], PC ← PC + 1', ar: 'جلب التعليمة من الذاكرة إلى IR وزيادة PC بـ 1.' },
      { t: 'T2', code: 'Decode IR(12-14), AR ← IR(0-11), I ← IR(15)', ar: 'فك شفرة Opcode وتحديد العنوان وبت I.' },
      { t: 'T3', code: state.icD7 ? (state.icI ? 'D7IT3: Execute I/O, SC←0' : "D7I'T3: Execute Reg-Ref, SC←0") : (state.icI ? "D7'IT3: AR ← M[AR] (Indirect!)" : "D7'I'T3: Nothing (Direct)"), ar: state.icD7 ? 'تنفيذ أمر مسجل أو I/O ثم تصفير العداد SC للرجوع لـ T0.' : (state.icI ? 'جلب العنوان الفعلي (EA) من الذاكرة لأن I=1.' : 'العنوان المباشر موجود أصلاً في AR، ننتظر T4.') },
      { t: 'T4', code: state.icD7 ? 'Cycle restarted at T0!' : 'Execute Memory-Reference, SC ← 0', ar: state.icD7 ? 'انتهت التعليمة في T3!' : 'تنفيذ تعليمة الذاكرة (AND/ADD/LDA/STA/BUN/BSA/ISZ) وتصفير SC.' }
    ];
    const s = steps[state.icStep];
    el.innerHTML = `
      <div class="diagram-controls">
        <div class="ctrl-group"><code>D7</code> <button class="bit-toggle ${state.icD7?'warn-on':'on'}" onclick="Diagrams.toggleIC('icD7')">${state.icD7}</button> <span class="muted" style="font-size:0.78rem">${state.icD7?'Reg/IO':'MRI'}</span></div>
        <div class="ctrl-group"><code>I</code> <button class="bit-toggle ${state.icI?'warn-on':'on'}" onclick="Diagrams.toggleIC('icI')">${state.icI}</button></div>
        <div class="ctrl-group">
          ${steps.map((st,i)=>`<button class="btn btn-sm ${i===state.icStep?'btn-primary':''}" onclick="Diagrams.setICStep(${i})">${st.t}</button>`).join('')}
        </div>
      </div>
      <div class="callout callout-success" style="margin:0.35rem 0">
        <strong>المرحلة الحالية ${s.t}:</strong> <code>${s.code}</code><br>${s.ar}
      </div>`;
  }

  /* 10. BSA Before/After Diagram (Slide 75) */
  function renderBSADiagram(el) {
    const after = state.bsaAfter;
    el.innerHTML = `
      <div class="diagram-controls">
        <button class="btn btn-sm ${!after?'btn-primary':''}" onclick="Diagrams.setBSA(false)">قبل التنفيذ (at T4)</button>
        <button class="btn btn-sm ${after?'btn-primary':''}" onclick="Diagrams.setBSA(true)">بعد التنفيذ (After BSA)</button>
        <span class="badge ${after?'badge-success':'badge-neutral'} mono">${after ? 'M[135]=21 , PC=136' : 'PC=21 , AR=135'}</span>
      </div>
      <div class="table-wrap" style="margin:0">
        <table class="ltr-table">
          <thead><tr><th>Address</th><th>Memory Content</th><th>Pointer</th></tr></thead>
          <tbody>
            <tr><td class="mono">20</td><td class="mono">0 BSA 135</td><td>—</td></tr>
            <tr><td class="mono">21</td><td class="mono">Next instruction</td><td>${!after ? '<span class="badge badge-warning">PC = 21</span>' : '—'}</td></tr>
            <tr class="${after?'row-active':''}"><td class="mono">135</td><td class="mono">${after ? '21 (Return Addr!)' : '(empty)'}</td><td>${!after ? '<span class="badge">AR = 135</span>' : '<span class="badge badge-success">Saved PC!</span>'}</td></tr>
            <tr class="${after?'row-active':''}"><td class="mono">136</td><td class="mono">Subroutine start</td><td>${after ? '<span class="badge badge-success">PC = 136</span>' : '—'}</td></tr>
            <tr><td class="mono">...</td><td class="mono">1 BUN 135</td><td>Indirect return to 21</td></tr>
          </tbody>
        </table>
      </div>`;
  }

  /* 11. Two-Pass Assembler Flow (Slides 105 & 107) */
  function renderTwoPass(el) {
    const p1 = state.tpPass === 1;
    el.innerHTML = `
      <div class="diagram-controls">
        <button class="btn btn-sm ${p1?'btn-primary':''}" onclick="Diagrams.setTP(1)">First Pass (بناء جدول الرموز)</button>
        <button class="btn btn-sm ${!p1?'btn-primary':''}" onclick="Diagrams.setTP(2)">Second Pass (الترجمة للثنائي/Hex)</button>
      </div>
      ${p1 ? `
        <div class="callout" style="margin:0">
          <strong>🔄 خطوات First Pass:</strong><br>
          1. <code>LC := 0</code> → اقرأ السطر التالي.<br>
          2. هل يوجد <strong>Label</strong>؟ <strong>نعم</strong> ← خزّن الرمز وقيمة <code>LC</code> في <strong>Address Symbol Table</strong> ← زوّد LC بـ 1.<br>
          3. هل هو <strong>ORG</strong>؟ <strong>نعم</strong> ← اضبط <code>LC</code> على عنوان ORG (لا تزود LC!).<br>
          4. هل هو <strong>END</strong>؟ <strong>نعم</strong> ← انتقل إلى <strong>Second Pass</strong>!
        </div>` : `
        <div class="callout callout-success" style="margin:0">
          <strong>⚙️ خطوات Second Pass (تستخدم 4 جداول!):</strong><br>
          1. <strong>Pseudo-Instruction Table</strong> (ORG, END, DEC, HEX)<br>
          2. <strong>MRI Table</strong> (AND=0/8 .. ISZ=6/E → ضع bits 12–14 + bit 15 للـ I)<br>
          3. <strong>Non-MRI Table</strong> (CLA=7800 .. IOF=F040)<br>
          4. <strong>Address Symbol Table</strong> (ابحث عن عنوان الرمز → bits 0–11)<br>
          ← اجمع كل الأجزاء وخزّن الكود الناتج في <code>LC</code> وزوّد <code>LC</code>!
        </div>`}`;
  }

  /* 12. Cache & AMAT Interactive Calculator (Bonus Final #1) */
  function renderCacheCalc(el) {
    el.innerHTML = `
      <div class="grid-2">
        <div class="card" style="margin:0">
          <h4 style="margin:0 0 0.7rem" class="accent">Direct Cache Mapping Calculator</h4>
          <div class="flex flex-wrap gap-2 mb-2">
            <label class="ctrl-group">RAM (log2 B): <input id="cc-ram" class="form-input" style="width:65px" type="number" value="20" min="8" max="40" oninput="Diagrams.calcCache()" /></label>
            <label class="ctrl-group">Blocks: <input id="cc-blk" class="form-input" style="width:74px" type="number" value="32" min="2" oninput="Diagrams.calcCache()" /></label>
            <label class="ctrl-group">Block Size (B): <input id="cc-sz" class="form-input" style="width:74px" type="number" value="16" min="2" oninput="Diagrams.calcCache()" /></label>
          </div>
          <label class="ctrl-group mb-2">Hex Address: <input id="cc-hex" class="form-input" style="width:140px" value="32970" oninput="Diagrams.calcCache()" /></label>
          <div id="cc-out" class="callout callout-success" style="margin:0"></div>
        </div>
        <div class="card" style="margin:0">
          <h4 style="margin:0 0 0.7rem" class="warning">AMAT Calculator (Sequential vs Parallel)</h4>
          <div class="flex flex-wrap gap-2 mb-2">
            <label class="ctrl-group">Cache Tc (ns): <input id="am-tc" class="form-input" style="width:70px" type="number" value="20" oninput="Diagrams.calcAMAT()" /></label>
            <label class="ctrl-group">RAM Tm (ns): <input id="am-tm" class="form-input" style="width:74px" type="number" value="100" oninput="Diagrams.calcAMAT()" /></label>
            <label class="ctrl-group">Hit Ratio h: <input id="am-h" class="form-input" style="width:70px" type="number" step="0.05" min="0" max="1" value="0.7" oninput="Diagrams.calcAMAT()" /></label>
          </div>
          <div id="am-out" class="callout" style="margin:0"></div>
        </div>
      </div>`;
    calcCache();
    calcAMAT();
  }

  function calcCache() {
    const out = document.getElementById('cc-out');
    if (!out) return;
    const ramBits = +document.getElementById('cc-ram').value || 20;
    const blocks = Math.max(2, +document.getElementById('cc-blk').value || 32);
    const bsize = Math.max(2, +document.getElementById('cc-sz').value || 16);
    const hexStr = (document.getElementById('cc-hex').value || '0').replace(/[^0-9a-fA-F]/g,'');
    const wBits = Math.round(Math.log2(bsize));
    const bBits = Math.round(Math.log2(blocks));
    const tBits = Math.max(0, ramBits - bBits - wBits);
    const val = parseInt(hexStr || '0', 16);
    const word = val & ((1 << wBits) - 1);
    const block = (val >> wBits) & ((1 << bBits) - 1);
    const tag = (val >> (wBits + bBits));
    out.innerHTML = `<strong>Tag = ${tBits}</strong> | <strong>Block = ${bBits}</strong> | <strong>Word = ${wBits}</strong> bits<br>
      العنوان <code>${hexStr.toUpperCase()}</code> ⇒ Word = <code>${word}</code> , Block = <code>${block}</code> , Tag = <code>${tag}</code>`;
  }

  function calcAMAT() {
    const out = document.getElementById('am-out');
    if (!out) return;
    const tc = +document.getElementById('am-tc').value || 0;
    const tm = +document.getElementById('am-tm').value || 0;
    const h = Math.min(1, Math.max(0, +document.getElementById('am-h').value || 0));
    const seq = h * tc + (1 - h) * (tc + tm);
    const par = h * tc + (1 - h) * tm;
    out.innerHTML = `<strong>طريقة د. نهى (Sequential):</strong> <code>${seq.toFixed(2)} ns</code><br>
      <span class="muted">Parallel formula: <code>${par.toFixed(2)} ns</code></span>`;
  }

  /* Master 25 Instructions Table */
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
    calcCache,
    calcAMAT
  };
})();
