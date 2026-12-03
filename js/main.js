/* M. Oliveira & Advogados Associados — interações */
(() => {
  const WHATSAPP = '5581997964141';
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Hero: cortina canelada + lente que segue o mouse ---------- */
  const hero = $('.hero');
  const cortina = $('.hero__cortina');
  const lente = $('.hero__lente');
  const foto = $('.hero__foto');

  // cortina de abertura: as caneluras se abrem do centro para as bordas
  const nFlutes = window.innerWidth < 620 ? 8 : window.innerWidth < 900 ? 12 : 18;
  const centro = (nFlutes - 1) / 2;
  for (let i = 0; i < nFlutes; i++) {
    const s = document.createElement('span');
    s.style.setProperty('--d', Math.abs(i - centro).toFixed(1));
    cortina.appendChild(s);
  }
  const fimCortina = reduz ? 0 : 550 + Math.ceil(centro) * 70 + 1150;
  setTimeout(() => { cortina.remove(); hero.classList.add('is-pronto'); }, Math.max(0, fimCortina - 500));

  // lente: acompanha o mouse com suavidade; em telas de toque, passeia sozinha
  const larguraLente = () => lente.getBoundingClientRect().width || 200;
  const temMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let alvo = window.innerWidth * 0.62 - larguraLente() / 2;
  let atual = alvo;
  let usandoMouse = false;
  let heroVisivel = true;
  lente.style.setProperty('--x', atual + 'px');

  if (!reduz) {
    if (temMouse) {
      hero.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        usandoMouse = true;
        alvo = e.clientX - larguraLente() / 2;
      });
      hero.addEventListener('pointerleave', () => { usandoMouse = false; });
    }
    new IntersectionObserver(([e]) => { heroVisivel = e.isIntersecting; }).observe(hero);

    const inicio = performance.now();
    const passo = agora => {
      if (heroVisivel) {
        if (!usandoMouse) {
          // passeio lento entre 20% e 80% da largura
          const t = (agora - inicio) / 1000;
          const w = window.innerWidth;
          alvo = w * (0.5 + 0.3 * Math.sin(t * 0.22 + 0.4)) - larguraLente() / 2;
        }
        atual += (alvo - atual) * 0.075;
        lente.style.setProperty('--x', atual.toFixed(1) + 'px');
        // a cidade desliza levemente no sentido oposto, dando profundidade
        const desloc = ((atual + larguraLente() / 2) / window.innerWidth - 0.5) * -18;
        foto.style.transform = `translate3d(${desloc.toFixed(2)}px, 0, 0)`;
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  /* ---------- Cabeçalho ---------- */
  const topo = $('#topo');
  const zap = $('.zap');
  const aoRolar = () => {
    const y = window.scrollY;
    topo.classList.toggle('is-solido', y > 40);
    zap.classList.toggle('is-visivel', y > window.innerHeight * 0.45);
  };
  aoRolar();
  window.addEventListener('scroll', aoRolar, { passive: true });

  const btnMenu = $('.topo__menu');
  btnMenu.addEventListener('click', () => {
    const aberto = topo.classList.toggle('is-menu');
    btnMenu.setAttribute('aria-expanded', aberto);
    btnMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = aberto ? 'hidden' : '';
  });
  $$('.topo__nav a, .topo__nav button').forEach(a => a.addEventListener('click', () => {
    if (!topo.classList.contains('is-menu')) return;
    topo.classList.remove('is-menu');
    btnMenu.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }));

  /* ---------- Colunata ---------- */
  const colunas = $$('.col');
  const abreColuna = col => {
    colunas.forEach(c => {
      const ativa = c === col;
      c.classList.toggle('is-aberta', ativa);
      $('.col__aba', c).setAttribute('aria-expanded', ativa);
    });
  };
  colunas.forEach(col => {
    const aba = $('.col__aba', col);
    aba.addEventListener('click', () => {
      const mobile = window.innerWidth <= 900;
      if (mobile && col.classList.contains('is-aberta')) {
        col.classList.remove('is-aberta'); aba.setAttribute('aria-expanded', 'false'); return;
      }
      abreColuna(col);
    });
    // no desktop, passar o mouse também abre (com pequena espera para não "piscar")
    let t;
    col.addEventListener('mouseenter', () => {
      if (window.innerWidth <= 900 || !window.matchMedia('(hover: hover)').matches) return;
      t = setTimeout(() => abreColuna(col), 140);
    });
    col.addEventListener('mouseleave', () => clearTimeout(t));
  });

  /* ---------- Revelação dos títulos ---------- */
  if (!reduz && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entradas => entradas.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visivel'); io.unobserve(e.target); }
    }), { threshold: 0.2 });
    $$('.revela').forEach(el => io.observe(el));
  } else {
    $$('.revela').forEach(el => el.classList.add('is-visivel'));
  }

  /* ---------- Método: coluna acende conforme a leitura ---------- */
  const coluna = $('.metodo__coluna');
  const passos = $$('.passo');
  if ('IntersectionObserver' in window) {
    const io2 = new IntersectionObserver(entradas => entradas.forEach(e => {
      if (!e.isIntersecting) return;
      passos.forEach(p => p.classList.toggle('is-ativo', p === e.target));
      coluna.dataset.ativa = e.target.dataset.parte;
    }), { rootMargin: '-45% 0px -45% 0px' });
    passos.forEach(p => io2.observe(p));
  }

  /* ---------- Popup de qualificação ---------- */
  const AREAS = {
    'Empresa': ['Tributário', 'Administrativo e licitações', 'Empresarial', 'Trabalhista', 'Cível', 'Compliance', 'Recuperação Judicial'],
    'Gestor público ou município': ['Direito Público Municipal', 'Administrativo e licitações', 'Eleitoral', 'Tributário'],
    'Militar ou pensionista': ['Militar', 'Cível'],
    'Pessoa física': ['Cível', 'Trabalhista', 'Tributário', 'Eleitoral', 'Militar']
  };
  const DESCR = {
    'Tributário': 'Autuação, dívida ativa, créditos fiscais',
    'Administrativo e licitações': 'Editais, contratos públicos, reequilíbrio',
    'Direito Público Municipal': 'Convênios, tribunais de contas',
    'Eleitoral': 'Campanha, registro, prestação de contas',
    'Militar': 'Reforma, reintegração, pensão',
    'Empresarial': 'Sócios, contratos, disputas',
    'Cível': 'Contratos, imóveis, indenizações',
    'Trabalhista': 'Prevenção e reclamações',
    'Compliance': 'Integridade e adequação legal',
    'Recuperação Judicial': 'Empresa em crise financeira',
    'Outro assunto': 'Explico na conversa'
  };

  const dialog = $('#lead');
  const form = $('#lead-form');
  const etapas = $$('.etapa', form);
  const barras = $$('.lead__progresso span', dialog);
  const btnVoltar = $('#lead-voltar');
  const btnAvancar = $('#lead-avancar');
  const erro = $('#lead-erro');
  const status = $('#lead-status');
  const boxAreas = $('#lead-areas');
  let etapa = 1;
  let contexto = {};
  let origemFoco = null;

  const valor = nome => (form.querySelector(`[name="${nome}"]:checked`) || {}).value || '';

  function montaAreas(perfil, preferida) {
    const lista = [...(AREAS[perfil] || Object.keys(DESCR).slice(0, -1))];
    if (preferida && !lista.includes(preferida)) lista.unshift(preferida);
    lista.push('Outro assunto');
    boxAreas.innerHTML = lista.map(a => `
      <label class="opcao"><input type="radio" name="area" value="${a}"${a === preferida ? ' checked' : ''}>
      <span>${a}<small>${DESCR[a] || ''}</small></span></label>`).join('');
  }

  function mostra(n, direcao = 1) {
    etapa = n;
    etapas.forEach(f => {
      const ativa = Number(f.dataset.etapa) === n;
      f.hidden = !ativa;
      if (ativa && !reduz) { f.classList.remove('is-entrando'); void f.offsetWidth; f.classList.add('is-entrando'); }
    });
    barras.forEach((b, i) => b.classList.toggle('is-feito', i < n));
    btnVoltar.hidden = n === 1;
    btnAvancar.innerHTML = n === 4
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-zap"/></svg> Abrir WhatsApp'
      : 'Continuar';
    btnAvancar.className = n === 4 ? 'btn btn--ouro' : 'btn btn--tinta';
    erro.textContent = '';
    status.textContent = `Etapa ${n} de 4: ${$('legend', etapas[n - 1]).textContent}`;
    if (n === 4) {
      $('#campo-org').hidden = !['Empresa', 'Gestor público ou município'].includes(valor('perfil'));
      atualizaResumo();
    }
    const foco = $('input:checked', etapas[n - 1]) || $('input, textarea', etapas[n - 1]);
    if (foco && direcao) setTimeout(() => foco.focus({ preventScroll: true }), 60);
  }

  function atualizaResumo() {
    const linhas = [
      ['Perfil', valor('perfil')],
      ['Assunto', valor('area')],
      ['Momento', valor('momento')],
      contexto.situacao && ['Situação', contexto.situacao],
      contexto.advogado && ['Advogado', contexto.advogado]
    ].filter(Boolean);
    $('#lead-resumo').innerHTML = linhas.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  }

  function valida() {
    if (etapa === 1 && !valor('perfil')) return 'Escolha para quem é o atendimento.';
    if (etapa === 2 && !valor('area')) return 'Escolha o assunto mais próximo do seu caso.';
    if (etapa === 3 && !valor('momento')) return 'Escolha em que momento está o caso.';
    if (etapa === 4) {
      if (!form.nome.value.trim()) { form.nome.focus(); return 'Informe seu nome para o advogado saber com quem fala.'; }
      if (!form.cidade.value.trim()) { form.cidade.focus(); return 'Informe sua cidade e estado.'; }
    }
    return '';
  }

  function enviaWhatsApp() {
    const org = form.organizacao.value.trim();
    const resumo = form.resumo.value.trim();
    const l = [
      'Olá! Vim pelo site do escritório M. Oliveira & Advogados Associados e gostaria de atendimento.',
      '',
      `*Nome:* ${form.nome.value.trim()}`,
      org ? `*Empresa/órgão:* ${org}` : null,
      `*Cidade:* ${form.cidade.value.trim()}`,
      `*Perfil:* ${valor('perfil')}`,
      `*Assunto:* ${valor('area')}`,
      contexto.situacao ? `*Situação:* ${contexto.situacao}` : null,
      `*Momento do caso:* ${valor('momento')}`,
      contexto.advogado ? `*Gostaria de falar com:* ${contexto.advogado}` : null,
      resumo ? `*Resumo:* ${resumo}` : null
    ].filter(v => v !== null);
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(l.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
    conclui(url);
  }

  /* ---------- Tela de conclusão: o popup continua aberto ---------- */
  const fim = $('#lead-fim');
  const tituloLead = $('#lead-t');
  const subLead = $('.lead__topo p', dialog);
  const TITULO = tituloLead.textContent;
  const SUB = subLead.textContent;

  function conclui(url) {
    atualizaResumo();
    const nome = form.nome.value.trim();
    $('#lead-fim-resumo').innerHTML =
      `<div><dt>Nome</dt><dd>${nome.replace(/</g, '&lt;')}</dd></div>` + $('#lead-resumo').innerHTML;
    $('#lead-reabrir').href = url;
    etapas.forEach(f => { f.hidden = true; });
    dialog.classList.add('is-concluido');
    fim.hidden = false;
    barras.forEach(b => b.classList.add('is-feito'));
    tituloLead.textContent = 'Tudo certo, ' + nome.split(' ')[0] + '.';
    subLead.textContent = 'Suas respostas foram registradas.';
    erro.textContent = '';
    status.textContent = 'Questionário concluído. O WhatsApp do escritório foi aberto em uma nova aba.';
    etapa = 5;
    setTimeout(() => fim.focus({ preventScroll: true }), 60);
  }

  function reinicia() {
    form.reset();
    dialog.classList.remove('is-concluido');
    fim.hidden = true;
    tituloLead.textContent = TITULO;
    subLead.textContent = SUB;
    montaAreas('', contexto.area);
    mostra(1);
  }
  $('#lead-refazer').addEventListener('click', reinicia);

  function abre(gatilho) {
    origemFoco = gatilho;
    contexto = {
      area: gatilho.dataset.area || '',
      situacao: gatilho.dataset.situacao || '',
      advogado: gatilho.dataset.advogado || ''
    };
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    reinicia();
  }
  function fecha() {
    dialog.close();
  }
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (origemFoco) origemFoco.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', e => { if (e.target === dialog) fecha(); });
  $('[data-fechar]', dialog).addEventListener('click', fecha);

  // avança sozinho ao escolher uma opção (etapas 1 a 3)
  form.addEventListener('change', e => {
    if (e.target.type !== 'radio') return;
    if (e.target.name === 'perfil') {
      const preferida = contexto.area && (AREAS[e.target.value] || []).includes(contexto.area) ? contexto.area : (contexto.area || '');
      montaAreas(e.target.value, preferida);
    }
    erro.textContent = '';
    if (etapa < 4) setTimeout(() => {
      // pula a etapa de assunto quando já veio definida por um botão de área
      let prox = etapa + 1;
      if (etapa === 1 && contexto.area && valor('area')) prox = 3;
      mostra(prox);
    }, reduz ? 0 : 260);
  });

  form.addEventListener('input', () => { if (etapa === 4) erro.textContent = ''; });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const msg = valida();
    if (msg) { erro.textContent = msg; return; }
    if (etapa < 4) {
      let prox = etapa + 1;
      if (etapa === 1 && contexto.area && valor('area')) prox = 3;
      mostra(prox);
    } else enviaWhatsApp();
  });

  btnVoltar.addEventListener('click', () => {
    mostra(Math.max(1, etapa - 1), 0);
  });

  $$('[data-lead]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    abre(el);
  }));
})();
