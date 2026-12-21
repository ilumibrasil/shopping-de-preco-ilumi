{
'use strict';
// ---------- referência ----------
const LINHAS = ['i9', 'Lev', 'Slim', 'Stylus', 'Vivaz', 'Safira'];
const LC = {i9: 'var(--i9)', Lev: 'var(--lev)', Slim: 'var(--slim)', Stylus: 'var(--stylus)', Vivaz: 'var(--vivaz)', Safira: 'var(--safira)'};
const CANAIS = ['Varejo', 'Home center', 'Elétrica especializada'];
const CANAL_COR = {'Varejo': '#3E7CB1', 'Home center': '#8A5CC2', 'Elétrica especializada': '#D98E04'};
const COR = {'ILUMI mais barata': 'var(--ok)', 'Equivalente': 'var(--eq)', 'ILUMI mais cara': 'var(--bad)'};
const REGIOES = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];
const UF_REG = {AC:'Norte',AP:'Norte',AM:'Norte',PA:'Norte',RO:'Norte',RR:'Norte',TO:'Norte',AL:'Nordeste',BA:'Nordeste',CE:'Nordeste',MA:'Nordeste',PB:'Nordeste',PE:'Nordeste',PI:'Nordeste',RN:'Nordeste',SE:'Nordeste',DF:'Centro-Oeste',GO:'Centro-Oeste',MT:'Centro-Oeste',MS:'Centro-Oeste',ES:'Sudeste',MG:'Sudeste',RJ:'Sudeste',SP:'Sudeste',PR:'Sul',RS:'Sul',SC:'Sul'};
const UFS = Object.keys(UF_REG).sort();
const MAPA = {
  Stylus: ['Mec-Tronic Millenium','Pluzie Ideale','Radial Pollar','Fame Blanc','FC Home Link','Romazzi Dunas','Apoio Bianca','Perlex Pumalux','Pezzi 40.000','Enerbras Artis','Iriel Duale','Alumbra Bari','Schneider Claris','Walma Plus','WEG Klin'],
  Lev: ['Tramontina Lux2','Fame Modulare','Romazzi Canoa','Radial Mármore','Tramontina Tablet','WEG Equile','Veltra Venice','Tramontina Aria'],
  i9: ['Iriel Duale-Up','Steck Stela','MarGirius Sleek','Schneider Lunare','Apoio Ilia'],
  Slim: ['WEG Compose','Iriel Duale-Up','Mec-Tronic Petra','Fame Evidence','Schneider Milluz','Romazzi Mares','FC','Simon','B.Lux Home','Pezzi Clássica','Pluzie Pluzi','Radial Pérola','Alumbra Siena','Enerbras Neosatile','Walma Evidence','Apoio Modoluz'],
  Vivaz: ['Tramontina Liz','MarGirius Sleek','Legrand Pial Plus','Enerbras Inova','Enerbras Beleze','Iriel Imperia','Simon 30','Perlex Pumalight','MarGirius Clean','Mec-Tronic Mecplus','Schneider Lunare','Steck Stela','Apoio Ilia'],
  Safira: ['Tramontina Aria','WEG Equile','Mec-Tronic Volts','WEG Maestra']};
const ITENS = ['Conjunto 1 tomada 10A','Conjunto 1 tomada 20A','Conjunto 2 tomadas 10A','Conjunto 2 tomadas 20A','Conjunto 3 tomadas 10A','Conjunto 3 tomadas 20A','Conjunto 1 interruptor simples 10A','Conjunto interruptor paralelo 10A','Conjunto interruptor simples + tomada 10A','Conjunto interruptor simples + tomada 20A','Conjunto 2 interruptores simples 10A','Conjunto 2 interruptores simples + tomada 10A','Conjunto 3 interruptores simples 10A','Placa 4x2 cega com suporte','Placa 4x4 cega com suporte','Módulo avulso','Placa avulsa','Outros'];
const CODIGO = {i9: {'Conjunto 1 tomada 10A':'94140','Conjunto 1 tomada 20A':'94141','Conjunto 2 tomadas 10A':'94120','Conjunto 2 tomadas 20A':'94121','Conjunto 3 tomadas 10A':'94123','Conjunto 3 tomadas 20A':'94124','Conjunto 1 interruptor simples 10A':'9417','Conjunto interruptor paralelo 10A':'9422','Conjunto interruptor simples + tomada 10A':'94200','Conjunto interruptor simples + tomada 20A':'94201','Conjunto 2 interruptores simples 10A':'9418','Conjunto 2 interruptores simples + tomada 10A':'94210','Conjunto 3 interruptores simples 10A':'9419','Placa 4x2 cega com suporte':'96050','Placa 4x4 cega com suporte':'97050'},
  Lev: {'Conjunto 1 tomada 10A':'87140','Conjunto 1 tomada 20A':'87141','Conjunto 2 tomadas 10A':'87120','Conjunto 2 tomadas 20A':'87121','Conjunto 3 tomadas 10A':'87123','Conjunto 3 tomadas 20A':'87124','Conjunto interruptor simples + tomada 10A':'87200','Conjunto interruptor simples + tomada 20A':'87201','Conjunto 2 interruptores simples 10A':'8718','Conjunto 2 interruptores simples + tomada 10A':'87210','Conjunto 3 interruptores simples 10A':'8719'},
  Slim: {'Conjunto 1 tomada 10A':'80150','Conjunto 1 tomada 20A':'80141','Conjunto 2 tomadas 10A':'80120','Conjunto 2 tomadas 20A':'80121','Conjunto interruptor simples + tomada 20A':'80201','Placa 4x2 cega com suporte':'82050'}};
let FOTOS = {};

