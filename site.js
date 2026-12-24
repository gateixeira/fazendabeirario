{
  const F = window.FAZENDA || {};
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  // Fora do domínio oficial, o site mostra lembretes do que falta preencher.
  const PREVIA = !/(^|\.)fazendabeirario\.com$/.test(location.hostname);
  const zap = String(F.whatsapp || '').replace(/\D/g, '');

  /* ampliar foto */
  const janela = $('#ampliar');
  const ampliar = (src, texto) => { $('img', janela).src = src; $('img', janela).alt = texto; $('p', janela).textContent = texto; janela.showModal(); };
  $('button', janela).onclick = () => janela.close();
  janela.onclick = e => { if (e.target === janela) janela.close(); };

  /* produtos: foto (se existir na pasta), preço e pedido */
  for (const art of document.querySelectorAll('.grade article')) {
    const nome = $('h3', art).textContent, quadro = $('.quadro', art);
    const foto = new Image();
    foto.alt = nome + ' da Fazenda Beira-Rio';
    foto.onload = () => {
      $('.arte', quadro)?.remove();
      const b = el('button', { type: 'button', onclick: () => ampliar(foto.src, nome) }, foto);
      b.setAttribute('aria-label', 'Ampliar foto: ' + nome);
      quadro.append(b);
    };
    foto.src = 'fotos/' + art.id + '.jpg';

    const preco = F.precos?.[art.id], pedir = $('.pedir', art);
    if (preco) pedir.before(el('p', { className: 'preco', textContent: preco }));
    const msg = `Olá! Vi o site da Fazenda Beira-Rio e quero saber sobre: ${nome}.`;
    if (zap) pedir.href = `https://wa.me/${zap}?text=${encodeURIComponent(msg)}`;
    else if (F.email) pedir.href = `mailto:${F.email}?subject=${encodeURIComponent(nome)}&body=${encodeURIComponent(msg)}`;
  }

  /* galeria */
  const mural = $('#mural'), secao = $('#fotos');
  const lista = F.galeria || [];
  const semFotos = () => { if (!PREVIA && !mural.children.length) { secao.hidden = true; $('nav a[href="#fotos"]').hidden = true; } };
  if (!lista.length) semFotos();
  for (const f of lista) {
    const fig = el('figure'), img = new Image();
    mural.append(fig);
    img.alt = f.legenda || 'Foto da fazenda';
    img.onload = () => {
      fig.style.setProperty('--r', (img.naturalWidth / img.naturalHeight).toFixed(2));
      const b = el('button', { type: 'button', onclick: () => ampliar(img.src, img.alt) }, img);
      b.setAttribute('aria-label', 'Ampliar foto: ' + img.alt);
      fig.append(b);
      if (f.legenda) fig.append(el('figcaption', { textContent: f.legenda }));
    };
    img.onerror = () => {
      if (PREVIA) { fig.className = 'falta'; fig.append(el('b', { textContent: f.legenda || 'Sua foto' }), el('span', { textContent: 'Falta a foto ' + f.arquivo })); }
      else { fig.remove(); semFotos(); }
    };
    img.src = 'fotos/' + f.arquivo;
  }

  /* mapa */
  if (F.linkDoMapa) $('#mapa').href = F.linkDoMapa;

  /* contato */
  const tel = zap.replace(/^55(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3');
  const canais = [
    ['WhatsApp', tel, `https://wa.me/${zap}`],
    ['E-mail', F.email, `mailto:${F.email}`],
    ['Instagram', F.instagram && '@' + F.instagram, `https://www.instagram.com/${F.instagram}/`]
  ];
  for (const [nome, valor, link] of canais) {
    if (valor) $('#canais').append(el('li', {}, el('a', { href: link }, el('span', { textContent: nome }), el('strong', { textContent: valor }))));
    else if (PREVIA) $('#canais').append(el('li', {}, el('div', {}, el('span', { textContent: nome }), el('em', { textContent: 'Falta preencher em conteudo.js' }))));
  }
  if (!$('#canais').children.length) {
    // nenhum contato preenchido: esconde o que levaria a lugar nenhum
    $('#contato').hidden = true;
    for (const a of document.querySelectorAll('nav a[href="#contato"], .pedir')) a.hidden = true;
  }
}
