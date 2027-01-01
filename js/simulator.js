/* ============================================================
   Basic Computer (Morris Mano) Assembly Simulator & Multi-Lab
   Two-Pass Assembler + Step-by-Step CPU + Trace Gen + Shift Lab
   ============================================================ */
window.Simulator = (function () {
  const MRI = { AND: 0, ADD: 1, LDA: 2, STA: 3, BUN: 4, BSA: 5, ISZ: 6 };
  const NON_MRI = {
    CLA: 0x7800, CLE: 0x7400, CMA: 0x7200, CME: 0x7100,
    CIR: 0x7080, CIL: 0x7040, INC: 0x7020, SPA: 0x7010,
    SNA: 0x7008, SZA: 0x7004, SZE: 0x7002, HLT: 0x7001,
    INP: 0xF800, OUT: 0xF400, SKI: 0xF200, SKO: 0xF100,
    ION: 0xF080, IOF: 0xF040
  };

  const PRESETS = {
    final4: {
      name: 'Final #4 (Dec 2026 Medical): R = A + 2B − C',
      code: `ORG 200
LDA C
CMA
INC
ADD B
ADD B
ADD A
STA R
HLT
A, DEC 25
B, DEC 18
C, DEC 30
R, DEC 0
END`
    },
    sub83: {
      name: 'Ch3 Slide 98: Subtract (83 − (−23)) = 106',
      code: `ORG 100
LDA SUB
CMA
INC
ADD MIN
STA DIF
HLT
MIN, DEC 83
SUB, DEC -23
DIF, HEX 0
END`
    },
    final3: {
      name: 'Final #3 (2025): A = A − B + 2C',
      code: `ORG 100
LDA B
CMA
INC
ADD A
ADD C
ADD C
STA A
HLT
A, DEC 2
B, DEC 3
C, DEC 9
END`
    },
    final1: {
      name: 'Final #1 (2026): DIF=DIF−C; SUM=SUM+DIF',
      code: `ORG 500
LDA C
CMA
INC
ADD DIF
STA DIF
LDA SUM
ADD DIF
STA SUM
HLT
SUM, DEC 10
C, DEC 3
DIF, DEC 8
END`
    },
    final2: {
      name: 'Final #2 (2025): z = x − y; z++;',
      code: `ORG 100
LDA Y
CMA
INC
ADD X
STA Z
INC
STA Z
HLT
X, DEC 15
Y, DEC 6
Z, DEC 0
END`
    },
    q24: {
      name: 'Final #1 Q24–27: CLA, ADD, BUN, AND',
      code: `ORG 010
CLA
ADD D1
BUN L1
HLT
L1, AND D2
BUN E1
E1, HLT
D1, HEX C1A5
D2, HEX 93C6
END`
    },
    multiply: {
      name: 'Ch3 Slide 109: Multiply (5 × 4 = 20) Loop',
      code: `ORG 100
LDA Y
SZA
BUN NZ
STA Z
HLT
NZ, CMA
INC
STA CTR
CLA
LOP, ADD X
ISZ CTR
BUN LOP
STA Z
HLT
Y, DEC 4
X, DEC 5
Z, DEC 0
CTR, HEX 0
END`
    },
    deMorganOR: {
      name: "Ch3 Slide 101: Logical OR via De Morgan's Law",
      code: `ORG 100
LDA A
CMA
STA TMP
LDA B
CMA
AND TMP
CMA
STA RES
HLT
A, HEX 0F0F
B, HEX 00FF
TMP, HEX 0
RES, HEX 0
END`
    },
    sh4: {
      name: 'Ch3 Slide 112: Subroutine SH4 (Shift Left 4×)',
      code: `ORG 100
LDA X
BSA SH4
STA X
HLT
X, HEX 1234
SH4, HEX 0
CIL
CIL
CIL
CIL
AND MSK
BUN SH4 I
MSK, HEX FFF0
END`
    }
  };

  let cpu = null;
  let symTable = {};
  let assembledRows = [];
  let runTimer = null;
  let activeTab = 'asm';
  let currentPreset = 'final3';
  let shiftReg = 0b11011011;
  let shiftHist = [];
  let prevRegs = {};

  function hex(n, w = 4) { return ((n & ((1 << (w * 4)) - 1)) >>> 0).toString(16).toUpperCase().padStart(w, '0'); }
  function signed16(n) { n &= 0xFFFF; return n >= 0x8000 ? n - 0x10000 : n; }
  function bin(n, w = 16) { return (n >>> 0).toString(2).padStart(w, '0').slice(-w); }

  function assemble(src) {
    const lines = src.split(/\r?\n/);
    symTable = {};
    const parsed = [];
    let lc = 0;

    // Pass 1: Build Address Symbol Table
    for (let rawLine of lines) {
      let line = rawLine.split('/')[0].trim();
      if (!line) continue;
      let label = null;
      if (line.includes(',')) {
        const idx = line.indexOf(',');
        label = line.slice(0, idx).trim().toUpperCase();
        line = line.slice(idx + 1).trim();
      }
      const tokens = line.split(/\s+/).filter(Boolean);
      if (!tokens.length) continue;
      const op = tokens[0].toUpperCase();
      if (op === 'ORG') {
        lc = parseInt(tokens[1] || '0', 16) & 0xFFF;
        parsed.push({ type: 'ORG', lc, raw: rawLine });
        continue;
      }
      if (op === 'END') {
        parsed.push({ type: 'END', lc, raw: rawLine });
        break;
      }
      if (label) symTable[label] = lc;
      parsed.push({ type: 'ITEM', lc, label, op, args: tokens.slice(1), raw: rawLine });
      lc = (lc + 1) & 0xFFF;
    }

    // Pass 2: Translate to 16-bit machine code
    const mem = {};
    assembledRows = [];
    let startPC = null;
    for (const item of parsed) {
      if (item.type === 'ORG') continue;
      if (item.type === 'END') break;
      if (startPC === null) startPC = item.lc;
      let word = 0;
      let desc = '';
      if (item.op === 'DEC') {
        const v = parseInt(item.args[0] || '0', 10);
        word = v & 0xFFFF;
        desc = `DEC ${v}`;
      } else if (item.op === 'HEX') {
        word = parseInt(item.args[0] || '0', 16) & 0xFFFF;
        desc = `HEX ${hex(word, 4)}`;
      } else if (MRI[item.op] !== undefined) {
        const sym = (item.args[0] || '0').toUpperCase();
        const indirect = item.args[1] && item.args[1].toUpperCase() === 'I' ? 1 : 0;
        let addr = 0;
        if (symTable[sym] !== undefined) addr = symTable[sym];
        else if (/^[0-9A-F]+$/.test(sym)) addr = parseInt(sym, 16) & 0xFFF;
        else throw new Error(`الرمز "${sym}" غير معرّف (Undefined symbol)!`);
        word = (indirect << 15) | (MRI[item.op] << 12) | (addr & 0xFFF);
        desc = `${item.op} ${sym}${indirect ? ' I' : ''}`;
      } else if (NON_MRI[item.op] !== undefined) {
        word = NON_MRI[item.op];
        desc = item.op;
      } else {
        throw new Error(`تعليمة غير معروفة: "${item.op}" في العنوان ${hex(item.lc, 3)}`);
      }
      mem[item.lc] = word;
      assembledRows.push({
        lc: item.lc, label: item.label || '', op: item.op, desc, word
      });
    }

    cpu = {
      PC: startPC ?? 0x100, AR: 0, IR: 0, DR: 0, AC: 0, E: 0, I: 0, S: 1, SC: 0,
      mem, modAddrs: new Set(),
      log: [`✅ Assembled OK! ${assembledRows.length} words loaded. Start PC = ${hex(startPC ?? 0, 3)}.`],
      steps: 0
    };
    prevRegs = snapshotRegs();
  }

  function snapshotRegs() {
    return { PC: cpu.PC, AR: cpu.AR, IR: cpu.IR, DR: cpu.DR, AC: cpu.AC, E: cpu.E, I: cpu.I, S: cpu.S };
  }

  function stepInstruction() {
    if (!cpu || !cpu.S) return false;
    if (cpu.steps > 250) { cpu.log.push('⚠️ Stopped after 250 instructions (loop guard).'); cpu.S = 0; return false; }
    prevRegs = snapshotRegs();
    const t0pc = cpu.PC;
    cpu.AR = cpu.PC;
    const instr = cpu.mem[cpu.AR] ?? 0;
    cpu.IR = instr;
    cpu.PC = (cpu.PC + 1) & 0xFFF;
    const I = (instr >> 15) & 1;
    const op = (instr >> 12) & 7;
    const addr = instr & 0xFFF;
    cpu.I = I;
    cpu.AR = addr;
    const logParts = [`[${hex(t0pc,3)}] IR=${hex(instr,4)}`];

    if (op !== 7) {
      // MRI
      if (I) {
        cpu.AR = cpu.mem[cpu.AR] ?? 0;
        cpu.AR &= 0xFFF;
        logParts.push(`IND→AR=${hex(cpu.AR,3)}`);
      }
      if (op === 0) { cpu.DR = cpu.mem[cpu.AR] ?? 0; cpu.AC &= cpu.DR; logParts.push(`AND: DR=${hex(cpu.DR)}, AC=${hex(cpu.AC)}`); }
      else if (op === 1) {
        cpu.DR = cpu.mem[cpu.AR] ?? 0;
        const s = cpu.AC + cpu.DR;
        cpu.E = (s >> 16) & 1;
        cpu.AC = s & 0xFFFF;
        logParts.push(`ADD: DR=${hex(cpu.DR)}, AC=${hex(cpu.AC)}, E=${cpu.E}`);
      } else if (op === 2) { cpu.DR = cpu.mem[cpu.AR] ?? 0; cpu.AC = cpu.DR; logParts.push(`LDA: AC=${hex(cpu.AC)}`); }
      else if (op === 3) { cpu.mem[cpu.AR] = cpu.AC; cpu.modAddrs.add(cpu.AR); logParts.push(`STA: M[${hex(cpu.AR,3)}]←${hex(cpu.AC)}`); }
      else if (op === 4) { cpu.PC = cpu.AR; logParts.push(`BUN: PC←${hex(cpu.PC,3)}`); }
      else if (op === 5) {
        cpu.mem[cpu.AR] = cpu.PC; cpu.modAddrs.add(cpu.AR);
        cpu.PC = (cpu.AR + 1) & 0xFFF;
        logParts.push(`BSA: M[${hex(cpu.AR,3)}]←ret, PC←${hex(cpu.PC,3)}`);
      } else if (op === 6) {
        cpu.DR = ((cpu.mem[cpu.AR] ?? 0) + 1) & 0xFFFF;
        cpu.mem[cpu.AR] = cpu.DR; cpu.modAddrs.add(cpu.AR);
        if (cpu.DR === 0) { cpu.PC = (cpu.PC + 1) & 0xFFF; logParts.push(`ISZ: 0! SKIP→PC=${hex(cpu.PC,3)}`); }
        else logParts.push(`ISZ: M[${hex(cpu.AR,3)}]=${hex(cpu.DR)}`);
      }
    } else if (I === 0) {
      // RRI
      if (instr === 0x7800) { cpu.AC = 0; logParts.push('CLA: AC←0'); }
      else if (instr === 0x7400) { cpu.E = 0; logParts.push('CLE: E←0'); }
      else if (instr === 0x7200) { cpu.AC = (~cpu.AC) & 0xFFFF; logParts.push(`CMA: AC←${hex(cpu.AC)}`); }
      else if (instr === 0x7100) { cpu.E ^= 1; logParts.push(`CME: E←${cpu.E}`); }
      else if (instr === 0x7080) {
        const oldE = cpu.E; cpu.E = cpu.AC & 1; cpu.AC = ((oldE << 15) | (cpu.AC >> 1)) & 0xFFFF;
        logParts.push(`CIR: AC=${hex(cpu.AC)}, E=${cpu.E}`);
      } else if (instr === 0x7040) {
        const oldE = cpu.E; cpu.E = (cpu.AC >> 15) & 1; cpu.AC = ((cpu.AC << 1) | oldE) & 0xFFFF;
        logParts.push(`CIL: AC=${hex(cpu.AC)}, E=${cpu.E}`);
      } else if (instr === 0x7020) {
        const s = cpu.AC + 1; cpu.E = (s >> 16) & 1; cpu.AC = s & 0xFFFF;
        logParts.push(`INC: AC←${hex(cpu.AC)}`);
      } else if (instr === 0x7010) { if ((cpu.AC & 0x8000) === 0) cpu.PC = (cpu.PC + 1) & 0xFFF; logParts.push(`SPA`); }
      else if (instr === 0x7008) { if ((cpu.AC & 0x8000) !== 0) cpu.PC = (cpu.PC + 1) & 0xFFF; logParts.push(`SNA`); }
      else if (instr === 0x7004) { if (cpu.AC === 0) cpu.PC = (cpu.PC + 1) & 0xFFF; logParts.push(`SZA`); }
      else if (instr === 0x7002) { if (cpu.E === 0) cpu.PC = (cpu.PC + 1) & 0xFFF; logParts.push(`SZE`); }
      else if (instr === 0x7001) { cpu.S = 0; logParts.push('HLT: CPU Halted! 🏁'); }
    } else {
      logParts.push('I/O instruction executed.');
    }
    cpu.steps++;
    cpu.log.push(logParts.join(' | '));
    return cpu.S === 1;
  }

  function render(container, presetKey) {
    if (presetKey && PRESETS[presetKey]) {
      currentPreset = presetKey;
      activeTab = 'asm';
    }
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>🧪 معمل المحاكاة الشامل &amp; Assembly Lab</h1>
          <p>اكتب كود Morris Mano، شوف Pass 1 &amp; Pass 2، نفذ خطوة بخطوة، وجرب حاسبات الدوائر والـ Shift!</p>
        </div>
      </div>
      <div class="tabs">
        <button class="tab-btn ${activeTab==='asm'?'active':''}" onclick="Simulator.setTab('asm')">⚙️ Assembly Simulator</button>
        <button class="tab-btn ${activeTab==='trace'?'active':''}" onclick="Simulator.setTab('trace')">📋 مولّد جدول T0–T5</button>
        <button class="tab-btn ${activeTab==='shift'?'active':''}" onclick="Simulator.setTab('shift')">⇄ معمل Shift &amp; Overflow</button>
        <button class="tab-btn ${activeTab==='calc'?'active':''}" onclick="Simulator.setTab('calc')">🧮 حاسبة Bus &amp; Memory</button>
      </div>
      <div id="sim-tab-body"></div>`;
    renderTabBody();
  }

  function renderTabBody() {
    const body = document.getElementById('sim-tab-body');
    if (!body) return;
    if (activeTab === 'asm') renderASMTab(body);
    else if (activeTab === 'trace') renderTraceTab(body);
    else if (activeTab === 'shift') renderShiftTab(body);
    else renderCalcTab(body);
  }

  function renderASMTab(body) {
    if (!cpu) {
      try { assemble(PRESETS[currentPreset].code); } catch (e) { console.error(e); }
    }
    body.innerHTML = `
      <div class="sim-layout">
        <div class="card" style="margin:0">
          <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
            <strong>محرر Assembly (Basic Computer)</strong>
            <select class="form-select" id="sim-preset-sel" onchange="Simulator.loadPreset(this.value)">
              ${Object.entries(PRESETS).map(([k,v]) => `<option value="${k}" ${k===currentPreset?'selected':''}>${v.name}</option>`).join('')}
            </select>
          </div>
          <textarea id="asm-code-input" class="asm-editor" spellcheck="false">${PRESETS[currentPreset].code}</textarea>
          <div class="flex flex-wrap gap-2 mt-2">
            <button class="btn btn-primary btn-sm" onclick="Simulator.doAssemble()">🔧 Assemble (Pass 1 &amp; 2)</button>
            <button class="btn btn-success btn-sm" onclick="Simulator.doStep()">⏭ Step (أمر واحد)</button>
            <button class="btn btn-warning btn-sm" onclick="Simulator.doRun()">▶ Run الكل</button>
            <button class="btn btn-sm" onclick="Simulator.doAssemble()">↺ Reset</button>
          </div>
          <div id="asm-error" class="callout callout-danger hidden mt-2"></div>

          <div class="grid-2 mt-3" style="gap:0.75rem">
            <div>
              <strong style="font-size:0.86rem" class="accent">Pass 1: Address Symbol Table</strong>
              <div class="table-wrap" style="max-height:180px;overflow-y:auto">
                <table class="ltr-table" style="font-size:0.8rem">
                  <thead><tr><th>Symbol</th><th>Hex Addr</th></tr></thead>
                  <tbody id="sym-table-body"></tbody>
                </table>
              </div>
            </div>
            <div>
              <strong style="font-size:0.86rem" class="success">RTL Execution Log</strong>
              <div id="rtl-log-box" class="rtl-log mt-1" style="max-height:180px"></div>
            </div>
          </div>
        </div>

        <div class="flex" style="flex-direction:column;gap:1rem">
          <div class="card" style="margin:0">
            <div class="flex justify-between items-center mb-2">
              <strong>المسجلات (Live CPU Registers)</strong>
              <span class="badge ${cpu && cpu.S ? 'badge-success' : 'badge-warning'}" id="cpu-status-badge">${cpu && cpu.S ? 'RUNNING' : 'HALTED'}</span>
            </div>
            <div id="sim-reg-grid" class="reg-grid"></div>
          </div>

          <div class="card" style="margin:0">
            <strong style="font-size:0.9rem">Pass 2: Memory &amp; Machine Code Inspector</strong>
            <div class="table-wrap mem-table-scroll mt-1">
              <table class="ltr-table" style="font-size:0.8rem">
                <thead><tr><th>Loc</th><th>Label</th><th>Instruction</th><th>Hex</th><th>Binary (I | Op | Addr)</th></tr></thead>
                <tbody id="sim-mem-body"></tbody>
              </table>
            </div>
            <div class="muted" style="font-size:0.75rem">الأزرق = <code>PC</code> (الأمر التالي) • الأصفر = <code>AR</code> • الأخضر = مكان تم تعديله (<code>STA/BSA/ISZ</code>)</div>
          </div>
        </div>
      </div>`;
    updateASMUI();
  }

  function updateASMUI() {
    const symBody = document.getElementById('sym-table-body');
    const regGrid = document.getElementById('sim-reg-grid');
    const memBody = document.getElementById('sim-mem-body');
    const logBox = document.getElementById('rtl-log-box');
    const statusBadge = document.getElementById('cpu-status-badge');
    if (!symBody || !cpu) return;

    const syms = Object.entries(symTable);
    symBody.innerHTML = syms.length ? syms.map(([k,v]) => `<tr><td class="mono">${k}</td><td class="mono accent">${hex(v,3)}</td></tr>`).join('') : '<tr><td colspan="2" class="muted">لا توجد Labels</td></tr>';

    const regs = [
      { n: 'PC', b: '12b', v: hex(cpu.PC, 3), d: `dec ${cpu.PC}`, ch: cpu.PC !== prevRegs.PC },
      { n: 'AR', b: '12b', v: hex(cpu.AR, 3), d: `dec ${cpu.AR}`, ch: cpu.AR !== prevRegs.AR },
      { n: 'IR', b: '16b', v: hex(cpu.IR, 4), d: `I=${cpu.I}`, ch: cpu.IR !== prevRegs.IR },
      { n: 'DR', b: '16b', v: hex(cpu.DR, 4), d: `dec ${signed16(cpu.DR)}`, ch: cpu.DR !== prevRegs.DR },
      { n: 'AC', b: '16b', v: hex(cpu.AC, 4), d: `dec ${signed16(cpu.AC)}`, ch: cpu.AC !== prevRegs.AC },
      { n: 'E',  b: '1b',  v: String(cpu.E), d: 'Carry', ch: cpu.E !== prevRegs.E },
      { n: 'I',  b: '1b',  v: String(cpu.I), d: cpu.I ? 'Indirect' : 'Direct', ch: cpu.I !== prevRegs.I },
      { n: 'S',  b: '1b',  v: String(cpu.S), d: cpu.S ? 'Active' : 'Halt', ch: cpu.S !== prevRegs.S }
    ];
    regGrid.innerHTML = regs.map(r => `
      <div class="reg-box ${r.ch ? 'changed' : ''}">
        <div class="reg-name"><span>${r.n}</span><span>${r.b}</span></div>
        <div class="reg-hex">${r.v}</div>
        <div class="reg-dec">${r.d}</div>
      </div>`).join('');

    memBody.innerHTML = assembledRows.map(row => {
      const val = cpu.mem[row.lc] ?? row.word;
      const b = bin(val, 16);
      const cls = row.lc === cpu.PC ? 'mem-row-pc' : (cpu.modAddrs.has(row.lc) ? 'mem-row-mod' : (row.lc === cpu.AR ? 'mem-row-ar' : ''));
      return `<tr class="${cls}">
        <td class="mono">${hex(row.lc,3)}</td>
        <td class="mono warning">${row.label}</td>
        <td class="mono">${row.desc}</td>
        <td class="mono accent"><strong>${hex(val,4)}</strong></td>
        <td class="mono" style="font-size:0.74rem">${b[0]} ${b.slice(1,4)} ${b.slice(4)}</td>
      </tr>`;
    }).join('');

    logBox.innerHTML = cpu.log.map(l => `<div class="rtl-log-entry">${l}</div>`).join('');
    logBox.scrollTop = logBox.scrollHeight;
    if (statusBadge) {
      statusBadge.textContent = cpu.S ? 'READY / RUNNING' : 'HALTED';
      statusBadge.className = `badge ${cpu.S ? 'badge-success' : 'badge-warning'}`;
    }
  }

  /* TAB 2: T0-T5 Trace Table Generator */
  function renderTraceTab(body) {
    body.innerHTML = `
      <div class="card">
        <h3 class="card-title">📋 مولّد جدول تتبع المسجلات T0–T5 (نفس سؤال الفاينل بـ 10 درجات!)</h3>
        <div class="diagram-controls">
          <label class="ctrl-group">AC: <input id="tr-ac" class="form-input" style="width:80px" value="C316"/></label>
          <label class="ctrl-group">PC: <input id="tr-pc" class="form-input" style="width:74px" value="94F"/></label>
          <label class="ctrl-group">M[PC] (Instr): <input id="tr-ir" class="form-input" style="width:82px" value="97FF"/></label>
          <label class="ctrl-group">M[addr]: <input id="tr-m1" class="form-input" style="width:82px" value="029D"/></label>
          <label class="ctrl-group">M[EA] (لو Indirect): <input id="tr-m2" class="form-input" style="width:82px" value="20B6"/></label>
          <button class="btn btn-primary btn-sm" onclick="Simulator.genTrace()">✨ توليد الجدول</button>
        </div>
        <div class="flex flex-wrap gap-2 mb-2">
          <button class="btn btn-sm" onclick="Simulator.presetTrace('final1')">مثال Final #1 (Indirect ADD 97FF)</button>
          <button class="btn btn-sm" onclick="Simulator.presetTrace('final3')">مثال Final #3 (Direct ADD 17F4)</button>
          <button class="btn btn-sm" onclick="Simulator.presetTrace('midb')">مثال Midterm B (Direct ADD 134A)</button>
        </div>
        <div id="trace-table-out"></div>
      </div>`;
    genTrace();
  }

  function genTrace() {
    const out = document.getElementById('trace-table-out');
    if (!out) return;
    let ac = parseInt(document.getElementById('tr-ac').value || '0', 16) & 0xFFFF;
    const pc0 = parseInt(document.getElementById('tr-pc').value || '0', 16) & 0xFFF;
    const ir = parseInt(document.getElementById('tr-ir').value || '0', 16) & 0xFFFF;
    const m1 = parseInt(document.getElementById('tr-m1').value || '0', 16) & 0xFFFF;
    const m2 = parseInt(document.getElementById('tr-m2').value || '0', 16) & 0xFFFF;
    const I = (ir >> 15) & 1;
    const op = (ir >> 12) & 7;
    const addr = ir & 0xFFF;
    const pc1 = (pc0 + 1) & 0xFFF;
    const ea = I ? (m1 & 0xFFF) : addr;
    const dr = I ? m2 : m1;
    const opName = ['AND','ADD','LDA','STA','BUN','BSA','ISZ','RRI/IO'][op];
    let acEnd = ac;
    if (op === 0) acEnd = ac & dr;
    else if (op === 1) acEnd = (ac + dr) & 0xFFFF;
    else if (op === 2) acEnd = dr;

    out.innerHTML = `
      <div class="callout callout-success">التعليمة: <code>${hex(ir,4)}</code> ⇒ <strong>${I ? 'Indirect' : 'Direct'} ${opName}</strong> | العنوان الفعلي <code>EA = ${hex(ea,3)}</code> | Operand <code>DR = ${hex(dr,4)}</code></div>
      <div class="table-wrap"><table class="ltr-table">
        <thead><tr><th>Phase</th><th>Time</th><th>RTL Action</th><th>PC</th><th>AR</th><th>DR</th><th>AC</th><th>IR</th></tr></thead>
        <tbody>
          <tr><td>Fetch</td><td>T0</td><td class="mono">AR ← PC</td><td class="mono">${hex(pc0,3)}</td><td class="mono success">${hex(pc0,3)}</td><td>—</td><td class="mono">${hex(ac,4)}</td><td>—</td></tr>
          <tr><td>Fetch</td><td>T1</td><td class="mono">IR ← M[AR], PC ← PC+1</td><td class="mono success">${hex(pc1,3)}</td><td class="mono">${hex(pc0,3)}</td><td>—</td><td class="mono">${hex(ac,4)}</td><td class="mono success">${hex(ir,4)}</td></tr>
          <tr><td>Decode</td><td>T2</td><td class="mono">AR ← IR(0-11), I ← ${I}</td><td class="mono">${hex(pc1,3)}</td><td class="mono success">${hex(addr,3)}</td><td>—</td><td class="mono">${hex(ac,4)}</td><td class="mono">${hex(ir,4)}</td></tr>
          <tr><td>${I?'Indirect':'Direct'}</td><td>T3</td><td class="mono">${I?'AR ← M[AR]':'Nothing'}</td><td class="mono">${hex(pc1,3)}</td><td class="mono ${I?'warning':''}">${hex(ea,3)}</td><td>—</td><td class="mono">${hex(ac,4)}</td><td class="mono">${hex(ir,4)}</td></tr>
          <tr><td>Execute</td><td>T4</td><td class="mono">${op===3?'M[AR]←AC':'DR ← M[AR]'}</td><td class="mono">${hex(pc1,3)}</td><td class="mono">${hex(ea,3)}</td><td class="mono success">${op===3?'—':hex(dr,4)}</td><td class="mono">${hex(ac,4)}</td><td class="mono">${hex(ir,4)}</td></tr>
          ${op<=2 ? `<tr><td>Execute</td><td>T5</td><td class="mono">${opName} with AC, SC←0</td><td class="mono">${hex(pc1,3)}</td><td class="mono">${hex(ea,3)}</td><td class="mono">${hex(dr,4)}</td><td class="mono success"><strong>${hex(acEnd,4)}</strong></td><td class="mono">${hex(ir,4)}</td></tr>` : ''}
        </tbody>
      </table></div>`;
  }

  /* TAB 3: Shift & Overflow Lab */
  function renderShiftTab(body) {
    const b = bin(shiftReg, 8);
    const msbDiff = b[0] !== b[1];
    body.innerHTML = `
      <div class="card">
        <h3 class="card-title">⇄ معمل عمليات الإزاحة (8-bit Register) + كاشف الـ Overflow التلقائي</h3>
        <div class="diagram-controls">
          <label class="ctrl-group">القيمة (8-bit Binary):
            <input id="sh-in" class="form-input" style="width:130px" maxlength="8" value="${b}" oninput="Simulator.setShiftVal(this.value)" />
          </label>
          <button class="btn btn-sm" onclick="Simulator.setShiftVal('11011011')">11011011</button>
          <button class="btn btn-sm" onclick="Simulator.setShiftVal('10011100')">10011100 (Overflow!)</button>
          <button class="btn btn-sm" onclick="Simulator.setShiftVal('11011100')">11011100 (No Overflow)</button>
        </div>
        <div class="bit-row mt-3 mb-2">
          ${b.split('').map((bit, i) => `<div class="bit-cell ${i===0?'is-sign':(bit==='1'?'is-one':'')}"><small>b${7-i}</small>${bit}</div>`).join('')}
        </div>
        <div class="text-center mb-3">
          <span class="badge ${msbDiff ? 'badge-danger' : 'badge-success'}">
            XOR(b7, b6) = ${b[0]} ⊕ ${b[1]} = ${msbDiff ? '1 → لو عملت ashl هيحصل OVERFLOW!' : '0 → لا يوجد Overflow عند ashl'}
          </span>
        </div>
        <div class="flex flex-wrap justify-center gap-2">
          <button class="btn btn-primary btn-sm" onclick="Simulator.doShift('shl')">⬅ shl (Logical Left)</button>
          <button class="btn btn-primary btn-sm" onclick="Simulator.doShift('shr')">➡ shr (Logical Right)</button>
          <button class="btn btn-success btn-sm" onclick="Simulator.doShift('cil')">↺ cil (Circular Left)</button>
          <button class="btn btn-success btn-sm" onclick="Simulator.doShift('cir')">↻ cir (Circular Right)</button>
          <button class="btn btn-warning btn-sm" onclick="Simulator.doShift('ashl')">⬅ ashl (Arith Left)</button>
          <button class="btn btn-warning btn-sm" onclick="Simulator.doShift('ashr')">➡ ashr (Arith Right)</button>
        </div>
        <div id="shift-hist" class="rtl-log mt-3">
          ${shiftHist.length ? shiftHist.map(h => `<div class="rtl-log-entry">${h}</div>`).join('') : '<div class="muted">اضغط أي عملية إزاحة لمشاهدة السجل خطوة بخطوة...</div>'}
        </div>
      </div>`;
  }

  /* TAB 4: Bus & Memory Exam Calculator */
  function renderCalcTab(body) {
    body.innerHTML = `
      <div class="grid-2">
        <div class="card" style="margin:0">
          <h3 class="card-title accent">🚌 Common Bus MUX Solver</h3>
          <div class="flex flex-wrap gap-2 mb-2">
            <label class="ctrl-group">عدد المسجلات (K): <input id="bc-k" class="form-input" style="width:80px" type="number" value="16" min="2" oninput="Simulator.calcBus()" /></label>
            <label class="ctrl-group">حجم المسجل (N bits): <input id="bc-n" class="form-input" style="width:80px" type="number" value="64" min="1" oninput="Simulator.calcBus()" /></label>
          </div>
          <div id="bc-calc-out" class="callout callout-success" style="margin:0"></div>
        </div>
        <div class="card" style="margin:0">
          <h3 class="card-title warning">🧠 Memory → Registers Size Solver</h3>
          <div class="flex flex-wrap gap-2 mb-2">
            <label class="ctrl-group">Words (K): <input id="mc-k" class="form-input" style="width:80px" type="number" value="64" min="1" oninput="Simulator.calcMem()" /></label>
            <label class="ctrl-group">Word (W bits): <input id="mc-w" class="form-input" style="width:74px" type="number" value="24" min="8" oninput="Simulator.calcMem()" /></label>
            <label class="ctrl-group">Regs (0=none): <input id="mc-r" class="form-input" style="width:70px" type="number" value="8" min="0" oninput="Simulator.calcMem()" /></label>
          </div>
          <div id="mc-calc-out" class="callout" style="margin:0"></div>
        </div>
      </div>`;
    calcBus(); calcMem();
  }

  function calcBus() {
    const out = document.getElementById('bc-calc-out'); if (!out) return;
    const k = Math.max(2, +document.getElementById('bc-k').value || 16);
    const n = Math.max(1, +document.getElementById('bc-n').value || 64);
    const sel = Math.ceil(Math.log2(k));
    out.innerHTML = `• <strong>عدد الـ Multiplexers:</strong> <code>${n}</code><br>
      • <strong>حجم كل MUX:</strong> <code>${k} × 1</code><br>
      • <strong>خطوط الاختيار:</strong> <code>${sel}</code> lines<br>
      • <strong>عرض الـ Data Bus:</strong> <code>${n} bits</code>`;
  }

  function calcMem() {
    const out = document.getElementById('mc-calc-out'); if (!out) return;
    const kw = Math.max(1, +document.getElementById('mc-k').value || 64);
    const w = Math.max(8, +document.getElementById('mc-w').value || 24);
    const regs = Math.max(0, +document.getElementById('mc-r').value || 0);
    const addr = Math.round(Math.log2(kw * 1024));
    const regBits = regs > 0 ? Math.ceil(Math.log2(regs)) : 0;
    const opBits = Math.max(0, w - 1 - regBits - addr);
    out.innerHTML = `• <strong>PC = AR = Address Bus:</strong> <code>${addr} bits</code><br>
      • <strong>AC = DR = TR = IR = Data Bus:</strong> <code>${w} bits</code><br>
      • <strong>INPR = OUTR:</strong> <code>8 bits</code> (ثابت دائماً!)<br>
      • <strong>Opcode:</strong> <code>${opBits} bits</code> ⇒ Max instructions (<code>2^${opBits}</code>) = <code>${Math.pow(2, opBits)}</code>`;
  }

  return {
    PRESETS,
    render,
    setTab: (t) => { activeTab = t; renderTabBody(); },
    loadPreset: (k) => {
      currentPreset = k;
      const ta = document.getElementById('asm-code-input');
      if (ta) ta.value = PRESETS[k].code;
      Simulator.doAssemble();
    },
    doAssemble: () => {
      if (runTimer) { clearInterval(runTimer); runTimer = null; }
      const err = document.getElementById('asm-error');
      try {
        assemble(document.getElementById('asm-code-input').value);
        if (err) err.classList.add('hidden');
        updateASMUI();
      } catch (e) {
        if (err) { err.textContent = '❌ ' + e.message; err.classList.remove('hidden'); }
      }
    },
    doStep: () => { stepInstruction(); updateASMUI(); },
    doRun: () => {
      if (runTimer) clearInterval(runTimer);
      runTimer = setInterval(() => {
        const cont = stepInstruction();
        updateASMUI();
        if (!cont) { clearInterval(runTimer); runTimer = null; }
      }, 90);
    },
    genTrace,
    presetTrace: (k) => {
      const p = {
        final1: ['C316','94F','97FF','029D','20B6'],
        final3: ['A332','53C','17F4','07A9','0000'],
        midb:   ['5214','2D4','134A','025B','0000']
      }[k];
      ['tr-ac','tr-pc','tr-ir','tr-m1','tr-m2'].forEach((id,i) => document.getElementById(id).value = p[i]);
      genTrace();
    },
    setShiftVal: (v) => {
      const clean = v.replace(/[^01]/g,'').padStart(8,'0').slice(-8);
      shiftReg = parseInt(clean, 2);
      shiftHist = [`Initial: ${clean}`];
      renderTabBody();
    },
    doShift: (op) => {
      const before = bin(shiftReg, 8);
      const b7 = (shiftReg >> 7) & 1, b6 = (shiftReg >> 6) & 1, b0 = shiftReg & 1;
      let note = '';
      if (op === 'shl') shiftReg = (shiftReg << 1) & 0xFF;
      else if (op === 'shr') shiftReg = (shiftReg >> 1) & 0xFF;
      else if (op === 'cil') shiftReg = ((shiftReg << 1) | b7) & 0xFF;
      else if (op === 'cir') shiftReg = ((b0 << 7) | (shiftReg >> 1)) & 0xFF;
      else if (op === 'ashl') { shiftReg = (shiftReg << 1) & 0xFF; note = (b7 !== b6) ? ' ⚠️ OVERFLOW!' : ' ✅ No Overflow'; }
      else if (op === 'ashr') shiftReg = ((b7 << 7) | (shiftReg >> 1)) & 0xFF;
      shiftHist.push(`${op.toUpperCase()}: ${before} → ${bin(shiftReg, 8)}${note}`);
      renderTabBody();
    },
    calcBus,
    calcMem
  };
})();