// ---------- utilidades ----------
const $ = (s) => document.querySelector(s);
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const brl = (v) => v == null || isNaN(v) ? '—' : 'R$ ' + Number(v).toFixed(2).replace('.', ',');
const pct = (v) => v == null ? '—' : (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + '%';
const num = (v) => { if (v == null || v === '') return null; const n = parseFloat(String(v).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(n) ? null : n; };
const sit = (d) => { d = Math.round(d * 10) / 10; return d > 5 ? 'ILUMI mais cara' : d < -5 ? 'ILUMI mais barata' : 'Equivalente'; };
const colorOf = (v) => v == null ? 'var(--nd)' : COR[sit(v)];
const avg = (g) => g.length ? Math.round(g.reduce((a, r) => a + r.dif_pct, 0) / g.length * 10) / 10 : null;
const agg = (g) => ({n: g.length, dif: avg(g), cara: g.filter((r) => r.situacao === 'ILUMI mais cara').length, barata: g.filter((r) => r.situacao === 'ILUMI mais barata').length});
const dataBR = (s) => s ? String(s).slice(0, 10).split('-').reverse().join('/') : '—';
const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const uid = () => Math.random().toString(36).slice(2, 10);
const noMapa = (linha, conc) => (MAPA[linha] || []).some((m) => norm(conc) === norm(m) || (m.split(' ').length === 1 && norm(conc).startsWith(norm(m))));
const colorido = (s) => /grafite|preta|preto|dourad|cromad|inox|prata|champanhe|bronze/i.test(s || '');
const fotoDe = (r) => FOTOS[r.codigo] || null;
let toastT; const toast = (t) => { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 4200); };
const pill = (txt, c) => { const s = mk('span', 'pill', txt); s.style.background = 'color-mix(in srgb,' + c + ' 15%,transparent)'; s.style.color = c; return s; };
const thumb = (r, cls) => { const u = fotoDe(r); if (!u) return mk('span', cls || 'th'); const i = mk('img', cls || 'th'); i.src = u; i.alt = ''; i.loading = 'lazy'; return i; };

// ---------- por que uma imagem não carregou ----------
const MOTIVO = {
  semAcesso: 'Sem permissão para ver esta foto. Fotos enviadas pelos vendedores só aparecem para contas convidadas no botão Compartilhar (ou da organização ILUMI). Peça acesso ao Gabriel.',
  naoExiste: 'Esta foto não existe mais no sistema: foi apagada ou o envio não terminou.',
  rede: 'A foto não chegou: sem internet, rede lenta ou uma rede/antivírus da empresa bloqueando o claude.ai. Tente outra rede ou recarregue a página.',
  formato: 'O arquivo chegou, mas o navegador não consegue abrir este formato.',
  foraClaude: 'A página foi aberta fora do claude.ai (arquivo baixado, GitHub ou outro site). As fotos ficam guardadas no claude.ai: abra pelo link do sistema.',
};
async function porQue(url) {
  if (!/^https?:/.test(location.protocol) || !window.claude?.use) return MOTIVO.foraClaude;
  if (!navigator.onLine) return MOTIVO.rede;
  try { const r = await fetch(url, {cache: 'no-store'}); if (r.status === 401 || r.status === 403) return MOTIVO.semAcesso; if (r.status === 404 || r.status === 410) return MOTIVO.naoExiste; if (!r.ok) return MOTIVO.rede + ' (erro ' + r.status + ')'; return MOTIVO.formato; } catch (_) { return MOTIVO.rede; }
}
document.addEventListener('error', async (e) => {
  const i = e.target; if (!(i instanceof HTMLImageElement) || i.dataset.falhou || !i.getAttribute('src')) return; i.dataset.falhou = '1';
  if (i.closest('.who,.luser')) { i.style.visibility = 'hidden'; return; }
  const src = i.getAttribute('src'); if (src.startsWith('blob:')) { i.replaceWith(semFoto('A foto não abriu neste aparelho. Se for do iPhone (HEIC), mude a câmera para "Mais compatível" ou envie um print da foto.', i)); return; }
  const ph = semFoto('Verificando por que a foto não carregou…', i); i.replaceWith(ph);
  const m = await porQue(src); ph.title = m; const t = ph.querySelector('.msg'); if (t) t.textContent = m;
}, true);
function semFoto(msg, i) {
  const pequeno = i.classList.contains('th') || (i.width && i.width < 80) || i.closest('.prod,.pi');
  const d = mk('span', 'semfoto' + (pequeno ? ' mini' : '')); d.title = msg; d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Foto indisponível: ' + msg);
  d.append(mk('b', '', pequeno ? '!' : 'Foto indisponível')); if (!pequeno) d.append(mk('span', 'msg', msg)); else d.onclick = (ev) => { ev.stopPropagation(); toast(d.title); };
  return d;
}

// ---------- estado ----------
const S = {role: 'carregando', me: null, nomes: {}, base: {comp: [], lojas: []}, visitas: [], aba: '', f: {linhas: [], canais: [], sits: [], mapa: false, regiao: '', uf: '', cidade: '', cliente: '', de: '', ate: ''}, sel: '', ver: 'media', cadastro: [], equipe: [], acesso2: undefined, edit: null, draft: null, fotos: []};
let db = null, user = null, sample = null, assets = null, downloads = null;
const AVISOS = [];
// o que esta conta consegue usar, e por quê
function recursos() {
  const r = [];
  r.push(['Conta', user && S.me?.id ? 'ok' : 'nao', user && S.me?.id ? 'Identificada como ' + (S.me.name || 'você') + '.' : 'O claude.ai não informou quem é você. Entre no claude.ai e abra o link do sistema; se já entrou, peça ao Gabriel para te convidar pelo seu e-mail no botão Compartilhar.']);
  r.push(['Dados salvos', db ? 'ok' : 'nao', db ? 'Envios e painel funcionando.' : 'Sem acesso aos dados. Acontece quando a pessoa não está logada no claude.ai ou abriu a página fora dele.']);
  r.push(['Leitura das etiquetas pelo Claude', sample ? (S.semLeitura ? 'parcial' : 'ok') : 'nao', !sample ? 'Esta conta não liberou o Claude para a página (na conta gratuita o recurso pode estar desligado). Dá para digitar os preços à mão.' : S.semLeitura || 'Disponível. Na conta gratuita há um limite de uso por período: se acabar, espere algumas horas ou digite à mão.']);
  r.push(['Envio de fotos', assets ? 'ok' : 'nao', assets ? 'As fotos ficam guardadas junto com a visita.' : 'Esta conta não pode guardar fotos no sistema. A visita é enviada só com os preços, sem as fotos.']);
  r.push(['Baixar PDF', 'ok', downloads ? 'Disponível.' : 'O PDF abre numa nova aba; salve por lá (Compartilhar ou Salvar como).']);
  AVISOS.forEach(([t, m]) => r.push([t, 'parcial', m]));
  return r;
}
function painelRecursos() {
  const c = mk('section', 'card recursos'); c.append(mk('h2', 'h2', 'O que funciona nesta conta'), mk('p', 'sub', 'Vale para conta gratuita, Pro ou Team. Quando algo não funcionar, o motivo aparece aqui.'));
  recursos().forEach(([t, st, m]) => { const l = mk('div', 'rc ' + st); l.append(mk('i', '', st === 'ok' ? '✓' : st === 'parcial' ? '!' : '×'), mk('b', '', t), mk('span', '', m)); c.append(l); });
  return c;
}

// ---------- dados ----------
function todasComp() {
  const v = S.visitas.flatMap((x) => (x.comparacoes || []).map((c) => ({...c, autor: x.autor, visita: x.id})));
  return (S.role === 'gestao' ? S.base.comp : []).concat(v);
}
function todosClientes() {
  const m = new Map();
  if (S.role === 'gestao') S.base.lojas.forEach((l) => m.set(l.loja, {...l, origem: 'Base histórica', visitas: 1}));
  S.visitas.forEach((v) => { const c = m.get(v.cliente); m.set(v.cliente, {loja: v.cliente, cidade: v.cidade, uf: v.uf, regiao: v.regiao, canal: v.canal, lat: v.lat, lon: v.lon, data: c && c.data > v.data ? c.data : v.data, autor: v.autor, leituras: (c?.leituras || 0) + (v.leituras || []).length, visitas: (c?.visitas || 0) + 1, origem: 'Envio'}); });
  return [...m.values()];
}
function filtrar(rows, semGeo) {
  const f = S.f;
  return rows.filter((r) => (!f.linhas.length || f.linhas.includes(r.linha)) && (!f.canais.length || f.canais.includes(r.canal)) && (!f.sits.length || f.sits.includes(r.situacao)) && (!f.mapa || r.no_mapa) && (!f.cliente || r.loja_ilumi === f.cliente) && (!f.de || String(r.data || '').slice(0, 10) >= f.de) && (!f.ate || String(r.data || '').slice(0, 10) <= f.ate) &&
    (semGeo || ((!f.regiao || r.regiao === f.regiao) && (!f.uf || r.uf === f.uf) && (!f.cidade || r.cidade === f.cidade))));
}
const ORD = (a, b) => b.dif_pct - a.dif_pct || String(a.id).localeCompare(String(b.id));

// ---------- comparação a partir das leituras ----------
function comparar(leituras, meta) {
  const out = []; const ok = leituras.filter((r) => r.preco > 0 && r.conjunto !== false && ITENS.indexOf(r.categoria) > -1 && ITENS.indexOf(r.categoria) < 15);
  const linhaDe = (r) => LINHAS.find((l) => norm(r.linha).includes(norm(l)));
  const il = ok.filter((r) => norm(r.marca) === 'ilumi' && linhaDe(r) && !colorido(r.cor + ' ' + r.produto));
  const grupos = {};
  il.forEach((r) => { const k = linhaDe(r) + '|' + r.categoria; if (!grupos[k] || r.preco < grupos[k].preco) grupos[k] = r; });
  Object.entries(grupos).forEach(([k, i]) => {
    const [linha, item] = k.split('|'); const conc = {};
    ok.filter((r) => norm(r.marca) !== 'ilumi' && r.categoria === item && !colorido(r.cor + ' ' + r.produto + ' ' + r.linha)).forEach((r) => { const n = (r.marca + ' ' + r.linha).trim(); if (!conc[n] || r.preco < conc[n].preco) conc[n] = r; });
    Object.entries(conc).forEach(([nome, c]) => { const d = (i.preco / c.preco - 1) * 100;
      out.push({id: meta.vid + '-' + out.length, linha, item, codigo: CODIGO[linha]?.[item] || null, produto_ilumi: i.produto || ('ILUMI ' + linha + ' ' + item), preco_ilumi: i.preco, loja_ilumi: meta.cliente, concorrente: nome, produto_concorrente: c.produto || nome, preco_concorrente: c.preco, loja_concorrente: meta.cliente,
        base: 'mesma loja, mesma visita', dif_rs: Math.round((i.preco - c.preco) * 100) / 100, dif_pct: Math.round(d * 10) / 10, situacao: sit(d), confianca: i.confianca === 'baixa' || c.confianca === 'baixa' ? 'baixa' : 'alta', regiao: meta.regiao, uf: meta.uf, cidade: meta.cidade, lat: meta.lat, lon: meta.lon, no_mapa: noMapa(linha, nome), canal: meta.canal, data: meta.data, origem: 'Envio do vendedor'}); });
  });
  return out;
}

// ---------- casca: abas e quem está logado ----------
const ABAS = {gestao: [['nova', 'Nova visita'], ['visao', 'Visão geral'], ['comparativo', 'Comparativo'], ['clientes', 'Clientes'], ['envios', 'Envios da equipe'], ['config', 'Configurações']],
  vendedor: [['nova', 'Nova visita'], ['visao', 'Meus resultados'], ['comparativo', 'Comparativo'], ['clientes', 'Meus clientes']],
  leitura: [['visao', 'Visão geral']]};
function shell() {
  const t = $('#tabs'); t.replaceChildren();
  if (S.entrou) abas().forEach(([k, n]) => { const b = mk('button', '', n); b.type = 'button'; b.setAttribute('aria-current', String(S.aba === k)); b.onclick = () => { S.aba = k; S.de = ''; marca(); render(); }; t.append(b); });
  const w = $('#who'); w.replaceChildren();
  if (S.me) { const i = mk('img'); if (S.me.avatarUrl) i.src = S.me.avatarUrl; i.alt = ''; w.append(i, mk('span', 'nm', S.me.name || 'Você')); }
  if (!S.entrou) { w.replaceChildren(); return; }
  w.append(mk('span', 'role', S.teste ? 'Teste' : S.role === 'gestao' ? 'Gestão' : S.role === 'vendedor' ? 'Vendedor' : 'Leitura'));
  const rb = mk('button', 'sair', S.verRec ? 'Fechar ajuda' : 'O que funciona?'); rb.type = 'button'; rb.onclick = () => { S.verRec = !S.verRec; render(); window.scrollTo({top: 0}); }; w.append(rb); 
}
let pendente = false;
function suave() { const a = document.activeElement; if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && a.closest('#app')) { pendente = true; return; } render(); }
document.addEventListener('focusout', () => setTimeout(() => { if (pendente && !(document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName))) { pendente = false; render(); } }, 50));
function render() {
  pendente = false; shell(); const app = $('#app'); app.replaceChildren();
  if (S.teste) { const b = mk('section', 'card aviso'); b.append(mk('b', '', 'Modo teste'), mk('p', '', 'Você está usando o sistema sem conta do claude.ai. Tudo funciona, mas as visitas ficam salvas só neste navegador e não chegam ao Gabriel nem à diretoria. A leitura automática das fotos pelo Claude não funciona aqui: digite os preços à mão.')); app.append(b); }
  if (S.verRec) app.append(painelRecursos());
  if (!S.entrou) return entrada(app);
  if (false && S.role === 'vendedor' && !S.acesso2) return gate(app, S.acesso2 === null ? 'Seu acesso ainda não foi liberado' : 'Verificando seu acesso…', S.acesso2 === null ? 'Avise o Gabriel que você entrou como “' + (S.me?.name || '') + '”. Assim que ele vincular seu usuário, o sistema libera aqui sozinho.' : '');
  if (S.role === 'vendedor' && S.acesso2?.ativo === false) return gate(app, 'Seu acesso está desativado', 'Fale com o Gabriel para reativar.');
  if (S.role === 'leitura') { gate(app, S.me?.id ? 'Seu acesso é só de leitura' : 'Sua conta ainda não foi convidada', S.me?.id ? 'Peça ao Gabriel acesso de Colaborador para enviar visitas ou de Editor para ver o painel completo.' : 'Funciona com conta gratuita, mas o Gabriel precisa adicionar o seu e-mail do claude.ai no botão Compartilhar. Depois disso, recarregue esta página.'); app.append(painelRecursos()); return; }
  if (S.aba === 'nova') return novaVisita(app);
  if (S.aba === 'clientes') return clientes(app);
  if (S.aba === 'envios') return envios(app);
  if (S.aba === 'config') return config(app);
  painel(app, S.aba === 'comparativo');
}
// ---------- usuários e permissões ----------
const PERM = [['enviar', 'Enviar visitas'], ['comparativo', 'Ver comparativo'], ['pdf', 'Gerar PDF']];
const PERFIL_U = ['Vendedor', 'Trade marketing', 'Diretoria', 'Administrador'];
const ehGestaoP = (p) => p === 'Diretoria' || p === 'Administrador';
const pode = (k) => S.role === 'gestao' || !S.acesso2 || !!S.acesso2.permissoes?.[k];
function abas() { const a = ABAS[S.role] || []; if (S.role !== 'vendedor') return a; return a.filter(([k]) => k === 'nova' ? pode('enviar') : k === 'comparativo' ? pode('comparativo') : true); }
function nomeDe(id) { const c = S.cadastro.find((x) => x.vinculo === id); return c?.nome || S.nomes[id] || S.equipe.find((e) => e.id === id)?.nome || 'vendedor'; }
async function presenca() { const d = db.doc('envios/' + S.me.id), v = {autor: S.me.id, nome: S.me.name || '', ultimoAcesso: new Date().toISOString()}; try { await d.update(v); } catch (_) { try { await d.set(v); } catch (_) {} } }
const permPadrao = (p) => ({enviar: !ehGestaoP(p), comparativo: true, pdf: true});
async function salvaAcesso(c) { if (!c.vinculo) return; await db.doc('acessos/' + c.vinculo).set({cadastro: c.id, nome: c.nome, perfil: c.perfil, regiao: c.regiao || '', permissoes: c.permissoes, ativo: c.ativo !== false}); }
async function gravaCad(c) { const {id, ...d} = c; await db.doc('cadastro/' + id).set(d); await salvaAcesso(c); }
function config(app) {
  const h = mk('div', 'head'); const hl = mk('div'); hl.append(mk('h1', '', 'Configurações'), mk('p', '', 'Crie os usuários, defina o perfil e o que cada um pode fazer. Só a gestão vê esta tela.')); h.append(hl); app.append(h);
  // formulário
  const E = S.edit || {id: '', nome: '', email: '', perfil: 'Vendedor', regiao: '', permissoes: permPadrao('Vendedor'), ativo: true};
  const fc = mk('section', 'card'); fc.append(mk('h2', 'h2', E.id ? 'Editar usuário' : 'Novo usuário'), mk('p', 'sub', 'O login de cada pessoa é a conta Claude da empresa, e a senha ela cria no primeiro acesso.'));
  const f = mk('form', 'form'); f.noValidate = true;
  const inp = (lab, k, type) => { const l = mk('label', '', lab); const i = mk('input'); i.type = type || 'text'; i.value = E[k] || ''; i.oninput = () => { E[k] = i.value; S.edit = E; }; l.append(i); f.append(l); return i; };
  const iN = inp('Nome completo', 'nome'); inp('E-mail da conta Claude', 'email', 'email'); 
  const lp = mk('label', '', 'Perfil'); const sp = mk('select'); PERFIL_U.forEach((p) => { const o = mk('option', '', p); o.value = p; o.selected = E.perfil === p; sp.append(o); }); sp.onchange = () => { E.perfil = sp.value; E.permissoes = permPadrao(sp.value); S.edit = E; render(); }; lp.append(sp); f.append(lp);
  inp('Região ou área (opcional)', 'regiao');
  const pm = mk('fieldset', 'perms'); pm.append(mk('legend', '', 'Permissões'));
  if (ehGestaoP(E.perfil)) pm.append(mk('p', 'note', 'Diretoria e Administrador veem tudo. Para isso, compartilhe o sistema com esta pessoa como Editor.'));
  else PERM.forEach(([k, t]) => { const l = mk('label', 'ck'); const c = mk('input'); c.type = 'checkbox'; c.checked = !!E.permissoes?.[k]; c.onchange = () => { E.permissoes = {...E.permissoes, [k]: c.checked}; S.edit = E; }; l.append(c, t); pm.append(l); });
  const lv = mk('label', 'ck'); const cv = mk('input'); cv.type = 'checkbox'; cv.checked = E.ativo !== false; cv.onchange = () => { E.ativo = cv.checked; S.edit = E; }; lv.append(cv, 'Usuário ativo'); pm.append(lv);
  f.append(pm);
  const row = mk('div', 'row'); const bs = mk('button', 'btn pri', E.id ? 'Salvar alterações' : 'Criar usuário'); bs.type = 'submit'; row.append(bs);
  if (E.id || S.edit) { const bc = mk('button', 'btn', 'Cancelar'); bc.type = 'button'; bc.onclick = () => { S.edit = null; render(); }; row.append(bc); }
  f.append(row);
  f.onsubmit = async (e) => { e.preventDefault(); if (!E.nome.trim()) { toast('Digite o nome.'); return iN.focus(); } bs.disabled = true;
    const novo = !E.id; const c = {...E, nome: E.nome.trim(), email: (E.email || '').trim().toLowerCase(), id: E.id || 'u' + Date.now().toString(36) + uid(), criadoEm: E.criadoEm || new Date().toISOString(), vinculo: E.vinculo || null};
    try { await gravaCad(c); S.edit = null; S.ultimo = novo ? c.id : null; toast(novo ? 'Usuário criado.' : 'Alterações salvas.'); render(); } catch (er) { bs.disabled = false; toast('Não foi possível salvar (' + (er?.code || 'erro') + ').'); } };
  fc.append(f); app.append(fc);
  // próximo passo após criar
  const ult = S.cadastro.find((c) => c.id === S.ultimo && !c.vinculo);
  if (ult) { const n = mk('section', 'card passo'); n.append(mk('h2', 'h2', 'Próximo passo para ' + ult.nome));
    const ol = mk('ol'); [ 'No botão Compartilhar deste sistema, adicione ' + (ult.email || 'o e-mail da pessoa') + ' como ' + (ehGestaoP(ult.perfil) ? 'Editor' : 'Colaborador') + '.', 'Envie o link para a pessoa. Ela entra com a conta Claude e cria a senha.', 'Ela aparece abaixo em “Aguardando liberação”. Escolha o cadastro dela e toque em Liberar.'].forEach((t) => ol.append(mk('li', '', t)));
    const cp = mk('button', 'btn', 'Copiar convite'); cp.type = 'button'; cp.onclick = async () => { try { await navigator.clipboard.writeText('Olá, ' + ult.nome.split(' ')[0] + '! Seu acesso ao Sistema de Preços ILUMI: ' + 'https://claude.ai/artifact/3RGGWKocaE6jtnnFHDY6t8' + '\nEntre com a sua conta Claude da empresa e crie sua senha no primeiro acesso.'); toast('Convite copiado.'); } catch (_) { toast('Não foi possível copiar.'); } };
    n.append(ol, cp); app.append(n); }
  // aguardando
  const vinc = new Set(S.cadastro.map((c) => c.vinculo).filter(Boolean)); const pend = S.equipe.filter((e) => !vinc.has(e.id));
  const ac = mk('section', 'card'); ac.append(mk('h2', 'h2', 'Sem cadastro'), mk('p', 'sub', 'Pessoas que já entraram e ainda não estão ligadas a um cadastro. Elas já podem enviar; ligar a um cadastro serve para dar nome e ajustar permissões.'));
  if (!pend.length) ac.append(mk('p', 'empty', 'Ninguém aguardando.'));
  const livres = S.cadastro.filter((c) => !c.vinculo && !ehGestaoP(c.perfil));
  pend.forEach((e) => { const r = mk('div', 'pend'); const t = mk('div'); t.append(mk('b', '', e.nome || 'Conta sem nome'), mk('span', 'note', 'Último acesso ' + (e.ultimoAcesso ? dataBR(e.ultimoAcesso.slice(0, 10)) : '—')));
    const sel = mk('select'); const o0 = mk('option', '', livres.length ? 'Escolha o cadastro' : 'Crie o cadastro primeiro'); o0.value = ''; sel.append(o0); livres.forEach((c) => { const o = mk('option', '', c.nome + ' · ' + c.perfil); o.value = c.id; if (norm(c.nome.split(' ')[0]) === norm((e.nome || '').split(' ')[0])) o.selected = true; sel.append(o); });
    const b = mk('button', 'btn pri', 'Liberar'); b.type = 'button'; b.onclick = async () => { const c = S.cadastro.find((x) => x.id === sel.value); if (!c) return toast('Escolha o cadastro.'); b.disabled = true; try { await gravaCad({...c, vinculo: e.id}); toast(c.nome + ' liberado.'); } catch (er) { b.disabled = false; toast('Não foi possível liberar (' + (er?.code || 'erro') + ').'); } };
    r.append(t, sel, b); ac.append(r); });
  app.append(ac);
  // lista
  const lc = mk('section', 'card'); lc.append(mk('h2', 'h2', 'Usuários'), mk('p', 'sub', 'Para bloquear de vez, desative aqui e também remova a pessoa no botão Compartilhar.'));
  const sc = mk('div', 'scroll'), t = mk('table'), hr = mk('tr'); ['Nome', 'Perfil', 'Região', 'Permissões', 'Conta', 'Visitas', 'Status', ''].forEach((x) => hr.append(mk('th', '', x))); const th = mk('thead'); th.append(hr); const tb = mk('tbody');
  if (!S.cadastro.length) { const tr = mk('tr'), td = mk('td', 'empty', 'Nenhum usuário criado ainda.'); td.colSpan = 8; tr.append(td); tb.append(tr); }
  [...S.cadastro].sort((a, b) => a.nome.localeCompare(b.nome)).forEach((c) => { const tr = mk('tr');
    const n = mk('td'); n.append(mk('b', '', c.nome), mk('div', 'note', c.email || '')); tr.append(n, mk('td', '', c.perfil), mk('td', '', c.regiao || '—'));
    const pt = mk('td'); if (ehGestaoP(c.perfil)) pt.append(mk('span', 'note', 'Tudo (Editor)')); else { const ch = mk('div', 'chips'); PERM.forEach(([k, tx]) => { const b = mk('button', 'chip', tx); b.type = 'button'; b.setAttribute('aria-pressed', String(!!c.permissoes?.[k])); b.onclick = async () => { try { await gravaCad({...c, permissoes: {...c.permissoes, [k]: !c.permissoes?.[k]}}); } catch (_) { toast('Não foi possível salvar.'); } }; ch.append(b); }); pt.append(ch); } tr.append(pt);
    const eq = S.equipe.find((e) => e.id === c.vinculo); tr.append(mk('td', 'note', c.vinculo ? 'Ligado' + (eq?.nome ? ' a ' + eq.nome : '') : ehGestaoP(c.perfil) ? 'Pelo Compartilhar' : 'Aguardando primeiro acesso'));
    tr.append(mk('td', 'n', String(S.visitas.filter((v) => v.autor && v.autor === c.vinculo).length)));
    const st = mk('td'); const sb = mk('button', 'chip', c.ativo !== false ? 'Ativo' : 'Desativado'); sb.type = 'button'; sb.style.setProperty('--c', c.ativo !== false ? 'var(--ok)' : 'var(--bad)'); sb.setAttribute('aria-pressed', 'true'); sb.onclick = async () => { try { await gravaCad({...c, ativo: c.ativo === false}); } catch (_) { toast('Não foi possível salvar.'); } }; st.append(sb); tr.append(st);
    const ad = mk('td'); const be = mk('button', 'btn', 'Editar'); be.type = 'button'; be.onclick = () => { S.edit = {...c}; render(); window.scrollTo({top: 0, behavior: 'smooth'}); };
    const br = mk('button', 'btn', 'Remover'); br.type = 'button'; br.onclick = async () => { if (!br.dataset.ok) { br.dataset.ok = '1'; br.textContent = 'Confirmar'; return; } try { await db.doc('cadastro/' + c.id).delete(); if (c.vinculo) await db.doc('acessos/' + c.vinculo).delete(); toast('Usuário removido.'); } catch (_) { toast('Não foi possível remover.'); } };
    const rw = mk('div', 'row'); rw.append(be, br); ad.append(rw); tr.append(ad); tb.append(tr); });
  t.append(th, tb); sc.append(t); lc.append(sc); app.append(lc);
}

