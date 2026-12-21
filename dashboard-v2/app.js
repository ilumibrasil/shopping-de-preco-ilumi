'use strict';
// Painel de consulta v2 — Índice de preços ILUMI.
// Regras de cálculo (as mesmas que aparecem em "Como calculamos"):
//  1. Por padrão só entram concorrentes do mapa oficial (campo no_mapa).
//  2. Razão = preço ILUMI / preço do concorrente. Dentro de cada loja, cada linha x item vale 1
//     (média geométrica dos concorrentes); a loja é a média geométrica dos itens; o índice é a
//     média geométrica das lojas x 100. 100 = paridade.
//  3. Diferenças acima de ±60% ficam fora até alguém conferir (podem ser ligadas no filtro).
//  4. Menos de 3 lojas = amostra pequena.

const LINHAS = ['i9', 'Lev', 'Slim', 'Stylus', 'Vivaz', 'Safira'];
const COR_LINHA = {i9: 'var(--i9)', Lev: 'var(--lev)', Slim: 'var(--slim)', Stylus: 'var(--stylus)', Vivaz: 'var(--vivaz)', Safira: 'var(--safira)'};
const REGIOES = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];
const FORA = 60, MIN_LOJAS = 3;
const PAGINAS = [['resumo', 'Resumo'], ['matriz', 'Matriz de concorrência'], ['escada', 'Escada de preço'], ['clientes', 'Clientes'], ['detalhe', 'Detalhe']];
const F0 = {de: '', ate: '', linhas: [], conc: [], itens: [], canais: [], origens: [], confs: [], regiao: '', uf: '', cidade: '', loja: '', mapa: true, fora: false};

let RAW = [], LOJAS = [], GEO = null, ATUAL = '';
let F = structuredClone(F0), P = 'resumo';
const UI = {item: '', q: '', sort: {clientes: ['idx', -1], detalhe: ['dif_pct', -1]}, mais: {}};

