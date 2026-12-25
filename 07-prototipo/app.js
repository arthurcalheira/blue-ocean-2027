// Protótipo clicável, sem servidor: o estado vive só na memória da página.
const TOTAL = 19;
const VOTOS = [14, 11, 9];
const DIA_RESULTADO = '2027-01-11';
const PRAZOS = ['2027-01-21', '2027-01-28', '2027-02-04'];

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const maisDias = (iso, n) => {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

let idioma = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'pt';
let e; // estado
const T = () => TEXTOS[idioma];
const data = (iso, longa) => new Intl.DateTimeFormat(T().locale, {
  timeZone: 'UTC', day: 'numeric', month: longa ? 'long' : 'short', ...(longa ? { weekday: 'long' } : {}),
}).format(new Date(iso + 'T12:00:00Z')).replace('.', '');

function novoEstado() {
  return {
    momento: 0,
    combinado: false,
    acoes: PRAZOS.map((prazo, i) => ({ quem: [1, 0, 1][i], prazo, feita: null, nota: '' })),
    eventos: [{ tipo: 'resultado', dia: DIA_RESULTADO }],
    conversa: [],   // mensagens dos lembretes, guardadas por chave para trocar de idioma
    fase: null,     // pergunta | prazo | espera | conta | fim
    atual: null,
    hoje: DIA_RESULTADO,
  };
}

const proximaAcao = () => {
  const abertas = e.acoes.map((a, i) => ({ ...a, i })).filter((a) => !a.feita);
  abertas.sort((a, b) => a.prazo.localeCompare(b.prazo));
  return abertas.length ? abertas[0].i : null;
};

function combinar() {
  if (e.combinado) return;
  e.combinado = true;
  e.eventos.push({ tipo: 'plano', dia: DIA_RESULTADO });
}

function abrirLembrete() {
  const i = proximaAcao();
  if (i === null) return;
  e.atual = i;
  // Ações com o mesmo prazo ou já vencidas nunca fazem o calendário voltar.
  e.hoje = e.acoes[i].prazo > e.hoje ? e.acoes[i].prazo : e.hoje;
  e.fase = 'pergunta';
  e.conversa.push({ k: 'dia', dia: e.hoje }, { k: 'lembrete', i, quem: e.acoes[i].quem });
}

function irPara(m) {
  if (m >= 2) combinar();
  if (m === 2 && (!e.fase || e.fase === 'fim')) abrirLembrete();
  e.momento = m;
  desenhar(true);
}

/* ---------- partes ---------- */

const botao = (acao, texto, classe = 'principal', extra = '') =>
  `<button type="button" class="${classe}" data-acao="${acao}" ${extra}>${esc(texto)}</button>`;
const dela = (html) => `<div class="fala">${html}</div>`;
const minha = (texto) => `<div class="fala minha">${esc(texto)}</div>`;
const dia = (iso) => `<div class="dia">${esc(data(iso, true))}</div>`;

function comprovante(i, novo) {
  const t = T(), a = e.acoes[i];
  const linha = (r, v) => `<div><dt>${esc(r)}</dt><dd>${esc(v)}</dd></div>`;
  return `<article class="comprovante${novo ? ' novo' : ''}">
    <h3>${esc(t.comprovante)}</h3>
    <dl>${linha(t.cAcao, t.acoes[i][0])}${linha(t.cQuem, t.pessoas[a.quem])}
    <div class="par">${linha(t.cPrazo, data(a.prazo))}${linha(t.cFeito, data(a.feita))}</div>
    ${linha(t.cMudou, a.nota)}</dl></article>`;
}

function cabecalhoConversa() {
  const t = T();
  return `<header class="topo conversa-topo"><span class="selo" aria-hidden="true"></span>
    <div><h1 tabindex="-1">${esc(t.assistente)}</h1><p>${esc(t.empresa)}</p></div></header>`;
}

function telaResultado() {
  const t = T();
  const barras = t.temas.map((tema, i) => `<li><span class="tema">${esc(tema)}</span>
    <span class="barra" aria-hidden="true"><i style="width:${VOTOS[i] / TOTAL * 100}%"></i></span>
    <span class="conta">${esc(t.de(VOTOS[i], TOTAL))}</span></li>`).join('');
  return `${cabecalhoConversa()}<div class="rolagem conversa">
    ${dia(DIA_RESULTADO)}${dela(esc(t.ola))}
    ${dela(`<p>${esc(t.pesa)}</p><ul class="temas">${barras}</ul><p class="nota">${esc(t.grupo)}</p>`)}
    ${dela(esc(t.preparei))}</div>
    <div class="rodape">${botao('ir:1', t.verPlano)}</div>`;
}

function telaPlano() {
  const t = T(), feitas = e.acoes.filter((a) => a.feita).length;
  const cartoes = e.acoes.map((a, i) => {
    const [titulo, como] = t.acoes[i];
    if (a.feita) return `<li class="acao feita"><h2>${esc(titulo)}</h2><p class="marca">${esc(t.feitoEm(data(a.feita)))}</p></li>`;
    const pessoas = t.pessoas.map((p, n) => `<option value="${n}" ${n === a.quem ? 'selected' : ''}>${esc(p)}</option>`).join('');
    const base = e.hoje > DIA_RESULTADO ? e.hoje : DIA_RESULTADO;
    const dias = [...new Set([a.prazo, ...[3, 7, 10, 14, 17, 21, 24, 31].map((n) => maisDias(base, n))])].sort();
    const prazos = dias.map((d) => `<option value="${d}" ${d === a.prazo ? 'selected' : ''}>${esc(data(d))}</option>`).join('');
    return `<li class="acao"><h2>${esc(titulo)}</h2><p>${esc(como)}</p>
      <p class="nota">${esc(t.porque(VOTOS[i], TOTAL, t.temasFrase[i]))}</p>
      <div class="campos"><label>${esc(t.quem)}<select data-campo="quem" data-i="${i}">${pessoas}</select></label>
      <label>${esc(t.prazo)}<select data-campo="prazo" data-i="${i}">${prazos}</select></label></div></li>`;
  }).join('');
  const acaoFinal = !e.combinado ? botao('combinar', t.combinar)
    : feitas < 3 ? botao('ir:2', t.irLembrete) : botao('ir:3', t.verRegistro);
  return `<header class="topo"><h1 tabindex="-1">${esc(t.planoTitulo)}</h1>
    <p>${esc(e.combinado ? t.planoAndamento(feitas) : t.planoIntro)}</p></header>
    <div class="rolagem"><ol class="acoes">${cartoes}</ol></div>
    <div class="rodape">${acaoFinal}</div>`;
}

function mensagem(m, ultima) {
  const t = T();
  switch (m.k) {
    case 'dia': return dia(m.dia);
    case 'lembrete': return dela(esc(t.lembrete(t.acoes[m.i][0], t.pessoas[m.quem])));
    case 'eu': return minha(t[m.t]);
    case 'euDias': return minha(t.dias(m.n));
    case 'nota': return minha(m.nota);
    case 'passo': return dela(esc(t.passos[m.i]));
    case 'combinado': return dela(esc(t.combinado(data(m.dia))));
    case 'comprovante': return comprovante(m.i, ultima) + dela(esc(t.guardado));
    case 'proximo': return dela(esc(t.proximo(t.acoes[m.i][0], data(m.dia))));
    default: return dela(esc(t[m.k]));
  }
}

function telaLembrete() {
  const t = T(), corte = e.conversa.map((m) => m.k).lastIndexOf('comprovante');
  const falas = e.conversa.map((m, n) => mensagem(m, n === corte && e.imprimindo)).join('');
  let resposta = '';
  if (e.fase === 'pergunta') {
    resposta = `<div class="respostas">${botao('feito', t.jaFiz)}${botao('naofeito', t.aindaNao, 'secundario')}${botao('ajuda', t.ajuda, 'secundario')}</div>`;
  } else if (e.fase === 'prazo') {
    resposta = `<div class="respostas">${[1, 3, 7].map((n) => botao('adiar:' + n, t.dias(n), 'secundario')).join('')}</div>`;
  } else if (e.fase === 'espera') {
    resposta = botao('avancar', t.pular(data(e.acoes[proximaAcao()].prazo)));
  } else if (e.fase === 'conta') {
    resposta = `<form id="conta" novalidate><label for="nota">${esc(t.contaRotulo)}</label>
      <textarea id="nota" rows="3" maxlength="240">${esc(t.acoes[e.atual][2])}</textarea>
      <p class="erro" id="erro" role="alert"></p><button class="principal">${esc(t.guardar)}</button></form>`;
  } else {
    resposta = botao('ir:3', t.verRegistro);
    const p = proximaAcao();
    if (p !== null) resposta += botao('avancar', t.pular(data(e.acoes[p].prazo > e.hoje ? e.acoes[p].prazo : e.hoje)), 'secundario');
  }
  return `${cabecalhoConversa()}<div class="rolagem conversa" role="log">${falas}</div><div class="rodape">${resposta}</div>`;
}

function historico() {
  const t = T();
  return e.eventos.slice().reverse().map((v) => {
    const texto = { resultado: () => t.evResultado, plano: () => t.evPlano, prazo: () => t.evPrazo(t.acoes[v.i][0], data(v.novo)) }[v.tipo];
    return `<li><time datetime="${v.dia}">${esc(data(v.dia))}</time>${v.tipo === 'feita' ? comprovante(v.i) : `<p>${esc(texto())}</p>`}</li>`;
  }).join('');
}

function telaRegistro() {
  const t = T(), feitas = e.acoes.filter((a) => a.feita).length;
  return `<header class="topo"><h1 tabindex="-1">${esc(t.registroTitulo)}</h1><p>${esc(feitas ? t.planoAndamento(feitas) : t.registroIntro)}</p></header>
    <div class="rolagem">${feitas ? '' : `<p class="vazio">${esc(t.vazio)}</p>`}
    <ol class="historico">${historico()}</ol><p class="nota limite">${esc(t.limite)}</p></div>
    <div class="rodape">${feitas ? botao('pdf', t.salvar) : botao('ir:2', t.irLembrete)}</div>`;
}

function guia() {
  const t = T();
  return `<h2>${esc(t.guiaTitulo)}</h2>
    <ol class="momentos">${t.momentos.map(([n, d], i) => `<li><button type="button" data-acao="ir:${i}" ${i === e.momento ? 'aria-current="step"' : ''}>
      <strong>${esc(n)}</strong><span>${esc(d)}</span></button></li>`).join('')}</ol>
    <div class="ferramentas">
      <div class="idiomas" role="group" aria-label="${esc(t.idioma)}">
        <button type="button" data-acao="idioma:pt" aria-pressed="${idioma === 'pt'}" lang="pt-BR">Português</button>
        <button type="button" data-acao="idioma:en" aria-pressed="${idioma === 'en'}" lang="en">English</button></div>
      ${botao('recomecar', t.recomecar, 'discreto')}
      ${botao('gravar', t.soCelular, 'discreto so-grande', `title="${esc(t.soCelularDica)}"`)}
    </div><p class="aviso">${esc(t.guiaAviso)}</p>`;
}

function desenhar(focar) {
  const t = T(), aba = [0, 1, 0, 2][e.momento];
  document.documentElement.lang = t.locale;
  document.title = idioma === 'pt' ? 'Protótipo: assistente do dono' : 'Prototype: the owner’s assistant';
  $('#guia').innerHTML = guia();
  const tela = [telaResultado, telaPlano, telaLembrete, telaRegistro][e.momento]();
  const abas = t.abas.map((n, i) => `<button type="button" data-acao="aba:${i}" ${i === aba ? 'aria-current="page"' : ''}>${esc(n)}</button>`).join('');
  $('#celular').innerHTML = `<div class="tela">${tela}</div><nav class="abas">${abas}</nav>`;
  $('#impressao').innerHTML = `<h1>${esc(t.registroTitulo)}: ${esc(t.empresa)}</h1><ol class="historico">${historico()}</ol><p>${esc(t.limite)}</p><p>${esc(t.guiaAviso)}</p>`;
  if (e.momento === 2) { const r = $('.conversa'); r.scrollTop = r.scrollHeight; }
  if (focar) {
    const alvo = e.momento === 2 ? $('.rodape button, .rodape textarea') : $('#celular h1');
    alvo?.focus({ preventScroll: true });
  }
  e.imprimindo = false;
}

/* ---------- ações ---------- */

const ACOES = {
  ir: (n) => irPara(+n),
  aba: (n) => irPara(n === '1' ? 1 : n === '2' ? 3 : e.fase ? 2 : 0),
  combinar: () => irPara(2),
  feito: () => { e.conversa.push({ k: 'eu', t: 'jaFiz' }, { k: 'conta' }); e.fase = 'conta'; desenhar(true); },
  naofeito: () => { e.conversa.push({ k: 'eu', t: 'aindaNao' }, { k: 'semProblema' }); e.fase = 'prazo'; desenhar(true); },
  ajuda: () => { e.conversa.push({ k: 'eu', t: 'ajuda' }, { k: 'passo', i: e.atual }, { k: 'semProblema' }); e.fase = 'prazo'; desenhar(true); },
  adiar: (n) => {
    const novo = maisDias(e.hoje, +n);
    e.acoes[e.atual].prazo = novo;
    e.eventos.push({ tipo: 'prazo', dia: e.hoje, i: e.atual, novo });
    e.conversa.push({ k: 'euDias', n: +n }, { k: 'combinado', dia: novo });
    e.fase = 'espera'; desenhar(true);
  },
  avancar: () => { abrirLembrete(); desenhar(true); },
  idioma: (l) => { idioma = l; desenhar(); $(`[data-acao="idioma:${l}"]`).focus(); },
  recomecar: () => { e = novoEstado(); desenhar(true); },
  gravar: () => { document.body.classList.add('gravando'); $('#celular h1').focus({ preventScroll: true }); },
  pdf: () => window.print(),
};

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-acao]');
  if (!b) return;
  const [nome, arg] = b.dataset.acao.split(':');
  ACOES[nome](arg);
});
document.addEventListener('change', (ev) => {
  const { campo, i } = ev.target.dataset;
  if (!campo) return;
  const a = e.acoes[i], v = ev.target.value;
  if (campo === 'quem') a.quem = +v;
  else {
    if (e.combinado) e.eventos.push({ tipo: 'prazo', dia: e.hoje, i: +i, novo: v });
    a.prazo = v;
  }
});
document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const nota = $('#nota').value.trim();
  if (!nota) { $('#erro').textContent = T().contaErro; $('#nota').focus(); return; }
  const i = e.atual;
  Object.assign(e.acoes[i], { feita: e.hoje, nota });
  e.eventos.push({ tipo: 'feita', dia: e.hoje, i });
  e.conversa.push({ k: 'nota', nota }, { k: 'comprovante', i });
  const p = proximaAcao();
  e.conversa.push(p === null ? { k: 'tudoFeito' } : { k: 'proximo', i: p, dia: e.acoes[p].prazo });
  e.fase = 'fim'; e.imprimindo = true;
  desenhar(true);
});
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') document.body.classList.remove('gravando'); });

e = novoEstado();
desenhar();