const ENT = 'ilumi-sistema-entrou';
const PERFIS = {gestao: ['Gestão', 'Você vê o painel completo: base histórica, envios de toda a equipe, mapa e relatórios.'], vendedor: ['Vendedor / trade', 'Você registra visitas com fotos da gôndola e acompanha só os seus clientes. Ninguém da equipe vê o que você envia, só a gestão.'], leitura: ['Só leitura', 'Seu acesso ainda não permite enviar visitas. Peça ao Gabriel acesso de Colaborador.']};
async function hashSenha(senha, salt, it) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(atob(salt), (c) => c.charCodeAt(0)), iterations: it}, k, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
const acessoDoc = () => db.collection('data/users/' + S.me.id).doc('acesso');
async function carregaAcesso() { try { const d = await acessoDoc().get(); S.acesso = d.exists ? d.data() : null; } catch (_) { S.acesso = undefined; } }
function entrada(app) {
  const g = mk('section', 'login'); const c = mk('form', 'lcard'); c.noValidate = true;
  const lg = mk('div', 'logo'); const li = mk('i'); li.setAttribute('aria-hidden', 'true'); lg.append(li, 'ILUMI');
  const novo = S.acesso === null, nome = S.me?.name || 'Conta Claude';
  c.append(lg, mk('h1', '', novo ? 'Crie sua senha' : 'Entrar'), mk('p', 'sub', novo ? 'Primeiro acesso. Crie uma senha pessoal; ela será pedida sempre que você entrar no sistema.' : 'Sistema de Preços ILUMI'));
  const p = PERFIS[S.role] || PERFIS.leitura;
  const campo = (lab, inp) => { const l = mk('label', 'lf'); l.append(mk('span', '', lab), inp); return l; };
  const us = mk('input'); us.value = nome; us.readOnly = true; us.autocomplete = 'username'; us.name = 'usuario';
  const uw = mk('div', 'luser'); const av = mk('img'); av.src = S.me?.avatarUrl || ''; av.alt = ''; uw.append(av, us);
  const s1 = mk('input'); s1.type = 'password'; s1.autocomplete = novo ? 'new-password' : 'current-password'; s1.name = 'senha'; s1.required = true;
  const s2 = mk('input'); s2.type = 'password'; s2.autocomplete = 'new-password';
  const er = mk('p', 'lerr'); er.setAttribute('role', 'alert');
  const b = mk('button', 'btn pri', novo ? 'Criar senha e entrar' : 'Entrar'); b.type = 'submit';
  const pf = mk('div', 'lperfil'); pf.append(mk('span', 'role', p[0]), mk('p', '', p[1]));
  c.append(campo('Usuário', uw), campo(novo ? 'Nova senha (mínimo 6 caracteres)' : 'Senha', s1)); if (novo) c.append(campo('Repita a senha', s2));
  c.append(er, b, pf);
  if (!novo) { const f = mk('button', 'link', 'Esqueci a senha'); f.type = 'button'; f.onclick = async () => { if (!f.dataset.ok) { f.dataset.ok = '1'; f.textContent = 'Toque de novo para apagar a senha e criar outra'; return; } try { await acessoDoc().delete(); S.acesso = null; render(); } catch (_) { er.textContent = 'Não foi possível redefinir agora. Tente de novo.'; } }; c.append(f); }
  c.append(mk('p', 'note', 'Não é você? Saia do claude.ai neste aparelho e entre com a sua conta. O usuário é a sua conta Claude da empresa.'));
  c.onsubmit = async (e) => { e.preventDefault(); er.textContent = ''; const v = s1.value;
    if (v.length < 6) { er.textContent = 'A senha precisa ter pelo menos 6 caracteres.'; return s1.focus(); }
    b.disabled = true;
    try {
      if (novo) { if (v !== s2.value) { er.textContent = 'As duas senhas não são iguais.'; b.disabled = false; return s2.focus(); }
        const salt = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))), it = 210000;
        const doc = {salt, it, hash: await hashSenha(v, salt, it), criadaEm: new Date().toISOString()}; await acessoDoc().set(doc); S.acesso = doc;
      } else if (await hashSenha(v, S.acesso.salt, S.acesso.it) !== S.acesso.hash) { er.textContent = 'Senha incorreta.'; b.disabled = false; s1.value = ''; return s1.focus(); }
      S.entrou = true; try { sessionStorage.setItem(ENT, S.me.id); } catch (_) {} render();
    } catch (_) { er.textContent = 'Não foi possível conferir a senha agora. Verifique a conexão.'; b.disabled = false; } };
  g.append(c); app.append(g); setTimeout(() => s1.focus(), 0);
}
function sair() { S.entrou = false; try { sessionStorage.removeItem(ENT); } catch (_) {} render(); }
function gate(app, t, p) { const g = mk('div', 'gate'); g.append(mk('h1', '', t), mk('p', 'sub', p)); app.append(g); }