// ---------- utilidades ----------
const $ = (s) => document.querySelector(s);
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); return e; };
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const gm = (xs) => Math.exp(avg(xs.map(Math.log)));
const group = (xs, f) => { const m = new Map(); for (const x of xs) { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; };
const uniq = (xs) => [...new Set(xs)];
const brl = (v) => v == null ? '—' : 'R$ ' + v.toFixed(2).replace('.', ',');
const num = (v, d = 0) => v.toFixed(d).replace('.', ',');
const dataBR = (s) => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '—';
const hoje = (menosDias = 0) => { const d = new Date(Date.now() - menosDias * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const ratio = (r) => r.preco_ilumi > 0 && r.preco_concorrente > 0 ? r.preco_ilumi / r.preco_concorrente : 1 + r.dif_pct / 100;
const foraCurva = (r) => Math.abs(r.dif_pct) > FORA;
const temIlumi = (l) => !/^(não|a confirmar)/i.test(String(l.ilumi || '').trim());
const cor = (idx) => idx == null ? 'var(--nd)' : idx < 95 ? 'var(--ok)' : idx <= 105 ? 'var(--eq)' : 'var(--bad)';
const fundo = (idx) => idx == null ? 'var(--soft)' : idx < 95 ? `rgba(30,158,90,${Math.min(.18 + (95 - idx) / 60, .85)})` : idx <= 105 ? 'rgba(227,154,38,.35)' : `rgba(229,72,77,${Math.min(.18 + (idx - 105) / 60, .85)})`;
function leitura(idx) {
  if (idx == null) return 'sem dado';
  const d = Math.round(Math.abs(100 - idx));
  if (idx >= 95 && idx <= 105) return d === 0 ? 'mesmo preço (equivalente)' : d + '% ' + (idx < 100 ? 'mais barata' : 'mais cara') + ' (equivalente)';
  return d + '% ' + (idx < 100 ? 'mais barata' : 'mais cara');
}

// ---------- motor de cálculo ----------
function indice(rows) {
  if (!rows.length) return null;
  const porLoja = [];
  for (const [loja, rs] of group(rows, (r) => r.loja_ilumi)) {
    const itens = [...group(rs, (r) => r.linha + '|' + r.item).values()].map((xs) => gm(xs.map(ratio)));
    porLoja.push({loja, v: gm(itens) * 100, n: rs.length});
  }
  const vs = porLoja.map((x) => x.v);
  return {idx: gm(vs.map((v) => v / 100)) * 100, lojas: porLoja.length, n: rows.length, min: Math.min(...vs), max: Math.max(...vs), porLoja, pouca: porLoja.length < MIN_LOJAS};
}

// Filtros. `pula` deixa um filtro de fora (para contar as opções dele sem ele mesmo).
function filtra(rows, pula = '', ignora = {}) {
  const f = F;
  return rows.filter((r) => {
    const d = String(r.data || '').slice(0, 10);
    if (f.de && d < f.de) return false;
    if (f.ate && d > f.ate) return false;
    if (pula !== 'linhas' && f.linhas.length && !f.linhas.includes(r.linha)) return false;
    if (pula !== 'conc' && f.conc.length && !f.conc.includes(r.concorrente)) return false;
    if (pula !== 'itens' && f.itens.length && !f.itens.includes(r.item)) return false;
    if (pula !== 'canais' && f.canais.length && !f.canais.includes(r.canal)) return false;
    if (pula !== 'origens' && f.origens.length && !f.origens.includes(r.origem)) return false;
    if (pula !== 'confs' && f.confs.length && !f.confs.includes(r.confianca)) return false;
    if (pula !== 'geo') {
      if (f.regiao && r.regiao !== f.regiao) return false;
      if (f.uf && r.uf !== f.uf) return false;
      if (f.cidade && r.cidade !== f.cidade) return false;
      if (f.loja && r.loja_ilumi !== f.loja) return false;
    }
    if (!ignora.mapa && f.mapa && !r.no_mapa) return false;
    if (!ignora.fora && !f.fora && foraCurva(r)) return false;
    return true;
  });
}
function lojasVisitadas() {
  const f = F;
  return LOJAS.filter((l) => (!f.de || l.data >= f.de) && (!f.ate || l.data <= f.ate) && (!f.canais.length || f.canais.includes(l.canal)) &&
    (!f.regiao || l.regiao === f.regiao) && (!f.uf || l.uf === f.uf) && (!f.cidade || l.cidade === f.cidade) && (!f.loja || l.loja === f.loja));
}
const nFiltros = () => ['linhas', 'conc', 'itens', 'canais', 'origens', 'confs'].reduce((a, k) => a + F[k].length, 0) + (F.de || F.ate ? 1 : 0) + (F.regiao ? 1 : 0) + (F.mapa ? 0 : 1) + (F.fora ? 1 : 0);

// ---------- estado no link ----------
function salva() {
  const d = {};
  for (const k of Object.keys(F0)) if (JSON.stringify(F[k]) !== JSON.stringify(F0[k])) d[k] = F[k];
  const s = new URLSearchParams({p: P});
  if (Object.keys(d).length) s.set('f', JSON.stringify(d));
  if (UI.item) s.set('item', UI.item);
  history.replaceState(null, '', '#' + s.toString());
}
function carregaLink() {
  try {
    const s = new URLSearchParams(location.hash.slice(1));
    if (PAGINAS.some(([k]) => k === s.get('p'))) P = s.get('p');
    if (s.get('f')) { const d = JSON.parse(s.get('f')); for (const k of Object.keys(F0)) if (k in d && typeof d[k] === typeof F0[k] && Array.isArray(d[k]) === Array.isArray(F0[k])) F[k] = d[k]; }
    UI.item = s.get('item') || '';
  } catch (_) { /* link antigo ou editado: abre do zero */ }
}
function set(mud, pagina) { Object.assign(F, mud); if (pagina) P = pagina; render(); }
function toggle(k, v) { F[k] = F[k].includes(v) ? F[k].filter((x) => x !== v) : [...F[k], v]; render(); }

// ---------- barra de filtros ----------
function faceta(titulo, k, valores, rotulo, ponto) {
  const base = filtra(RAW, k);
  const ct = Object.fromEntries([...group(base, (r) => r[{linhas: 'linha', conc: 'concorrente', itens: 'item', canais: 'canal', origens: 'origem', confs: 'confianca'}[k]])].map(([a, b]) => [a, b.length]));
  const ord = [...valores].sort((a, b) => (F[k].includes(b) - F[k].includes(a)) || ((ct[b] || 0) - (ct[a] || 0)));
  const lim = UI.mais[k] ? ord.length : 7;
  const box = h('div', {class: 'fg'}, h('b', null, titulo, F[k].length ? h('button', {type: 'button', onclick: () => set({[k]: []})}, 'limpar') : null));
  ord.slice(0, lim).forEach((v) => {
    const on = F[k].includes(v), n = ct[v] || 0;
    box.append(h('button', {type: 'button', class: 'opt', 'aria-pressed': String(on), disabled: !n && !on, title: n ? '' : 'Sem comparação com os outros filtros escolhidos', onclick: () => toggle(k, v)},
      h('span', {class: 'bx'}), ponto ? h('span', {class: 'dot', style: 'background:' + ponto(v)}) : null, h('span', {class: 'nm'}, rotulo ? rotulo(v) : v), h('span', {class: 'ct'}, n)));
  });
  if (ord.length > 7) box.append(h('button', {type: 'button', class: 'more', onclick: () => { UI.mais[k] = !UI.mais[k]; render(); }}, UI.mais[k] ? 'mostrar menos' : 'mostrar todos (' + ord.length + ')'));
  return box;
}
function lateral() {
  const a = $('#side'); a.replaceChildren();
  const n = nFiltros();
  a.append(h('h2', null, 'Filtros', n ? h('button', {type: 'button', class: 'more', onclick: () => { F = structuredClone(F0); render(); }}, 'Limpar tudo') : null),
    h('p', {class: 'hint'}, 'Valem para todas as páginas. O número ao lado é quantas comparações sobram com os outros filtros.'));
  // Período
  const per = F.de === hoje(30) && !F.ate ? 30 : F.de === hoje(90) && !F.ate ? 90 : !F.de && !F.ate ? 0 : -1;
  const pg = h('div', {class: 'fg'}, h('b', null, 'Período da visita'));
  pg.append(h('div', {class: 'seg'}, ...[[30, '30 dias'], [90, '90 dias'], [0, 'Tudo']].map(([d, t]) => h('button', {type: 'button', 'aria-pressed': String(per === d), onclick: () => set({de: d ? hoje(d) : '', ate: ''})}, t))));
  const de = h('input', {type: 'date', value: F.de, 'aria-label': 'De', onchange: (e) => set({de: e.target.value})});
  const ate = h('input', {type: 'date', value: F.ate, 'aria-label': 'Até', onchange: (e) => set({ate: e.target.value})});
  pg.append(h('div', {class: 'dates', style: 'margin-top:8px'}, h('label', null, 'De', de), h('label', null, 'Até', ate)));
  a.append(pg);
  // Regras
  const sw = (k, t, d) => h('button', {type: 'button', class: 'sw', 'aria-pressed': String(F[k]), onclick: () => set({[k]: !F[k]})}, h('i'), h('span', null, t, h('small', null, d)));
  a.append(h('div', {class: 'fg'}, h('b', null, 'Regras do cálculo'),
    sw('mapa', 'Só concorrentes do mapa oficial', 'Recomendado. Desligue para ver também os outros concorrentes.'),
    sw('fora', 'Incluir diferenças acima de ±60%', 'Normalmente erro de leitura ou de unidade. Confira na página Detalhe.')));
  const todos = (campo) => uniq(RAW.map((r) => r[campo]).filter(Boolean));
  a.append(faceta('Linha ILUMI', 'linhas', uniq([...LINHAS, ...todos('linha')]), null, (v) => COR_LINHA[v] || '#999'));
  a.append(faceta('Concorrente', 'conc', todos('concorrente')));
  a.append(faceta('Item', 'itens', todos('item')));
  a.append(faceta('Tipo de cliente', 'canais', uniq(['Varejo', 'Home center', 'Elétrica especializada', ...todos('canal')])));
  // Região (o mapa e o caminho no topo descem até a loja)
  const geo = filtra(RAW, 'geo');
  const rg = h('div', {class: 'fg'}, h('b', null, 'Região', F.regiao ? h('button', {type: 'button', onclick: () => set({regiao: '', uf: '', cidade: '', loja: ''})}, 'limpar') : null));
  REGIOES.forEach((r) => { const n = geo.filter((x) => x.regiao === r).length, on = F.regiao === r;
    rg.append(h('button', {type: 'button', class: 'opt', 'aria-pressed': String(on), disabled: !n && !on, onclick: () => set(on ? {regiao: '', uf: '', cidade: '', loja: ''} : {regiao: r, uf: '', cidade: '', loja: ''})}, h('span', {class: 'bx'}), h('span', {class: 'nm'}, r), h('span', {class: 'ct'}, n))); });
  a.append(rg);
  a.append(faceta('Origem do dado', 'origens', todos('origem')));
  a.append(faceta('Confiança da leitura', 'confs', ['alta', 'media', 'baixa'], (v) => ({alta: 'Alta', media: 'Média', baixa: 'Baixa'})[v]));
  a.append(h('button', {type: 'button', class: 'btn pri fbtn', style: 'width:100%;justify-content:center;margin-top:12px', onclick: () => document.body.classList.remove('open')}, 'Ver resultados'));
  $('#fbtn').textContent = n ? 'Filtrar (' + n + ')' : 'Filtrar';
}

// ---------- topo do conteúdo: caminho e filtros ativos ----------
function caminho() {
  const c = h('nav', {class: 'crumb', 'aria-label': 'Onde você está'});
  const passos = [['Brasil', {regiao: '', uf: '', cidade: '', loja: ''}]];
  if (F.regiao) passos.push([F.regiao, {uf: '', cidade: '', loja: ''}]);
  if (F.uf) passos.push([F.uf, {cidade: '', loja: ''}]);
  if (F.cidade) passos.push([F.cidade, {loja: ''}]);
  if (F.loja) passos.push([F.loja, {}]);
  passos.forEach(([t, m], i) => { if (i) c.append(h('span', null, '›')); c.append(i === passos.length - 1 ? h('b', null, t) : h('button', {type: 'button', onclick: () => set(m)}, t)); });
  return c;
}
function pilulas() {
  const p = h('div', {class: 'pills'});
  const add = (t, fn) => p.append(h('span', {class: 'pill'}, t, h('button', {type: 'button', 'aria-label': 'Tirar ' + t, onclick: fn}, '×')));
  if (F.de || F.ate) add((F.de ? dataBR(F.de) : 'início') + ' a ' + (F.ate ? dataBR(F.ate) : 'hoje'), () => set({de: '', ate: ''}));
  for (const k of ['linhas', 'conc', 'itens', 'canais', 'origens', 'confs']) F[k].forEach((v) => add(v, () => toggle(k, v)));
  if (!F.mapa) add('Inclui concorrentes fora do mapa', () => set({mapa: true}));
  if (F.fora) add('Inclui diferenças acima de ±60%', () => set({fora: false}));
  if (p.childElementCount) p.prepend(h('span', {class: 'lb'}, 'Filtros:'));
  return p;
}
function avisos() {
  const box = h('div', {style: 'display:grid;gap:8px'});
  const foraMapa = F.mapa ? filtra(RAW, '', {mapa: true}).filter((r) => !r.no_mapa).length : 0;
  const curva = F.fora ? 0 : filtra(RAW, '', {fora: true}).filter(foraCurva).length;
  if (foraMapa) box.append(h('div', {class: 'warn'}, h('b', null, foraMapa + ' comparações'), h('span', null, 'são contra concorrentes fora do mapa oficial e não entram no índice.'), h('button', {type: 'button', onclick: () => set({mapa: false})}, 'Incluir')));
  if (curva) box.append(h('div', {class: 'warn'}, h('b', null, curva + (curva > 1 ? ' comparações' : ' comparação')), h('span', null, 'com diferença acima de ±60% ficam fora até alguém conferir a foto.'), h('button', {type: 'button', onclick: () => { F.fora = true; P = 'detalhe'; UI.q = ''; render(); }}, 'Conferir')));
  return box;
}

// ---------- páginas ----------
function kpis(rows) {
  const ix = indice(rows), vis = lojasVisitadas(), comIl = vis.filter(temIlumi).length;
  const lojasComp = new Set(rows.map((r) => r.loja_ilumi)).size, alta = rows.filter((r) => r.confianca === 'alta').length;
  const g = h('div', {class: 'kpis'});
  const pos = ix ? Math.max(0, Math.min(100, (ix.idx - 50))) : 50;
  g.append(h('div', {class: 'kpi main'}, h('div', {class: 't'}, 'Índice ILUMI · 100 = mesmo preço do concorrente'),
    h('div', {class: 'v'}, ix ? num(ix.idx) : '—', ix ? h('small', null, 'ILUMI ' + leitura(ix.idx)) : null),
    h('div', {class: 'gauge'}, h('i', {style: 'left:calc(' + pos + '% - 2px)'})), h('div', {class: 'gauge-l'}, h('span', null, '50 · mais barata'), h('span', null, '100'), h('span', null, 'mais cara · 150')),
    h('div', {class: 'd'}, ix ? `${ix.n} comparações em ${ix.lojas} ${ix.lojas === 1 ? 'loja' : 'lojas'}` + (ix.pouca ? ' · amostra pequena' : '') : 'Nenhuma comparação com estes filtros')));
  g.append(h('div', {class: 'kpi'}, h('div', {class: 't'}, 'Lojas com comparação'), h('div', {class: 'v'}, lojasComp, h('span', {style: 'font-size:15px;color:var(--mute);font-weight:500'}, ' de ' + vis.length)), h('div', {class: 'd'}, 'lojas visitadas no recorte')));
  g.append(h('div', {class: 'kpi'}, h('div', {class: 't'}, 'ILUMI na gôndola'), h('div', {class: 'v'}, vis.length ? num(comIl / vis.length * 100) + '%' : '—'), h('div', {class: 'd'}, comIl + ' de ' + vis.length + ' lojas visitadas')));
  g.append(h('div', {class: 'kpi'}, h('div', {class: 't'}, 'Confiança alta'), h('div', {class: 'v'}, rows.length ? num(alta / rows.length * 100) + '%' : '—'), h('div', {class: 'd'}, 'das leituras de preço do índice')));
  return g;
}
function trilha(v, min, max, c) {
  const x = (n) => Math.max(0, Math.min(100, n - 50));
  return h('div', {class: 'track'}, h('i', {class: 'par', style: 'left:50%'}),
    min != null && max - min > .5 ? h('i', {class: 'rg', style: `left:${x(min)}%;width:${x(max) - x(min)}%;background:${c}`}) : null,
    h('i', {class: 'pt', style: `left:${x(v)}%;background:${c}`}));
}
function porLinha(rows) {
  const card = h('section', {class: 'card'}, h('h2', null, 'Índice por linha ILUMI'), h('p', {class: 'sub'}, 'Bolinha = índice da linha. Faixa clara = da loja mais barata à mais cara. Linha vertical = 100 (mesmo preço). Toque numa linha para filtrar.'));
  const box = h('div', {class: 'lines'});
  const ls = [...group(rows, (r) => r.linha)].map(([l, rs]) => [l, indice(rs)]).sort((a, b) => a[1].idx - b[1].idx);
  if (!ls.length) box.append(h('p', {class: 'empty'}, 'Nenhuma comparação com estes filtros.'));
  ls.forEach(([l, ix]) => box.append(h('button', {type: 'button', class: 'lrow', onclick: () => set({linhas: F.linhas.length === 1 && F.linhas[0] === l ? [] : [l]})},
    h('span', {class: 'nm'}, h('i', {style: 'background:' + (COR_LINHA[l] || '#999')}), l), trilha(ix.idx, ix.min, ix.max, cor(ix.idx)), h('span', {class: 'v', style: 'color:' + cor(ix.idx)}, num(ix.idx)),
    h('span', {class: 'n'}, `${leitura(ix.idx)} · ${ix.n} comparações em ${ix.lojas} ${ix.lojas === 1 ? 'loja' : 'lojas'}`, ix.pouca ? ' ' : '', ix.pouca ? h('span', {class: 'tag w'}, 'amostra pequena') : null))));
  const semDado = LINHAS.filter((l) => !ls.some(([x]) => x === l));
  if (semDado.length) box.append(h('p', {class: 'small', style: 'margin:6px'}, 'Sem comparação no recorte: ' + semDado.join(', ') + '.'));
  card.append(h('div', {class: 'axis'}, h('i'), h('div', null, h('span', {style: 'left:0'}, '50'), h('span', {style: 'left:50%'}, '100'), h('span', {style: 'left:100%'}, '150')), h('i')), box);
  return card;
}
function mapa() {
  const geo = filtra(RAW, 'geo');
  const lvl = F.uf ? 'uf' : F.regiao ? 'regiao' : 'brasil';
  const card = h('section', {class: 'card'}, h('h2', null, lvl === 'brasil' ? 'Índice por região' : lvl === 'regiao' ? 'Estados do ' + F.regiao : 'Cidades de ' + F.uf),
    h('p', {class: 'sub'}, 'Cor = índice da área. Cinza = sem comparação. Toque para descer um nível; use o caminho no topo para voltar.'));
  card.append(h('div', {class: 'legend'}, ...[['var(--ok)', 'ILUMI mais barata (< 95)'], ['var(--eq)', 'Equivalente (95 a 105)'], ['var(--bad)', 'ILUMI mais cara (> 105)'], ['var(--nd)', 'Sem comparação']].map(([c, t]) => h('span', null, h('i', {style: 'background:' + c}), t))));
  const ixReg = Object.fromEntries(REGIOES.map((r) => [r, indice(geo.filter((x) => x.regiao === r))]));
  const ixUf = Object.fromEntries([...group(geo, (r) => r.uf)].map(([u, rs]) => [u, indice(rs)]));
  if (GEO) {
    const feats = GEO.features, foco = lvl === 'brasil' ? feats : feats.filter((f) => lvl === 'regiao' ? f.properties.regiao === F.regiao : f.properties.uf === F.uf);
    const pr = ([lon, lat]) => [lon, -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const anel = (f) => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    foco.forEach((f) => anel(f).forEach((pol) => pol.forEach((ring) => ring.forEach((p) => { const [x, y] = pr(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }))));
    const W = 600, Hh = Math.round(Math.min(W * (y1 - y0) / (x1 - x0), 520)), k = Math.min((W - 20) / (x1 - x0), (Hh - 20) / (y1 - y0));
    const ox = (W - (x1 - x0) * k) / 2, oy = (Hh - (y1 - y0) * k) / 2;
    const P2 = (p) => { const [x, y] = pr(p); return [(x - x0) * k + ox, (y - y0) * k + oy]; };
    const svg = svgEl('svg', {viewBox: `0 0 ${W} ${Hh}`, role: 'img', 'aria-label': 'Mapa do Brasil com o índice por área'});
    feats.forEach((f) => {
      const d = anel(f).map((pol) => pol.map((ring) => 'M' + ring.map((p) => P2(p).map((n) => n.toFixed(1)).join(',')).join('L') + 'Z').join('')).join('');
      const ix = lvl === 'brasil' ? ixReg[f.properties.regiao] : ixUf[f.properties.uf];
      const dentro = foco.includes(f);
      const p = svgEl('path', {d, fill: dentro ? (ix ? cor(ix.idx) : '#E4E9E5') : '#EEF1EE', 'fill-opacity': dentro ? (ix ? .8 : 1) : .6});
      const t = svgEl('title'); t.textContent = (lvl === 'brasil' ? f.properties.regiao : f.properties.nome) + (ix ? ' · índice ' + num(ix.idx) + ' · ' + ix.lojas + ' loja(s)' : ' · sem comparação'); p.append(t);
      p.addEventListener('click', () => lvl === 'brasil' ? set({regiao: f.properties.regiao}) : set({regiao: f.properties.regiao, uf: f.properties.uf, cidade: '', loja: ''}));
      svg.append(p);
    });
    const cidades = [...group(geo.filter((r) => r.lat != null && (lvl === 'brasil' || (lvl === 'regiao' ? r.regiao === F.regiao : r.uf === F.uf))), (r) => r.cidade + '|' + r.uf)];
    cidades.forEach(([c, rs]) => { const ix = indice(rs); const [x, y] = P2([rs[0].lon, rs[0].lat]);
      const ci = svgEl('circle', {cx: x.toFixed(1), cy: y.toFixed(1), r: String(Math.min(4 + ix.lojas * 2.5, 14)), fill: cor(ix.idx)});
      const t = svgEl('title'); t.textContent = rs[0].cidade + '-' + rs[0].uf + ' · índice ' + num(ix.idx) + ' · ' + ix.lojas + ' loja(s)'; ci.append(t);
      ci.addEventListener('click', (e) => { e.stopPropagation(); set({regiao: rs[0].regiao, uf: rs[0].uf, cidade: rs[0].cidade, loja: ''}); }); svg.append(ci); });
    card.append(h('div', {class: 'map'}, svg));
  }
  // Lista do nível atual
  const nivel = F.cidade ? 'loja_ilumi' : lvl === 'uf' ? 'cidade' : lvl === 'regiao' ? 'uf' : 'regiao';
  const daqui = geo.filter((r) => (!F.regiao || r.regiao === F.regiao) && (!F.uf || r.uf === F.uf) && (!F.cidade || r.cidade === F.cidade));
  const lista = [...group(daqui, (r) => r[nivel])].map(([k, rs]) => [k, indice(rs), rs[0]]).sort((a, b) => b[1].idx - a[1].idx);
  const rk = h('div', {class: 'rank'});
  lista.forEach(([k, ix, r0]) => rk.append(h('button', {type: 'button', onclick: () => set(nivel === 'regiao' ? {regiao: k} : nivel === 'uf' ? {uf: k} : nivel === 'cidade' ? {cidade: k, uf: r0.uf, regiao: r0.regiao} : {loja: k})},
    h('b', null, k), h('strong', {style: 'color:' + cor(ix.idx)}, num(ix.idx)), h('small', null, leitura(ix.idx) + ' · ' + ix.n + ' comparações em ' + ix.lojas + (ix.lojas === 1 ? ' loja' : ' lojas') + (ix.pouca ? ' · amostra pequena' : '')))));
  if (lvl === 'brasil') { const sem = REGIOES.filter((r) => !lista.some(([k]) => k === r)); if (sem.length) rk.append(h('p', {class: 'small', style: 'margin:6px 8px'}, 'Sem visita com comparação: ' + sem.join(', ') + '.')); }
  card.append(rk);
  return card;
}
function como() {
  return h('section', {class: 'card how'}, h('b', null, 'Como calculamos'), h('ol', null,
    h('li', null, 'Razão de cada comparação = preço ILUMI ÷ preço do concorrente equivalente, na mesma loja e na mesma visita.'),
    h('li', null, 'Dentro de cada loja, cada linha x item vale 1 (média dos concorrentes desse item). A loja vale a média dos itens. O índice é a média das lojas, então nenhuma loja pesa mais por ter mais fotos.'),
    h('li', null, 'Médias geométricas: um +50% e um −33% se anulam, como acontece com preços.'),
    h('li', null, 'Índice 100 = mesmo preço. Abaixo de 95, ILUMI mais barata; acima de 105, mais cara; entre os dois, equivalente.'),
    h('li', null, 'Por padrão só entram concorrentes do mapa oficial, e diferenças acima de ±60% ficam fora até conferência.'),
    h('li', null, 'Com menos de 3 lojas o resultado aparece com o aviso "amostra pequena".')));
}
function pgResumo(rows) {
  const ix = indice(rows);
  const onde = F.loja || F.cidade || F.uf || F.regiao || 'no Brasil';
  return [h('div', null, h('h1', null, 'Índice de preços ILUMI'),
    h('p', {class: 'lead'}, ix ? ['Com os filtros atuais, a ILUMI está ', h('b', null, leitura(ix.idx)), ' em relação ao concorrente equivalente. Recorte: ', h('b', null, onde === 'no Brasil' ? 'Brasil' : onde), '. Índice ', h('b', null, num(ix.idx)), ', com base em ', ix.n, ' comparações em ', ix.lojas, ix.lojas === 1 ? ' loja.' : ' lojas.'] : 'Nenhuma comparação com estes filtros. Tire algum filtro na barra ao lado.')),
    avisos(rows), kpis(rows), h('div', {class: 'grid2'}, porLinha(rows), mapa()), como()];
}
function pgMatriz(rows) {
  const card = h('section', {class: 'card'}, h('h2', null, 'Linhas ILUMI x concorrentes'), h('p', {class: 'sub'}, 'Cada célula é o índice da linha ILUMI contra aquele concorrente (100 = mesmo preço) e o número de lojas. Verde = ILUMI mais barata, vermelho = mais cara. Toque numa célula para ver as comparações.'));
  if (!rows.length) { card.append(h('p', {class: 'empty'}, 'Nenhuma comparação com estes filtros.')); return [cab('Matriz de concorrência', 'Contra quem a ILUMI está cara ou barata.'), avisos(rows), card]; }
  const ls = LINHAS.filter((l) => rows.some((r) => r.linha === l)).concat(uniq(rows.map((r) => r.linha)).filter((l) => !LINHAS.includes(l)));
  const cs = [...group(rows, (r) => r.concorrente)].sort((a, b) => b[1].length - a[1].length).map(([c]) => c);
  const t = h('table'), hd = h('tr', null, h('th'));
  cs.forEach((c) => hd.append(h('th', {scope: 'col'}, c)));
  hd.append(h('th', {scope: 'col'}, 'Todos'));
  t.append(h('thead', null, hd));
  const tb = h('tbody');
  const cel = (rs, onclick) => { if (!rs.length) return h('td', {class: 'e'}, '·'); const ix = indice(rs);
    return h('td', {style: 'background:' + fundo(ix.idx), title: leitura(ix.idx) + ' · ' + ix.n + ' comparações em ' + ix.lojas + ' loja(s)', onclick}, num(ix.idx), h('small', null, ix.lojas + (ix.lojas === 1 ? ' loja' : ' lojas'))); };
  ls.forEach((l) => { const tr = h('tr', null, h('th', {scope: 'row'}, h('span', {class: 'tag', style: 'background:' + (COR_LINHA[l] || '#999') + ';color:#fff'}, l)));
    cs.forEach((c) => tr.append(cel(rows.filter((r) => r.linha === l && r.concorrente === c), () => set({linhas: [l], conc: [c]}, 'detalhe'))));
    tr.append(cel(rows.filter((r) => r.linha === l), () => set({linhas: [l]}, 'resumo'))); tb.append(tr); });
  const tot = h('tr', null, h('th', {scope: 'row'}, 'Todas'));
  cs.forEach((c) => tot.append(cel(rows.filter((r) => r.concorrente === c), () => set({conc: [c]}, 'resumo'))));
  tot.append(cel(rows, null)); tb.append(tot); t.append(tb);
  card.append(h('div', {class: 'mx'}, t));
  return [cab('Matriz de concorrência', 'Contra quem a ILUMI está cara ou barata, linha por linha.'), avisos(rows), card];
}
function cab(t, s) { return h('div', null, h('h1', null, t), h('p', {class: 'lead'}, s)); }
function pgEscada(rows) {
  const itens = [...group(rows, (r) => r.item)].map(([i, rs]) => [i, new Set(rs.map((r) => r.loja_ilumi)).size, rs.length]).sort((a, b) => b[1] - a[1] || b[2] - a[2]);
  if (!itens.length) return [cab('Escada de preço', 'Preço de cada marca para o mesmo item.'), h('p', {class: 'empty'}, 'Nenhuma comparação com estes filtros.')];
  if (!itens.some(([i]) => i === UI.item)) UI.item = itens[0][0];
  const sel = h('select', {'aria-label': 'Item', style: 'max-width:420px', onchange: (e) => { UI.item = e.target.value; render(); }}, ...itens.map(([i, nl, n]) => h('option', {value: i, selected: i === UI.item}, i + ' · ' + nl + (nl === 1 ? ' loja' : ' lojas'))));
  const rs = rows.filter((r) => r.item === UI.item);
  // Um preço por marca e loja (o menor visto), para uma loja não contar duas vezes.
  const pts = [];
  for (const [k, xs] of group(rs, (r) => 'ILUMI ' + r.linha + '|' + r.loja_ilumi)) pts.push({nome: k.split('|')[0], linha: xs[0].linha, il: true, loja: xs[0].loja_ilumi, p: Math.min(...xs.map((x) => x.preco_ilumi))});
  for (const [k, xs] of group(rs, (r) => r.concorrente + '|' + r.loja_ilumi)) pts.push({nome: k.split('|')[0], il: false, loja: xs[0].loja_ilumi, p: Math.min(...xs.map((x) => x.preco_concorrente))});
  const marcas = [...group(pts.filter((x) => x.p > 0), (x) => x.nome)].map(([n, xs]) => ({n, il: xs[0].il, linha: xs[0].linha, m: avg(xs.map((x) => x.p)), min: Math.min(...xs.map((x) => x.p)), max: Math.max(...xs.map((x) => x.p)), lojas: xs.length})).sort((a, b) => a.m - b.m);
  const top = Math.max(...marcas.map((x) => x.max)) * 1.05;
  const card = h('section', {class: 'card'}, h('div', {class: 'toolbar'}, sel), h('p', {class: 'sub'}, 'Barra = preço médio nas lojas do recorte. Traço escuro = do menor ao maior preço visto. Só lojas onde ILUMI e concorrente estavam lado a lado.'));
  const lad = h('div', {class: 'ladder'});
  marcas.forEach((x) => { const c = x.il ? (COR_LINHA[x.linha] || 'var(--g)') : '#AEB8B1';
    lad.append(h('div', {class: 'lad' + (x.il ? ' il' : '')}, h('div', {class: 'nm'}, x.n, h('small', null, x.lojas + (x.lojas === 1 ? ' loja' : ' lojas'))),
      h('div', {class: 'bar'}, h('i', {style: `width:${x.m / top * 100}%;background:${c}`}), x.max > x.min ? h('u', {style: `left:${x.min / top * 100}%;width:${(x.max - x.min) / top * 100}%`}) : null),
      h('div', {class: 'p'}, brl(x.m)))); });
  card.append(lad);
  return [cab('Escada de preço', 'Preço de cada marca para o mesmo item, do mais barato ao mais caro. ILUMI na cor da linha.'), avisos(rows), card];
}
function ordena(lista, pagina, get) {
  const [k, d] = UI.sort[pagina];
  return [...lista].sort((a, b) => { const x = get(a, k), y = get(b, k); return (x == null) - (y == null) || (x < y ? -d : x > y ? d : 0); });
}
function th(pagina, k, t, r) {
  const [sk, d] = UI.sort[pagina];
  return h('th', {class: r ? 'r' : null, 'aria-sort': sk === k ? (d > 0 ? 'ascending' : 'descending') : null, onclick: () => { UI.sort[pagina] = [k, sk === k ? -d : (r ? -1 : 1)]; render(); }}, t + (sk === k ? (d > 0 ? ' ↑' : ' ↓') : ''));
}
function pgClientes(rows) {
  const vis = lojasVisitadas(), porLoja = group(rows, (r) => r.loja_ilumi);
  const linhas = vis.map((l) => { const rs = porLoja.get(l.loja) || []; const ix = indice(rs); return {...l, ix, idx: ix ? ix.idx : null, n: rs.length}; });
  const get = (x, k) => k === 'cid' ? x.cidade + x.uf : x[k];
  const com = ordena(linhas.filter((x) => x.n), 'clientes', get), sem = linhas.filter((x) => !x.n).sort((a, b) => String(b.data).localeCompare(String(a.data)));
  const t = h('table', {class: 't'}, h('thead', null, h('tr', null, th('clientes', 'loja', 'Loja'), th('clientes', 'canal', 'Tipo'), th('clientes', 'cid', 'Cidade'), th('clientes', 'data', 'Visita'), h('th', null, 'ILUMI na gôndola'), th('clientes', 'n', 'Comparações', true), th('clientes', 'idx', 'Índice', true))));
  const tb = h('tbody');
  const row = (x) => h('tr', {style: 'cursor:pointer', onclick: () => set({regiao: x.regiao, uf: x.uf, cidade: x.cidade, loja: x.loja}, 'resumo')},
    h('td', null, h('b', null, x.loja)), h('td', null, x.canal || '—'), h('td', null, x.cidade + '-' + x.uf), h('td', null, dataBR(x.data)), h('td', {class: 'small'}, x.ilumi || '—'),
    h('td', {class: 'r'}, x.n || '—'), h('td', {class: 'r'}, x.ix ? h('span', {class: 'chip', style: 'background:' + fundo(x.idx)}, num(x.idx)) : '—'));
  com.forEach((x) => tb.append(row(x)));
  if (sem.length) { tb.append(h('tr', {class: 'grp'}, h('td', {colspan: 7}, 'Sem comparação válida (' + sem.length + ') · a ILUMI não estava na gôndola, ou não havia concorrente do mapa lado a lado'))); sem.forEach((x) => tb.append(row(x))); }
  t.append(tb);
  return [cab('Clientes', 'Cada loja visitada no recorte, com o índice dela. Toque numa loja para ver o resumo só dela.'), avisos(rows),
    h('section', {class: 'card'}, h('div', {class: 'scroll'}, vis.length ? t : h('p', {class: 'empty'}, 'Nenhuma loja visitada com estes filtros.')))];
}
function pgDetalhe() {
  const rows = filtra(RAW, '', {fora: false});
  const q = UI.q.trim().toLowerCase();
  const vis = q ? rows.filter((r) => [r.loja_ilumi, r.cidade, r.linha, r.item, r.concorrente, r.produto_ilumi, r.produto_concorrente].join(' ').toLowerCase().includes(q)) : rows;
  const lista = ordena(vis, 'detalhe', (x, k) => x[k]);
  const busca = h('input', {type: 'search', placeholder: 'Buscar loja, item, concorrente…', value: UI.q, oninput: (e) => { UI.q = e.target.value; clearTimeout(pgDetalhe.t); pgDetalhe.t = setTimeout(() => { render(); const i = $('main input[type=search]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); }});
  const csv = h('button', {type: 'button', class: 'btn', onclick: () => baixaCSV(lista)}, 'Baixar planilha (CSV)');
  const t = h('table', {class: 't'}, h('thead', null, h('tr', null, th('detalhe', 'data', 'Data'), th('detalhe', 'loja_ilumi', 'Loja'), th('detalhe', 'linha', 'Linha'), th('detalhe', 'item', 'Item'),
    th('detalhe', 'preco_ilumi', 'ILUMI', true), th('detalhe', 'concorrente', 'Concorrente'), th('detalhe', 'preco_concorrente', 'Concorrente R$', true), th('detalhe', 'dif_pct', 'Diferença', true), h('th', null, 'Observações'))));
  const tb = h('tbody');
  lista.slice(0, 400).forEach((r) => tb.append(h('tr', null, h('td', null, dataBR(r.data)), h('td', null, r.loja_ilumi, h('div', {class: 'small'}, r.cidade + '-' + r.uf)), h('td', null, r.linha), h('td', null, r.item, h('div', {class: 'small'}, r.produto_ilumi || '')),
    h('td', {class: 'r'}, brl(r.preco_ilumi)), h('td', null, r.concorrente, h('div', {class: 'small', title: r.produto_concorrente || ''}, String(r.produto_concorrente || '').slice(0, 60))), h('td', {class: 'r'}, brl(r.preco_concorrente)),
    h('td', {class: 'r'}, h('span', {class: 'chip', style: 'background:' + fundo(100 + r.dif_pct)}, (r.dif_pct > 0 ? '+' : '') + num(r.dif_pct, 1) + '%')),
    h('td', null, !r.no_mapa ? h('span', {class: 'tag'}, 'fora do mapa') : null, ' ', foraCurva(r) ? h('span', {class: 'tag w'}, 'acima de ±60%: conferir') : null, ' ', r.confianca !== 'alta' ? h('span', {class: 'tag' + (r.confianca === 'baixa' ? ' w' : '')}, 'confiança ' + (r.confianca === 'media' ? 'média' : r.confianca)) : null, ' ', /kit/i.test(r.base || '') ? h('span', {class: 'tag'}, 'kit montado') : null))));
  t.append(tb);
  return [cab('Detalhe das comparações', 'Todas as comparações do recorte, inclusive as que ficam fora do índice (marcadas em Observações). Toque no título de uma coluna para ordenar.'),
    h('section', {class: 'card'}, h('div', {class: 'toolbar'}, busca, csv, h('span', {class: 'small'}, vis.length + ' comparações' + (vis.length > 400 ? ' · mostrando 400; use a busca ou baixe a planilha' : ''))), h('div', {class: 'scroll'}, t))];
}
function baixaCSV(rows) {
  const cols = ['id', 'data', 'origem', 'loja_ilumi', 'cidade', 'uf', 'regiao', 'canal', 'linha', 'item', 'produto_ilumi', 'preco_ilumi', 'concorrente', 'produto_concorrente', 'preco_concorrente', 'dif_pct', 'confianca', 'no_mapa'];
  const esc = (v) => { const s = v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const txt = '\ufeff' + [cols.join(';'), ...rows.map((r) => cols.map((c) => esc(r[c])).join(';'))].join('\n');
  const a = h('a', {href: URL.createObjectURL(new Blob([txt], {type: 'text/csv;charset=utf-8'})), download: 'comparacoes-ilumi-' + hoje() + '.csv'});
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ---------- montagem ----------
function render() {
  const nav = $('#pages'); nav.replaceChildren(...PAGINAS.map(([k, t]) => h('button', {type: 'button', 'aria-current': String(P === k), onclick: () => { P = k; render(); scrollTo(0, 0); }}, t)));
  lateral();
  const rows = filtra(RAW);
  const corpo = P === 'matriz' ? pgMatriz(rows) : P === 'escada' ? pgEscada(rows) : P === 'clientes' ? pgClientes(rows) : P === 'detalhe' ? pgDetalhe() : pgResumo(rows);
  $('#main').replaceChildren(h('div', {style: 'display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center'}, caminho(), pilulas()), ...corpo);
  salva();
}
async function iniciar() {
  $('#fbtn').addEventListener('click', () => document.body.classList.toggle('open'));
  document.addEventListener('click', (e) => { if (document.body.classList.contains('open') && e.target === document.body) document.body.classList.remove('open'); });
  try {
    const [d, g] = await Promise.all([fetch('../dashboard/dados.json', {cache: 'no-store'}).then((r) => r.json()), fetch('../dashboard/estados.json').then((r) => r.json()).catch(() => null)]);
    RAW = (d.comparativo || []).filter((r) => r && r.dif_pct != null); LOJAS = d.lojas || []; GEO = g; ATUAL = d.atualizadoEm || '';
  } catch (e) {
    $('#main').replaceChildren(h('p', {class: 'empty'}, 'Não consegui carregar os dados (' + (e.message || e) + '). Recarregue a página.')); return;
  }
  $('#upd').textContent = 'Dados até ' + dataBR(ATUAL) + ' · ' + RAW.length + ' comparações · ' + LOJAS.length + ' lojas';
  carregaLink();
  addEventListener('hashchange', () => { carregaLink(); render(); });
  render();
}
iniciar();
