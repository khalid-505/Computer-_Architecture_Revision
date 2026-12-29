/* ============================================================
   Interactive Mind Maps UI — Chapters 1, 2, 3
   Zoom controls + Collapsible branches + Node Quick-Note Modal
   ============================================================ */
window.MindMapsUI = (function () {
  let activeCh = 'ch1';
  let zoom = 1;

  function render(container) {
    const mm = window.MINDMAPS_DATA[activeCh];
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1>🧠 الخرائط الذهنية التفاعلية (Mind Maps)</h1>
          <p>${mm.subtitle}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-sm ${activeCh==='ch1'?'btn-primary':''}" onclick="MindMapsUI.setCh('ch1')">Chapter 1</button>
          <button class="btn btn-sm ${activeCh==='ch2'?'btn-primary':''}" onclick="MindMapsUI.setCh('ch2')">Chapter 2</button>
          <button class="btn btn-sm ${activeCh==='ch3'?'btn-primary':''}" onclick="MindMapsUI.setCh('ch3')">Chapter 3</button>
          <button class="btn btn-sm ${activeCh==='ch4'?'btn-primary':''}" onclick="MindMapsUI.setCh('ch4')">Chapter 4</button>
        </div>
      </div>

      <div class="diagram-controls">
        <button class="btn btn-sm" onclick="MindMapsUI.zoomBy(-0.1)">➖ تصغير</button>
        <span class="badge mono">${Math.round(zoom * 100)}%</span>
        <button class="btn btn-sm" onclick="MindMapsUI.zoomBy(0.1)">➕ تكبير</button>
        <button class="btn btn-sm" onclick="MindMapsUI.expandAll(true)">⊞ فتح الكل</button>
        <button class="btn btn-sm" onclick="MindMapsUI.expandAll(false)">⊟ طي الكل</button>
      </div>

      <div class="mindmap-viewport">
        <div class="mm-canvas" id="mm-canvas" style="transform:scale(${zoom})">
          <div class="mm-root-wrap">
            <div class="mm-root">${mm.root}</div>
            <div class="mm-branches">
              ${mm.branches.map((br, bi) => `
                <div class="mm-branch" id="mm-br-${bi}" style="--branch-color:${br.color}">
                  <div class="mm-branch-head" onclick="document.getElementById('mm-br-${bi}').classList.toggle('collapsed')">
                    <span>${br.title}</span>
                    <span class="badge badge-warning" style="font-size:0.68rem">${br.hot}</span>
                  </div>
                  <div class="mm-children">
                    ${br.items.map((it, ii) => `
                      <div class="mm-leaf" onclick="MindMapsUI.openNote('${activeCh}', ${bi}, ${ii})">
                        <div>
                          <div style="font-weight:700">${it.label}</div>
                          <div class="mono muted" style="font-size:0.73rem">${it.code}</div>
                        </div>
                        <span class="accent" style="font-size:0.9rem">←</span>
                      </div>`).join('')}
                  </div>
                </div>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
  }

  return {
    render,
    setCh: (c) => { activeCh = c; zoom = 1; render(document.getElementById('main-content')); },
    zoomBy: (d) => { zoom = Math.min(1.5, Math.max(0.65, zoom + d)); render(document.getElementById('main-content')); },
    expandAll: (open) => {
      document.querySelectorAll('.mm-branch').forEach(el => el.classList.toggle('collapsed', !open));
    },
    openNote: (ch, bi, ii) => {
      const it = window.MINDMAPS_DATA[ch].branches[bi].items[ii];
      window.App.openNoteModal(`${it.label}`, `<div class="badge badge-purple mono mb-2">${it.code}</div><div style="font-size:0.98rem;line-height:1.85">${it.note}</div>`);
    }
  };
})();