// ---------- filtros ----------
// ---------- legendas ----------
function legenda(escuro, comLinhas) {
  const d = mk('div', 'leg' + (escuro ? ' esc' : ''));
  const it = (cor, t, sub) => { const x = mk('span'); const i = mk('i'); i.style.background = cor; x.append(i, mk('b', '', t)); if (sub) x.append(' ' + sub); d.append(x); };
  it('var(--ok)', 'ILUMI mais barata', 'abaixo de −5%'); it('var(--eq)', 'Equivalente', 'entre −5% e +5%'); it('var(--bad)', 'ILUMI mais cara', 'acima de +5%');
  if (comLinhas) { const sep = mk('span', 'sep', 'Linhas:'); d.append(sep); LINHAS.forEach((l) => { const x = mk('span'); const i = mk('i'); i.style.background = LC[l]; x.append(i, l); d.append(x); }); }
  return d;
}
const comoLer = (t) => { const p = mk('p', 'ler'); p.append(mk('b', '', 'Como ler: '), t); return p; };
const cols = (hr, defs) => defs.forEach(([x, tip]) => { const th = mk('th', '', x); if (tip) th.title = tip; hr.append(th); });

function filtros() {
  const box = mk('section', 'card fbar'); const top = mk('div'); top.style.cssText = 'display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center';
  const n = S.f.linhas.length + S.f.canais.length + S.f.sits.length + (S.f.mapa ? 1 : 0) + (S.f.de || S.f.ate ? 1 : 0) + (S.f.regiao ? 1 : 0) + (S.f.cliente ? 1 : 0);
  const tt = mk('b', '', 'Filtros' + (n ? ' · ' + n + ' ativo' + (n > 1 ? 's' : '') : '')); tt.style.fontSize = '14px';
  const cr = mk('nav', 'crumb'); const st = [['Brasil', {}], S.f.regiao && [S.f.regiao, {regiao: S.f.regiao}], S.f.uf && [S.f.uf, {regiao: S.f.regiao, uf: S.f.uf}], S.f.cidade && [S.f.cidade, {regiao: S.f.regiao, uf: S.f.uf, cidade: S.f.cidade}], S.f.cliente && [S.f.cliente, {...geoAtual(), cliente: S.f.cliente}]].filter(Boolean);
  st.forEach(([t, o], i) => { if (i) cr.append(mk('span', 'note', '›')); const b = mk('button', '', t); b.type = 'button'; b.setAttribute('aria-current', String(i === st.length - 1)); b.onclick = () => go(o); cr.append(b); });
  top.append(tt, cr); const dica = mk('p', 'ler', 'Toque nos botões para filtrar. Dá para marcar vários ao mesmo tempo; sem nada marcado, aparece tudo. O caminho à direita mostra onde você está no mapa.');
  const g = mk('div', 'fgrid');
  const grupo = (nome, k, vals, cor, lab) => { const d = mk('div', 'fg'); d.append(mk('span', '', nome)); const c = mk('div', 'chips');
    vals.forEach((v) => { const b = mk('button', 'chip', lab ? lab(v) : v); b.type = 'button'; b.style.setProperty('--c', cor(v)); b.setAttribute('aria-pressed', String(S.f[k].includes(v))); b.onclick = () => { S.f[k] = S.f[k].includes(v) ? S.f[k].filter((x) => x !== v) : [...S.f[k], v]; S.sel = ''; render(); }; c.append(b); }); d.append(c); return d; };
  g.append(grupo('Linhas ILUMI', 'linhas', LINHAS, (v) => LC[v]), grupo('Tipo de cliente', 'canais', CANAIS, (v) => CANAL_COR[v]), grupo('Situação', 'sits', Object.keys(COR), (v) => COR[v], (v) => v.replace('ILUMI ', '').replace(/^m/, 'M')));
  const m = mk('div', 'fg'); m.append(mk('span', '', 'Concorrentes')); const mc = mk('div', 'chips'); const mb = mk('button', 'chip', 'Só os do mapa oficial'); mb.type = 'button'; mb.style.setProperty('--c', 'var(--gd)'); mb.setAttribute('aria-pressed', String(S.f.mapa)); mb.onclick = () => { S.f.mapa = !S.f.mapa; render(); };
  const lb = mk('button', 'chip', 'Limpar filtros'); lb.type = 'button'; lb.style.setProperty('--c', 'var(--mute)'); lb.onclick = () => { S.f = {linhas: [], canais: [], sits: [], mapa: false, regiao: '', uf: '', cidade: '', cliente: '', de: '', ate: ''}; render(); };
  mc.append(mb, lb); m.append(mc); g.append(m);
  const dt = mk('div', 'fg'); dt.append(mk('span', '', 'Data da visita')); const dr = mk('div', 'datas');
  const campo = (rot, k) => { const l = mk('label', '', rot); const i = mk('input'); i.type = 'date'; i.value = S.f[k] || ''; i.onchange = () => { S.f[k] = i.value; S.sel = ''; render(); }; l.append(i); return l; };
  const atalho = (t, dias) => { const b = mk('button', 'chip', t); b.type = 'button'; b.style.setProperty('--c', 'var(--g)'); const de = dias ? new Date(Date.now() - dias * 864e5).toISOString().slice(0, 10) : ''; b.setAttribute('aria-pressed', String(dias ? S.f.de === de && !S.f.ate : !S.f.de && !S.f.ate)); b.onclick = () => { S.f.de = de; S.f.ate = ''; S.sel = ''; render(); }; return b; };
  dr.append(campo('De', 'de'), campo('Até', 'ate')); const da = mk('div', 'chips'); da.append(atalho('Últimos 30 dias', 30), atalho('Últimos 90 dias', 90), atalho('Todo o período', 0));
  dt.append(dr, da); g.append(dt);
  box.append(top, dica, g); return box;
}
const geoAtual = () => ({regiao: S.f.regiao, uf: S.f.uf, cidade: S.f.cidade});
function marca() { try { history.pushState({nav: {...geoAtual(), cliente: S.f.cliente}, aba: S.aba, de: S.de || ''}, '', '#' + S.aba); } catch (_) {} }
function go(o) { Object.assign(S.f, {regiao: '', uf: '', cidade: '', cliente: ''}, o); S.sel = ''; marca(); render(); window.scrollTo({top: Math.min(window.scrollY, ($('#app .fbar')?.offsetTop || 0)), behavior: 'smooth'}); }
window.addEventListener('popstate', (e) => { const st = e.state; if (!st || !st.nav) return; Object.assign(S.f, {regiao: '', uf: '', cidade: '', cliente: ''}, st.nav); S.de = st.de; if (st.aba && abas().some(([k]) => k === st.aba)) S.aba = st.aba; S.sel = ''; render(); });
// onde estou e para onde volto
function pai() { const f = S.f;
  if (f.cliente) return f.cidade ? [f.cidade + '-' + f.uf, {regiao: f.regiao, uf: f.uf, cidade: f.cidade}] : f.uf ? [f.uf, {regiao: f.regiao, uf: f.uf}] : f.regiao ? [f.regiao, {regiao: f.regiao}] : ['Brasil inteiro', {}];
  if (f.cidade) return [f.uf, {regiao: f.regiao, uf: f.uf}];
  if (f.uf) return [f.regiao, {regiao: f.regiao}];
  if (f.regiao) return ['Brasil inteiro', {}];
  return null; }
function voltarBar() {
  const p = pai(); if (!p && !S.de) return null;
  const v = mk('section', 'voltar'); const t = mk('div', 'vt'); t.append(mk('span', '', 'Você está vendo'), mk('b', '', S.f.cliente || (S.f.cidade && S.f.cidade + '-' + S.f.uf) || S.f.uf || S.f.regiao || 'Brasil inteiro'));
  const r = mk('div', 'vb');
  if (S.de === 'clientes') { const b = mk('button', 'btn', '← Voltar para a lista de clientes'); b.type = 'button'; b.onclick = () => { S.de = ''; S.f.cliente = ''; S.aba = 'clientes'; marca(); render(); }; r.append(b); }
  if (p) { const b = mk('button', 'btn pri', '← Voltar para ' + p[0]); b.type = 'button'; b.onclick = () => { S.de = ''; go(p[1]); }; r.append(b);
    if (p[0] !== 'Brasil inteiro') { const bb = mk('button', 'btn', 'Ver o Brasil inteiro'); bb.type = 'button'; bb.onclick = () => { S.de = ''; go({}); }; r.append(bb); } }
  v.append(t, r); return v; }

// ---------- painel ----------
function painel(app, soComparativo) {
  const rows = filtrar(todasComp()), a = agg(rows);
  const h = mk('div', 'head'); const hl = mk('div');
  hl.append(mk('h1', '', S.role === 'gestao' ? 'Shopping de Preços' : 'Meus resultados'));
  const p = mk('p'); p.append('Na seleção, a ILUMI fica em média '); const b1 = mk('b', '', pct(a.dif)); b1.style.color = colorOf(a.dif); p.append(b1, ' contra o concorrente equivalente, em ', mk('b', '', String(a.n)), ' comparações. Positivo quer dizer ILUMI mais cara.');
  hl.append(p); h.append(hl);
  if (S.role === 'vendedor') { const nb = mk('button', 'btn pri', 'Nova visita'); nb.type = 'button'; nb.onclick = () => { S.aba = 'nova'; render(); }; h.append(nb); }
  app.append(h, filtros()); const vb = voltarBar(); if (vb) app.append(vb);
  if (!todasComp().length) { const c = mk('div', 'card'); c.append(mk('p', 'empty', S.role === 'vendedor' ? 'Você ainda não enviou visitas. Toque em Nova visita para começar.' : 'Nenhum dado ainda.')); app.append(c); return; }
  const k = mk('section', 'kpis'); const tot = a.n || 1;
  const kp = (lab, val, sm, hero, col) => { const c = mk('div', 'card kpi' + (hero ? ' hero' : '')); c.append(mk('span', '', lab)); const s = mk('strong', '', val); if (col) s.style.color = col; c.append(s);
    if (hero) { const st = mk('div', 'stack'); [['barata', 'var(--ok)'], ['eq', 'var(--eq)'], ['cara', 'var(--bad)']].forEach(([f, cc]) => { const v = f === 'eq' ? a.n - a.cara - a.barata : a[f]; if (!v) return; const d = mk('div'); d.style.cssText = 'width:' + v / tot * 100 + '%;background:' + cc + ';border-radius:999px'; st.append(d); }); c.append(st); }
    c.append(mk('small', '', sm)); k.append(c); };
  kp('Diferença média', pct(a.dif), 'ILUMI ÷ concorrente − 1', true, a.dif == null ? '' : a.dif > 5 ? '#FF8A8D' : a.dif < -5 ? 'var(--lime)' : '#FFD18A');
  kp('Comparações', String(a.n), 'mesmo item, mesma loja');
  kp('ILUMI mais cara', String(a.cara), 'acima de +5%', false, 'var(--bad)');
  kp('ILUMI mais barata', String(a.barata), 'abaixo de −5%', false, 'var(--ok)');
  kp('Clientes', String(new Set(rows.map((r) => r.loja_ilumi)).size), S.role === 'gestao' ? S.visitas.length + ' envios da equipe' : 'com comparação');
  app.append(k, comoLer('Diferença % = (preço ILUMI ÷ preço do concorrente − 1) × 100. Positivo: a ILUMI está mais cara. Negativo: está mais barata. A barra colorida mostra quantas comparações caem em cada situação.'), legenda(false), destaque(rows));
  if (!soComparativo) { app.append(mapaRank(rows)); return; }
  app.append(tabela(rows));
}

// ---------- média por região/cidade: um item x concorrente vira uma linha com a média das lojas ----------
const r2 = (v) => Math.round(v * 100) / 100;
function agrupar(rows) {
  const g = new Map();
  rows.forEach((r) => { const k = r.linha + '|' + r.item + '|' + r.concorrente; if (!g.has(k)) g.set(k, new Map()); const lj = g.get(k); const o = lj.get(r.loja_ilumi); if (!o || r.preco_ilumi / r.preco_concorrente < o.preco_ilumi / o.preco_concorrente) lj.set(r.loja_ilumi, r); });
  return [...g.entries()].map(([k, lj]) => { const ls = [...lj.values()].sort((a, b) => b.dif_pct - a.dif_pct); const n = ls.length, f = ls[0];
    const pi = ls.reduce((t, x) => t + x.preco_ilumi, 0) / n, pc = ls.reduce((t, x) => t + x.preco_concorrente, 0) / n, d = ls.reduce((t, x) => t + x.dif_pct, 0) / n;
    return {...f, id: 'm|' + k, preco_ilumi: r2(pi), preco_concorrente: r2(pc), dif_rs: r2(pi - pc), dif_pct: Math.round(d * 10) / 10, situacao: sit(d), lojas: ls, nl: n,
      codigo: (ls.find((x) => x.codigo) || f).codigo, confianca: ls.some((x) => x.confianca === 'baixa') ? 'baixa' : ls.some((x) => x.confianca === 'media') ? 'media' : 'alta', no_mapa: ls.some((x) => x.no_mapa)}; });
}
const escopo = () => S.f.cliente || S.f.cidade && (S.f.cidade + '-' + S.f.uf) || S.f.uf || S.f.regiao || 'Brasil';

function destaque(rows) {
  const f = mk('section', 'feat'); const hd = mk('div'); hd.append(mk('span', 'ey', 'Produto em destaque'), mk('h2', '', 'ILUMI contra o equivalente, item a item'), mk('p', '', S.ver === 'media' ? 'Média de todas as lojas em ' + escopo() + ' para cada item x concorrente. Escolha a região, a cidade ou o cliente no mapa ou nos filtros.' : 'Cada linha é uma loja. Ordem: do mais caro para o mais barato.'));
  const sg = mk('div', 'seg'); [['media', 'Média da região'], ['loja', 'Por loja']].forEach(([v, t]) => { const b = mk('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(S.ver === v)); b.onclick = () => { S.ver = v; S.sel = ''; const nf = destaque(base); f.replaceWith(nf); }; sg.append(b); }); hd.append(sg, legenda(true));
  const base = rows; rows = S.ver === 'media' ? agrupar(rows) : rows;
  const g = mk('div', 'fg2'), l = mk('div', 'plist'), d = mk('article', 'det');
  const ord = [...rows].sort(ORD); const r = ord.find((x) => x.id === S.sel) || ord[0];
  ord.forEach((x) => { const b = mk('button', 'pi'); b.type = 'button'; b.setAttribute('aria-current', String(x === r)); const t = mk('div'); t.append(mk('b', '', x.item), mk('small', '', x.linha + ' x ' + x.concorrente + ' · ' + (x.lojas ? (x.nl > 1 ? 'média de ' + x.nl + ' lojas' : x.loja_ilumi) : x.loja_ilumi)));
    const e = mk('em', '', pct(x.dif_pct)); e.style.background = 'color-mix(in srgb,' + COR[x.situacao] + ' 32%,transparent)'; b.append(thumb(x), t, e); b.onclick = () => { S.sel = x.id; const sc = l.scrollTop; const nf = destaque(base); f.replaceWith(nf); nf.querySelector('.plist').scrollTop = sc; }; l.append(b); });
  if (!r) d.append(mk('p', 'empty', 'Nenhuma comparação com esses filtros.'));
  else {
    const ph = mk('div', 'photo'); ph.style.setProperty('--c', LC[r.linha] || 'var(--g)'); const u = fotoDe(r);
    if (u) { const i = mk('img'); i.src = u; i.alt = 'Foto do produto ILUMI ' + r.item; ph.append(i); } else ph.append(mk('span', 'nf', 'Foto do catálogo ainda não cadastrada'));
    ph.append(mk('span', 'ln', 'Linha ' + r.linha), mk('span', 'cd', 'Cód. ' + (r.codigo || '—')));
    const inf = mk('div', 'info'); const tt = mk('div'); tt.append(mk('h3', '', r.item), mk('div', 'pn', r.produto_ilumi));
    const pr = mk('div', 'prices'); const p1 = mk('div', 'pr me'); p1.append(mk('span', '', 'ILUMI ' + r.linha), mk('strong', '', brl(r.preco_ilumi))); const p2 = mk('div', 'pr'); p2.append(mk('span', '', r.concorrente), mk('strong', '', brl(r.preco_concorrente))); pr.append(p1, p2);
    const dl = mk('div', 'delta'); const bg = mk('strong', '', pct(r.dif_pct)); bg.style.color = COR[r.situacao]; dl.append(bg, mk('span', '', r.situacao + ', ' + (r.dif_rs > 0 ? '+' : '−') + brl(Math.abs(r.dif_rs)) + ' por unidade' + (r.lojas ? (r.nl > 1 ? ' · média de ' + r.nl + ' lojas em ' + escopo() : ' · só 1 loja com este item em ' + escopo()) : '')));
    const m = mk('dl', 'meta'); [['Cliente', r.loja_ilumi + ' · ' + (r.canal || '—')], ['Data da coleta', dataBR(r.data)], ['Local', r.cidade ? r.cidade + '-' + r.uf : '—'], ['Mapa oficial', r.no_mapa ? 'Concorrente do mapa' : 'Fora do mapa oficial'], ['Origem', r.origem || '—'], ['Confiança', r.confianca === 'media' ? 'Média' : r.confianca === 'baixa' ? 'Baixa' : 'Alta'], ['Produto concorrente', r.produto_concorrente, 'w']]
      .forEach(([kk, v, w]) => { const x = mk('div', w || ''); x.append(mk('dt', '', kk), mk('dd', '', v)); m.append(x); });
    if (r.lojas) { m.replaceChildren(); [['Escopo', escopo()], ['Lojas na média', String(r.nl)], ['Faixa entre lojas', r.nl > 1 ? pct(r.lojas[r.nl - 1].dif_pct) + ' a ' + pct(r.lojas[0].dif_pct) : '—'], ['Mapa oficial', r.no_mapa ? 'Concorrente do mapa' : 'Fora do mapa oficial']].forEach(([kk, v]) => { const x = mk('div'); x.append(mk('dt', '', kk), mk('dd', '', v)); m.append(x); });
      const x = mk('div', 'w'); x.append(mk('dt', '', 'Loja a loja')); const t = mk('dd', 'lojas'); r.lojas.forEach((o) => { const b = mk('button', 'lj'); b.type = 'button'; b.title = 'Ver só este cliente'; const e = mk('em', '', pct(o.dif_pct)); e.style.color = COR[o.situacao]; b.append(mk('span', '', o.loja_ilumi + (o.cidade ? ' · ' + o.cidade + '-' + o.uf : '')), mk('span', 'pp', brl(o.preco_ilumi) + ' x ' + brl(o.preco_concorrente)), e); b.onclick = () => { S.ver = 'loja'; go({regiao: o.regiao, uf: o.uf, cidade: o.cidade, cliente: o.loja_ilumi}); }; t.append(b); }); x.append(t); m.append(x); }
    if (S.role === 'gestao' && r.autor) { const x = mk('div', 'w'); x.append(mk('dt', '', 'Enviado por'), mk('dd', '', nomeDe(r.autor))); m.append(x); }
    inf.append(tt, pr, dl, m); d.append(ph, inf);
  }
  g.append(l, d); f.append(hd, g); return f;
}

let estados = null;
function mapaRank(rows) {
  const s = mk('div', 'split'); const c1 = mk('section', 'card'), c2 = mk('section', 'card');
  c1.append(mk('h2', 'h2', 'Quanto a ILUMI está mais cara, por região'), mk('p', 'sub', 'Cor = diferença média da área. Bolinha = cidade com coleta. Toque numa região, estado ou bolinha para descer de nível; use “← Voltar” para subir.'));
  const lg = mk('div', 'legend'); [['var(--ok)', 'ILUMI mais barata'], ['var(--eq)', 'Equivalente (±5%)'], ['var(--bad)', 'ILUMI mais cara'], ['var(--nd)', 'Sem coleta']].forEach(([c, t]) => { const x = mk('span'); const i = mk('i'); i.style.background = c; x.append(i, t); lg.append(x); });
  const mp = mk('div', 'map'); c1.append(lg, mp);
  const pp = pai(); if (pp) { const ov = mk('div', 'mnav'); const b = mk('button', '', '← ' + pp[0]); b.type = 'button'; b.title = 'Voltar um nível'; b.onclick = () => go(pp[1]); ov.append(b); if (pp[0] !== 'Brasil inteiro') { const bb = mk('button', '', 'Brasil'); bb.type = 'button'; bb.title = 'Voltar ao mapa do Brasil inteiro'; bb.onclick = () => go({}); ov.append(bb); } mp.append(ov); }
  const geo = filtrar(todasComp(), true); const f = S.f;
  const lvl = f.uf ? 'uf' : f.regiao ? 'regiao' : 'brasil';
  const nivel = f.cidade ? 'cliente' : lvl === 'uf' ? 'cidade' : lvl === 'regiao' ? 'uf' : 'regiao';
  const grp = (key, vals) => vals.map((v) => ({k: v, ...agg(geo.filter((r) => r[key] === v && (nivel !== 'uf' || r.regiao === f.regiao) && (nivel !== 'cidade' || r.uf === f.uf) && (nivel !== 'cliente' || r.cidade === f.cidade)))}));
  let lista = nivel === 'regiao' ? grp('regiao', REGIOES) : nivel === 'uf' ? grp('uf', UFS.filter((u) => UF_REG[u] === f.regiao)) : nivel === 'cidade' ? grp('cidade', [...new Set(geo.filter((r) => r.uf === f.uf).map((r) => r.cidade))]) : grp('loja_ilumi', [...new Set(geo.filter((r) => r.cidade === f.cidade).map((r) => r.loja_ilumi))]);
  lista.sort((a, b) => (b.dif ?? -1e9) - (a.dif ?? -1e9));
  c2.append(mk('h2', 'h2', nivel === 'regiao' ? 'Regiões do Brasil' : nivel === 'uf' ? 'Estados do ' + f.regiao : nivel === 'cidade' ? 'Cidades de ' + f.uf : 'Clientes de ' + f.cidade), mk('p', 'sub', 'Do mais caro para o mais barato.'));
  if (pp) { const b = mk('button', 'btn rback', '← Voltar para ' + pp[0]); b.type = 'button'; b.onclick = () => go(pp[1]); c2.append(b); }
  const rk = mk('div', 'rank');
  lista.forEach((x) => { const b = mk('button'); b.type = 'button'; const v = mk('strong', '', x.n ? pct(x.dif) : 'sem dados'); v.style.color = x.n ? colorOf(x.dif) : 'var(--mute)';
    b.append(mk('b', '', x.k), v, mk('small', '', x.n ? x.n + ' comparações · mais cara em ' + x.cara + ', mais barata em ' + x.barata : 'sem comparação'));
    b.onclick = () => nivel === 'regiao' ? go({regiao: x.k}) : nivel === 'uf' ? go({regiao: f.regiao, uf: x.k}) : nivel === 'cidade' ? go({regiao: f.regiao, uf: f.uf, cidade: x.k}) : go({...geoAtual(), cliente: x.k}); rk.append(b); });
  c2.append(rk); s.append(c1, c2);
  requestAnimationFrame(() => desenhaMapa(mp, geo, lvl));
  return s;
}
function desenhaMapa(el, geo, lvl) {
  if (!estados || !window.d3) { el.append(mk('p', 'empty', 'Mapa indisponível neste acesso.')); return; }
  const f = S.f, feats = estados.features; const focus = lvl === 'brasil' ? feats : feats.filter((x) => lvl === 'regiao' ? x.properties.regiao === f.regiao : x.properties.uf === f.uf);
  const W = Math.max(280, el.clientWidth), H = Math.round(Math.min(W * (lvl === 'brasil' ? .95 : .8), 540));
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  const proj = d3.geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], {type: 'FeatureCollection', features: focus}), path = d3.geoPath(proj);
  const rg = Object.fromEntries(REGIOES.map((r) => [r, agg(geo.filter((x) => x.regiao === r))])), ug = Object.fromEntries(UFS.map((u) => [u, agg(geo.filter((x) => x.uf === u))]));
  const val = (x) => lvl === 'brasil' ? rg[x.properties.regiao] : ug[x.properties.uf];
  svg.append('g').selectAll('path').data(feats).join('path').attr('d', path).style('fill', (x) => colorOf(val(x).dif)).style('fill-opacity', (x) => !focus.includes(x) ? .15 : val(x).dif == null ? .9 : .65 + Math.min(Math.abs(val(x).dif), 35) / 100)
    .on('click', (e, x) => { const p = x.properties; if (lvl === 'brasil' || p.regiao !== f.regiao) go({regiao: p.regiao}); else go({regiao: p.regiao, uf: p.uf}); })
    .append('title').text((x) => x.properties.nome + ': ' + (ug[x.properties.uf].n ? pct(ug[x.properties.uf].dif) : 'sem coleta'));
  const cid = [...new Map(geo.filter((r) => r.lat != null).map((r) => [r.uf + r.cidade, r])).values()].map((r) => ({...r, ...agg(geo.filter((x) => x.cidade === r.cidade && x.uf === r.uf))}));
  svg.append('g').selectAll('circle').data(cid).join('circle').attr('cx', (c) => proj([c.lon, c.lat])[0]).attr('cy', (c) => proj([c.lon, c.lat])[1]).attr('r', lvl === 'uf' ? 12 : lvl === 'regiao' ? 8 : 6).style('fill', (c) => colorOf(c.dif))
    .on('click', (e, c) => go({regiao: c.regiao, uf: c.uf, cidade: c.cidade})).append('title').text((c) => c.cidade + ': ' + pct(c.dif) + ' em ' + c.n + ' comparações');
  const A = {'Norte': [-60, -4], 'Nordeste': [-40.8, -8.5], 'Centro-Oeste': [-53.5, -15], 'Sudeste': [-45.5, -20.3], 'Sul': [-52, -27.3]}, fs = W < 420 ? 11 : 13;
  const labs = lvl === 'brasil' ? REGIOES.map((r) => ({xy: proj(A[r]), t: r, v: rg[r]})) : lvl === 'regiao' ? focus.map((x) => ({xy: path.centroid(x), t: x.properties.uf, v: ug[x.properties.uf]})) : cid.filter((c) => c.uf === f.uf).map((c) => { const [x, y] = proj([c.lon, c.lat]); return {xy: [x, y - 26], t: c.cidade, v: c}; });
  const lb = svg.append('g').selectAll('g').data(labs).join('g').attr('transform', (d) => 'translate(' + d.xy + ')');
  lb.append('text').attr('text-anchor', 'middle').attr('dy', -2).style('font-size', fs + 'px').style('font-weight', 600).text((d) => d.t);
  lb.append('text').attr('text-anchor', 'middle').attr('dy', fs + 5).style('font-size', (fs + 4) + 'px').style('font-weight', 800).text((d) => d.v.n ? pct(d.v.dif) : '');
}

function tabela(rows) {
  const c = mk('section', 'card'); c.append(mk('h2', 'h2', 'Comparativo detalhado'), mk('p', 'sub', rows.length + ' comparações. Kit Sleek = módulo + placa + suporte somados.'), comoLer('cada linha é um produto ILUMI comparado com o equivalente de um concorrente, na mesma loja. “Mapa oficial” = concorrente que está no mapa de equivalências da ILUMI. Passe o mouse nos títulos das colunas para ver o que significam.'), legenda(false, true));
  const sc = mk('div', 'scroll'), t = mk('table'), th = mk('thead'), hr = mk('tr');
  cols(hr, [['Produto ILUMI', 'Linha, item e descrição do produto ILUMI'], ['Preço ILUMI', 'Preço da etiqueta ILUMI'], ['Concorrente', 'Marca e linha do concorrente equivalente'], ['Preço conc.', 'Preço da etiqueta do concorrente'], ['Diferença', '(ILUMI ÷ concorrente − 1) × 100'], ['Cliente', 'Loja onde os dois preços foram coletados'], ['Data', 'Dia da coleta']]); th.append(hr); const tb = mk('tbody');
  [...rows].sort((a, b) => String(a.loja_ilumi).localeCompare(b.loja_ilumi) || a.linha.localeCompare(b.linha) || ORD(a, b)).forEach((r) => {
    const tr = mk('tr'); const pd = mk('div', 'prod'), tx = mk('div'), tg = mk('span', 'tag', r.linha); tg.style.setProperty('--c', LC[r.linha]); tx.append(tg, r.item, mk('div', 'note', r.produto_ilumi)); pd.append(thumb(r), tx);
    const cc = mk('div', '', r.concorrente); cc.append(mk('div', 'note', (r.no_mapa ? 'mapa oficial · ' : 'fora do mapa · ') + r.produto_concorrente));
    const td = (x, cl) => { const d = mk('td', cl); if (x instanceof Node) d.append(x); else d.textContent = x; return d; };
    tr.append(td(pd), td(brl(r.preco_ilumi), 'n'), td(cc), td(brl(r.preco_concorrente), 'n'), td(pill(pct(r.dif_pct), COR[r.situacao]), 'n'), td(r.loja_ilumi + (r.cidade ? ' · ' + r.cidade + '-' + r.uf : '')), td(dataBR(r.data), 'n')); tb.append(tr); });
  t.append(th, tb); sc.append(t); c.append(sc); return c;
}

// ---------- clientes e PDF ----------
function clientes(app) {
  const h = mk('div', 'head'); const hl = mk('div'); hl.append(mk('h1', '', S.role === 'gestao' ? 'Clientes' : 'Meus clientes'), mk('p', '', 'Cada cliente com a média das comparações. Gere o PDF do shopping de preços de um cliente por vez.')); h.append(hl); app.append(h, filtros()); { const vb = voltarBar(); if (vb) app.append(vb); } app.append(comoLer('a faixa colorida à esquerda de cada cartão mostra a situação média do cliente. Cinza = ainda sem comparação válida.'), legenda(false));
  const comp = filtrar(todasComp()); const g = mk('div', 'clis');
  const cl = todosClientes().filter((c) => (!S.f.canais.length || S.f.canais.includes(c.canal)) && (!S.f.regiao || c.regiao === S.f.regiao) && (!S.f.uf || c.uf === S.f.uf));
  if (!cl.length) g.append(mk('p', 'empty', 'Nenhum cliente ainda.'));
  cl.sort((a, b) => String(b.data).localeCompare(String(a.data))).forEach((c) => { const rs = comp.filter((r) => r.loja_ilumi === c.loja), a = agg(rs); const d = mk('div', 'cli'); d.style.setProperty('--s', colorOf(a.dif));
    d.append(mk('b', '', c.loja), mk('span', '', (c.canal || '—') + ' · ' + (c.cidade ? c.cidade + '-' + c.uf : 'cidade a informar') + ' · ' + dataBR(c.data)), mk('span', '', a.n ? a.n + ' comparações · média ' + pct(a.dif) : 'sem comparação válida'));
    if (S.role === 'gestao' && c.autor) d.append(mk('span', '', 'Enviado por ' + (nomeDe(c.autor))));
    const row = mk('div', 'row'); const v = mk('button', 'btn', 'Ver no painel'); v.type = 'button'; v.onclick = () => { S.de = 'clientes'; S.f.cliente = c.loja; S.aba = 'visao'; marca(); render(); window.scrollTo({top: 0}); };
    const p = mk('button', 'btn pri', 'Gerar PDF'); p.type = 'button'; p.disabled = !a.n; if (!pode('pdf')) p.hidden = true; p.onclick = () => pdf(c, rs); row.append(v, p); d.append(row); g.append(d); });
  app.append(g);
}
async function pdf(c, rs) {
  if (!window.jspdf) return toast('O gerador de PDF não carregou. Recarregue a página.');
  const {jsPDF} = window.jspdf; const doc = new jsPDF({unit: 'pt', format: 'a4'}); const T0 = doc.text.bind(doc); doc.text = (t, ...a) => T0(typeof t === 'string' ? t.replace(/\u2212/g, '-') : Array.isArray(t) ? t.map((x) => String(x).replace(/\u2212/g, '-')) : t, ...a); const W = doc.internal.pageSize.getWidth(); const a = agg(rs);
  doc.setFillColor(4, 80, 43); doc.rect(0, 0, W, 86, 'F'); doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(24); doc.text('ILUMI', 40, 50);
  doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.text('Shopping de Preços', 40, 68); doc.setFontSize(15); doc.setFont('helvetica', 'bold'); doc.text(c.loja, W - 40, 46, {align: 'right'});
  doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.text((c.canal || '') + ' · ' + (c.cidade ? c.cidade + '-' + c.uf : '') + ' · ' + dataBR(c.data), W - 40, 64, {align: 'right'});
  doc.setTextColor(13, 26, 18); doc.setFontSize(12); doc.text('Diferença média', 40, 122); doc.text('Comparações', 220, 122); doc.text('ILUMI mais cara / mais barata', 360, 122);
  doc.setFontSize(26); doc.setFont('helvetica', 'bold'); const cr = a.dif > 5 ? [229, 72, 77] : a.dif < -5 ? [30, 158, 90] : [232, 155, 43]; doc.setTextColor(...cr); doc.text(pct(a.dif), 40, 152); doc.setTextColor(13, 26, 18); doc.text(String(a.n), 220, 152); doc.text(a.cara + ' / ' + a.barata, 360, 152);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(95, 108, 99); doc.text('Diferença % = (preço ILUMI ÷ preço do concorrente − 1) × 100. Positivo: ILUMI mais cara. ±5% = equivalente.', 40, 176);
  doc.autoTable({startY: 192, head: [['Linha', 'Item', 'ILUMI', 'Concorrente', 'Preço conc.', 'Dif. %', 'Mapa']], body: [...rs].sort((x, y) => x.linha.localeCompare(y.linha) || ORD(x, y)).map((r) => [r.linha, r.item, brl(r.preco_ilumi), r.concorrente, brl(r.preco_concorrente), pct(r.dif_pct), r.no_mapa ? 'sim' : 'não']),
    styles: {fontSize: 8.5, cellPadding: 4}, headStyles: {fillColor: [4, 80, 43]}, columnStyles: {2: {halign: 'right'}, 4: {halign: 'right'}, 5: {halign: 'right', fontStyle: 'bold'}},
    didParseCell: (d) => { if (d.section === 'body' && d.column.index === 5) { const v = rs.length && num(d.cell.raw); d.cell.styles.textColor = v > 5 ? [229, 72, 77] : v < -5 ? [30, 158, 90] : [180, 120, 20]; } }});
  const n = doc.internal.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(120); doc.text('ILUMI Inteligência de Mercado · gerado em ' + dataBR(hoje()) + ' · página ' + i + ' de ' + n, 40, doc.internal.pageSize.getHeight() - 24); }
  const blob = doc.output('blob'); const nome = 'Shopping_Precos_' + c.loja.replace(/[^\wÀ-ú]+/g, '_') + '_' + (c.data || hoje()).slice(0, 10) + '.pdf';
  if (!downloads) { const u = URL.createObjectURL(blob); const w = window.open(u, '_blank'); if (!w) { const a = document.createElement('a'); a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove(); } toast('O PDF abriu numa nova aba. Salve por lá.'); return; }
  try { await downloads.save({filename: nome, data: blob}); } catch (e) { if (e && e.code !== 'declined') toast('Não foi possível baixar o PDF (' + (e.code || 'erro') + ').'); }
}

// ---------- envios da equipe (gestão) ----------
function envios(app) {
  const h = mk('div', 'head'); const hl = mk('div'); hl.append(mk('h1', '', 'Envios da equipe'), mk('p', '', 'Cada visita enviada pelos vendedores entra aqui e no painel na hora.')); h.append(hl); app.append(h, comoLer('Fotos = imagens enviadas; Leituras = etiquetas de preço que o Claude leu; Comparações = pares ILUMI x concorrente formados; Média = diferença média da visita.'), legenda(false));
  const c = mk('section', 'card'); const sc = mk('div', 'scroll'), t = mk('table'), hr = mk('tr'); cols(hr, [['Data', 'Dia da visita'], ['Vendedor', 'Quem enviou'], ['Cliente', 'Loja visitada'], ['Tipo', 'Varejo, Home center ou Elétrica especializada'], ['Cidade'], ['Fotos', 'Fotos de gôndola enviadas'], ['Leituras', 'Etiquetas de preço lidas nas fotos'], ['Comparações', 'Pares ILUMI x concorrente equivalente'], ['Média', 'Diferença média da visita']]); const th = mk('thead'); th.append(hr); const tb = mk('tbody');
  if (!S.visitas.length) { const tr = mk('tr'), td = mk('td', 'empty', 'Nenhum envio ainda. Quando um vendedor enviar uma visita, ela aparece aqui.'); td.colSpan = 9; tr.append(td); tb.append(tr); }
  [...S.visitas].sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm))).forEach((v) => { const a = agg(v.comparacoes || []); const tr = mk('tr');
    [dataBR(v.data), nomeDe(v.autor), v.cliente, v.canal, (v.cidade || '—') + '-' + (v.uf || ''), String((v.fotos || []).length), String((v.leituras || []).length), String(a.n)].forEach((x, i) => tr.append(mk('td', i > 4 ? 'n' : '', x)));
    const td = mk('td', 'n'); td.append(pill(pct(a.dif), colorOf(a.dif))); tr.append(td); tb.append(tr); });
  t.append(th, tb); sc.append(t); c.append(sc); app.append(c);
}

// ---------- nova visita (vendedor) ----------
const RASC = 'ilumi-sistema-rascunho';
function novoRascunho() { return {vid: uid(), cliente: '', canal: '', cidade: '', uf: '', data: hoje(), leituras: []}; }
function salvaRasc() { try { localStorage.setItem(RASC, JSON.stringify(S.draft)); } catch (_) {} }
function prompt() {
  return `Você lê fotos de gôndola de lojas de material elétrico no Brasil: etiquetas de preço de tomadas, interruptores e placas.
Liste TODAS as etiquetas de preço legíveis, uma entrada por etiqueta. Pode haver produtos ILUMI (linhas Stylus, i9, Lev, Slim, Safira, Vivaz) e de concorrentes.
- Leia etiqueta por etiqueta; não troque preços entre etiquetas vizinhas. Centavos costumam vir menores.
- Marca e linha estão no texto da etiqueta (ex.: "CONJ. TOMADA 2P+T 10A ARIA BRANCO" = Tramontina Aria). Se não estiver, use a embalagem logo acima.
- CONJ. = conjunto; INT./INTER. = interruptor; TOM. = tomada; SIMP. = simples; PAR. = paralelo; 2 SEÇÕES = 2 interruptores; CEGA = placa cega. Tomada dupla = 2 tomadas; tripla = 3.
Campos: marca; linha (sem a cor); cor ("" se não aparece); produto (texto da etiqueta, com código); categoria (exatamente um de: ${ITENS.map((c) => '"' + c + '"').join(', ')}); conjunto (true se placa + módulo ou placa cega); preco (à vista, número com ponto; em "de/por" use o "por"); confianca ("alta" ou "baixa").
Não invente preços. Sem etiquetas legíveis, devolva lista vazia.
Responda só com JSON: {"itens":[{"marca":"","linha":"","cor":"","produto":"","categoria":"","conjunto":true,"preco":0,"confianca":"alta"}]}`;
}
async function jpeg(file) {
  let img; try { img = await createImageBitmap(file); } catch (_) { img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('formato')); i.src = URL.createObjectURL(file); }); }
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, 1800 / Math.max(w, h)); const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); return await new Promise((r) => c.toBlob(r, 'image/jpeg', .86));
}
let lendo = 0;
async function fila() {
  while (lendo < 2) { const p = S.fotos.find((x) => x.st === 'fila'); if (!p) break; p.st = 'lendo'; lendo++; ler(p).finally(() => { lendo--; if (S.aba === 'nova') suave(); fila(); }); }
  if (S.aba === 'nova') suave();
}
async function ler(p) {
  try { p.blob = await jpeg(p.file); p.url = URL.createObjectURL(p.blob); } catch (_) { p.st = 'erro'; p.msg = 'formato não abre'; return; }
  if (!sample) { p.st = 'erro'; p.msg = 'leitura automática indisponível nesta conta: digite à mão'; return; }
  try { const out = await sample.json(prompt(), {images: [p.blob], modelTier: 'complex'}); const it = Array.isArray(out?.itens) ? out.itens : [];
    S.draft.leituras = S.draft.leituras.filter((r) => r.foto !== p.id);
    it.forEach((x) => S.draft.leituras.push({id: uid(), foto: p.id, fotoNome: p.file.name, marca: String(x.marca || '').trim(), linha: String(x.linha || '').trim(), cor: String(x.cor || '').trim(), produto: String(x.produto || '').trim(), categoria: ITENS.includes(x.categoria) ? x.categoria : 'Outros', conjunto: x.conjunto !== false, preco: num(x.preco), confianca: x.confianca === 'baixa' ? 'baixa' : 'alta'}));
    p.st = 'ok'; p.msg = it.length + ' etiqueta' + (it.length === 1 ? '' : 's'); salvaRasc();
  } catch (e) { p.st = 'erro'; p.msg = e?.code === 'rate_limited' ? 'limite de uso da conta atingido: espere ou digite à mão' : e?.code === 'not_granted' ? 'você não autorizou o Claude a ler: digite à mão' : 'não leu (' + (e?.code || 'erro') + '), tente de novo'; if (e?.code === 'rate_limited') S.semLeitura = 'O limite de uso desta conta foi atingido (comum na conta gratuita). Espere algumas horas ou digite os preços à mão.'; if (e?.code === 'not_granted') S.semLeitura = 'O pedido de permissão para o Claude ler as fotos foi recusado. Recarregue a página e aceite, ou digite à mão.'; }
}
function novaVisita(app) {
  const D = S.draft; const h = mk('div', 'head'); const hl = mk('div'); hl.append(mk('h1', '', 'Nova visita'), mk('p', '', 'Preencha o cliente, envie as fotos da gôndola, confira os preços lidos e envie. Só você e a gestão veem o que você envia.')); h.append(hl); app.append(h);
  if (!sample || !assets || S.semLeitura) { const a = mk('section', 'card aviso'); a.append(mk('b', '', 'Atenção nesta conta'), mk('p', '', [!sample ? 'O Claude não está liberado para ler as fotos nesta conta, então digite os preços com o botão “Adicionar etiqueta à mão”.' : S.semLeitura || '', !assets ? 'As fotos não podem ser guardadas por esta conta: a visita vai só com os preços.' : ''].filter(Boolean).join(' '))); app.append(a); }
  const w = mk('div', 'steps');
  // 1 cliente
  const c1 = mk('section', 'card'); c1.append(mk('h2', 'h2', '1. Cliente')); const fm = mk('div', 'form');
  const campo = (lab, el) => { const l = mk('label', '', lab); l.append(el); fm.append(l); return el; };
  const ci = campo('Nome da loja', mk('input')); ci.id = 'v-cliente'; ci.value = D.cliente; ci.placeholder = 'Ex.: Casa Silvestre'; ci.oninput = () => { D.cliente = ci.value.trim(); salvaRasc(); };
  const cs = campo('Tipo de cliente', mk('select')); cs.id = 'v-canal'; ['', ...CANAIS].forEach((v) => { const o = mk('option', '', v || 'Escolha'); o.value = v; cs.append(o); }); cs.value = D.canal; cs.onchange = () => { D.canal = cs.value; salvaRasc(); };
  const cc = campo('Cidade', mk('input')); cc.id = 'v-cidade'; cc.value = D.cidade; cc.placeholder = 'Ex.: Aracaju'; cc.oninput = () => { D.cidade = cc.value.trim(); salvaRasc(); };
  const cu = campo('Estado', mk('select')); cu.id = 'v-uf'; ['', ...UFS].forEach((v) => { const o = mk('option', '', v || 'UF'); o.value = v; cu.append(o); }); cu.value = D.uf; cu.onchange = () => { D.uf = cu.value; salvaRasc(); };
  const cd = campo('Data da visita', mk('input')); cd.id = 'v-data'; cd.type = 'date'; cd.value = D.data; cd.onchange = () => { D.data = cd.value; salvaRasc(); };
  c1.append(fm);
  // 2 fotos
  const c2 = mk('section', 'card'); c2.append(mk('h2', 'h2', '2. Fotos da gôndola'), mk('p', 'sub', 'Envie de uma vez as fotos da ILUMI e dos concorrentes. O Claude lê as etiquetas; nada é inventado.'));
  const inp = mk('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.id = 'v-fotos'; inp.hidden = true;
  inp.onchange = () => { [...inp.files].forEach((f) => S.fotos.push({id: uid(), file: f, st: 'fila', msg: 'na fila'})); inp.value = ''; fila(); };
  const dr = mk('button', 'drop'); dr.type = 'button'; dr.append(mk('b', '', 'Adicionar fotos'), mk('span', 'note', 'Câmera ou galeria, várias de uma vez')); dr.onclick = () => inp.click();
  const th = mk('div', 'thumbs'); S.fotos.forEach((p) => { const t = mk('div', 'tb'); if (p.url) { const i = mk('img'); i.src = p.url; i.alt = ''; t.append(i); } const s = mk('span', p.st === 'erro' ? 'err' : '', p.st === 'lendo' ? 'lendo…' : p.msg); t.append(s);
    const x = mk('button', '', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Remover foto'); x.onclick = () => { S.fotos = S.fotos.filter((q) => q !== p); D.leituras = D.leituras.filter((r) => r.foto !== p.id); salvaRasc(); render(); }; t.append(x);
    if (p.st === 'erro') { s.style.cursor = 'pointer'; s.onclick = () => { p.st = 'fila'; fila(); }; } th.append(t); });
  c2.append(inp, dr, th);
  // 3 etiquetas
  const c3 = mk('section', 'card'); c3.append(mk('h2', 'h2', '3. Confira os preços lidos'), mk('p', 'sub', D.leituras.length ? D.leituras.length + ' etiquetas. Corrija o que estiver errado; apague o que não for etiqueta.' : 'As etiquetas aparecem aqui conforme as fotos são lidas.'));
  if (D.leituras.length) { const sc = mk('div', 'scroll'), t = mk('table', 'et'), hr = mk('tr'); ['Marca', 'Linha', 'Item', 'Preço', '', ''].forEach((x) => hr.append(mk('th', '', x))); const thd = mk('thead'); thd.append(hr); const tb = mk('tbody');
    D.leituras.forEach((r) => { const tr = mk('tr'); const inpt = (k, wd) => { const i = mk('input'); i.value = r[k] ?? ''; i.style.minWidth = wd; i.onchange = () => { r[k] = k === 'preco' ? num(i.value) : i.value.trim(); salvaRasc(); }; const td = mk('td'); td.append(i); return td; };
      const sel = mk('select'); ITENS.forEach((v) => { const o = mk('option', '', v); o.value = v; sel.append(o); }); sel.value = r.categoria; sel.style.minWidth = '220px'; sel.onchange = () => { r.categoria = sel.value; salvaRasc(); }; const tds = mk('td'); tds.append(sel);
      const cf = mk('td'); if (r.confianca === 'baixa') cf.append(pill('conferir', 'var(--eq)'));
      const dl = mk('td'); const b = mk('button', 'btn', 'Apagar'); b.type = 'button'; b.style.minHeight = '34px'; b.onclick = () => { D.leituras = D.leituras.filter((x) => x !== r); salvaRasc(); render(); }; dl.append(b);
      tr.append(inpt('marca', '110px'), inpt('linha', '110px'), tds, inpt('preco', '80px'), cf, dl); tb.append(tr); });
    t.append(thd, tb); sc.append(t); c3.append(sc); }
  const add = mk('button', 'btn', 'Adicionar etiqueta à mão'); add.type = 'button'; add.style.marginTop = '10px'; add.onclick = () => { D.leituras.unshift({id: uid(), foto: 'manual', marca: '', linha: '', cor: '', produto: 'digitado', categoria: ITENS[0], conjunto: true, preco: null, confianca: 'alta'}); salvaRasc(); render(); }; c3.append(add);
  // 4 enviar
  const c4 = mk('section', 'card'); const prev = comparar(D.leituras, {...D, vid: D.vid}); const a = agg(prev);
  c4.append(mk('h2', 'h2', '4. Enviar'), mk('p', 'sub', prev.length ? prev.length + ' comparações ILUMI x concorrente nesta visita, média ' + pct(a.dif) + '. Ao enviar, entram no seu painel e no da gestão.' : 'Ainda sem comparação: precisa de pelo menos um conjunto ILUMI e um do concorrente no mesmo item.'));
  const pend = S.fotos.some((p) => p.st === 'fila' || p.st === 'lendo');
  const env = mk('button', 'btn pri', pend ? 'Aguarde a leitura das fotos…' : 'Enviar visita'); env.type = 'button'; env.disabled = pend || !D.leituras.length; env.onclick = () => enviar(env);
  const lim = mk('button', 'btn', 'Descartar e começar outra'); lim.type = 'button'; lim.onclick = () => { S.draft = novoRascunho(); S.fotos = []; salvaRasc(); render(); };
  const r = mk('div'); r.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap'; r.append(env, lim); c4.append(r);
  w.append(c1, c2, c3, c4); app.append(w);
}
async function enviar(btn) {
  const D = S.draft;
  if (!D.cliente) return toast('Digite o nome da loja.'); if (!D.canal) return toast('Escolha o tipo de cliente.'); if (!D.cidade || !D.uf) return toast('Informe cidade e estado.');
  btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    let lat = null, lon = null;
    if (sample) { try { const g = await sample.json('Coordenadas do centro da cidade de ' + D.cidade + ', ' + D.uf + ', Brasil. Responda só JSON {"lat":0,"lon":0}. Se não souber, {"lat":null,"lon":null}.', {modelTier: 'quick'}); if (typeof g?.lat === 'number' && typeof g?.lon === 'number' && Math.abs(g.lat) < 35 && g.lon < -30 && g.lon > -75) { lat = g.lat; lon = g.lon; } } catch (_) {} }
    const fotos = [];
    if (assets) for (const p of S.fotos.filter((x) => x.blob)) { try { const up = await assets.upload(p.blob); fotos.push({id: up.id, nome: p.file.name, ref: p.id}); } catch (_) {} }
    const meta = {...D, regiao: UF_REG[D.uf], lat, lon};
    const doc = {autor: S.me.id, cliente: D.cliente, canal: D.canal, cidade: D.cidade, uf: D.uf, regiao: UF_REG[D.uf], lat, lon, data: D.data, criadoEm: new Date().toISOString(), fotos,
      leituras: D.leituras.map((r) => ({...r, foto: fotos.find((f) => f.ref === r.foto)?.id || r.foto})), comparacoes: comparar(D.leituras, meta)};
    await db.doc('envios/' + S.me.id).set({autor: S.me.id, atualizadoEm: doc.criadoEm});
    await db.doc('envios/' + S.me.id + '/visitas/' + D.vid).set(doc);
    S.draft = novoRascunho(); S.fotos = []; salvaRasc(); toast('Visita enviada: ' + doc.comparacoes.length + ' comparações.'); S.f.cliente = doc.cliente; S.aba = 'visao'; render();
  } catch (e) { btn.disabled = false; btn.textContent = 'Enviar visita'; toast('Não foi possível enviar (' + (e?.code || 'erro') + '). Seu rascunho continua salvo.'); }
}

// ---------- carregamento ----------
// ---------- modo teste: sem conta e fora do claude.ai, os dados ficam só neste navegador ----------
function dbLocal() {
  const K = 'ilumi-teste-db', ouv = new Set();
  const ler = () => { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (_) { return {}; } };
  const grava = (m) => { try { localStorage.setItem(K, JSON.stringify(m)); } catch (_) { toast('O navegador não deixou salvar (modo anônimo?). Os dados somem ao fechar.'); } MEM = m; ouv.forEach((f) => f()); };
  let MEM = ler();
  const snap = (p) => ({exists: p in MEM, id: p.split('/').pop(), data: () => MEM[p]});
  const doc = (p) => ({get: async () => snap(p), set: async (d) => { grava({...MEM, [p]: JSON.parse(JSON.stringify(d))}); }, update: async (d) => { if (!(p in MEM)) throw {code: 'not_found'}; grava({...MEM, [p]: {...MEM[p], ...d}}); }, delete: async () => { const m = {...MEM}; delete m[p]; grava(m); },
    onSnapshot: (cb) => { const f = () => cb(snap(p)); ouv.add(f); setTimeout(f, 0); return () => ouv.delete(f); }});
  const col = (c) => ({doc: (k) => doc(c + '/' + k), onSnapshot: (cb) => { const f = () => cb({docs: Object.keys(MEM).filter((p) => p.startsWith(c + '/') && !p.slice(c.length + 1).includes('/')).map(snap)}); ouv.add(f); setTimeout(f, 0); return () => ouv.delete(f); }});
  return {doc, collection: col};
}

async function iniciar() {
  try { S.draft = JSON.parse(localStorage.getItem(RASC) || 'null'); } catch (_) {} if (!S.draft?.vid) S.draft = novoRascunho();
  fetch('estados.json').then((r) => r.json()).then((j) => { estados = j; if (S.aba === 'visao') render(); }).catch(() => {});
  fetch('fotos.json').then((r) => { if (!r.ok) throw r.status; return r.json(); }).then((j) => { FOTOS = j || {}; if (S.role !== 'carregando') render(); }).catch(() => { AVISOS.push(['Fotos do catálogo', 'A lista de fotos dos produtos ILUMI não carregou (rede ou página aberta fora do claude.ai). Os números continuam certos; só as fotos ficam de fora.']); });
  const use = (n) => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  [user, db, sample, assets, downloads] = await Promise.all(['user', 'db', 'sample', 'assets', 'downloads'].map(use));
  if (!user || !db) { S.teste = true; db = dbLocal(); S.me = {id: 'teste', name: 'Modo teste'}; S.role = 'vendedor'; S.entrou = true; S.aba = 'nova'; render();
    db.collection('envios/teste/visitas').onSnapshot((vs) => { S.visitas = vs.docs.map((x) => ({id: x.id, ...x.data()})); if (S.aba !== 'nova') render(); }); return;
  }
  if (false) { S.role = 'leitura'; const app = $('#app'); app.replaceChildren();
    const fora = !window.claude?.use; gate(app, fora ? 'Abra pelo link do claude.ai' : 'Entre no claude.ai para usar o sistema', fora ? 'Esta página foi aberta fora do claude.ai (arquivo baixado ou link copiado). Os dados, as fotos e o login ficam no claude.ai.' : 'Você precisa estar logado no claude.ai, em qualquer plano, inclusive o gratuito. Faça login e abra o link de novo.'); app.append(painelRecursos()); return; }
  S.me = await user.me(); const w = await user.can('data.write');
  S.entrou = true; // login e senha desligados por enquanto (pedido do Gabriel, 2026-12-11); entrada() e sair() continuam no código
  
  S.role = S.me.canEdit || S.me.isOwner ? 'gestao' : (w === false || !S.me.id) ? 'leitura' : 'vendedor';
  const h = (location.hash || '').slice(1); S.aba = (ABAS[S.role] || []).some(([k]) => k === h) ? h : (S.role === 'leitura' ? 'visao' : 'nova');
  render();
  const timer = setTimeout(() => toast('Os dados ainda não chegaram. Verifique a conexão.'), 10000);
  if (S.role === 'gestao') {
    db.doc('base/historico').onSnapshot((s) => { clearTimeout(timer); const d = s.exists ? s.data() : {}; S.base = {comp: d.comparativo || [], lojas: d.lojas || []}; if (S.aba !== 'nova') render(); }, () => clearTimeout(timer));
    const subs = new Map();
    db.collection('envios').onSnapshot((s) => { s.docs.forEach((d) => { if (subs.has(d.id)) return;
      subs.set(d.id, db.collection('envios/' + d.id + '/visitas').onSnapshot((vs) => { S.visitas = S.visitas.filter((v) => v.autor !== d.id).concat(vs.docs.map((x) => ({id: x.id, ...x.data()}))); nomes(); if (S.aba !== 'nova') render(); })); }); });
    db.collection('cadastro').onSnapshot((cs) => { S.cadastro = cs.docs.map((x) => ({id: x.id, ...x.data()})); if (S.aba === 'config' || S.aba === 'envios') suave(); }, () => {});
    db.collection('envios').onSnapshot((es) => { S.equipe = es.docs.map((x) => ({id: x.id, ...x.data()})); if (S.aba === 'config') suave(); }, () => {});
  } else if (S.role === 'vendedor') {
    db.doc('acessos/' + S.me.id).onSnapshot((a) => { S.acesso2 = a.exists ? a.data() : null; if (S.acesso2 && !abas().some(([k]) => k === S.aba)) S.aba = abas()[0]?.[0] || 'visao'; render(); }, () => { S.acesso2 = null; render(); });
    presenca();
    db.collection('envios/' + S.me.id + '/visitas').onSnapshot((vs) => { clearTimeout(timer); S.visitas = vs.docs.map((x) => ({id: x.id, ...x.data()})); if (S.aba !== 'nova') render(); }, () => clearTimeout(timer));
  }
}
async function nomes() { const ids = [...new Set(S.visitas.map((v) => v.autor))].filter((i) => i && !S.nomes[i]); if (!ids.length || !user) return; try { const ps = await user.profiles(ids); Object.values(ps || {}).forEach((p) => { if (p && p.id) S.nomes[p.id] = p.name || 'vendedor'; }); if (S.aba !== 'nova') render(); } catch (_) {} }
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if ((ABAS[S.role] || []).some(([k]) => k === h) && h !== S.aba) { S.aba = h; render(); } });
iniciar();
}
