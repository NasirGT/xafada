(() => {
  const C = window.XAFADA;
  const links = {
    play_gta: C.gta_code ? `https://cfx.re/join/${C.gta_code}` : C.discord_gta,
    play_redm: C.redm_code ? `https://cfx.re/join/${C.redm_code}` : C.discord_redm,
    discord_gta: C.discord_gta, discord_redm: C.discord_redm, linktree: C.linktree,
  };
  document.querySelectorAll('[data-link]').forEach(a => {
    a.href = links[a.dataset.link] || '#';
    a.target = '_blank'; a.rel = 'noopener';
  });
  document.getElementById('yr').textContent = new Date().getFullYear();

  // nav background on scroll
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });

  // hero parallax
  const bg = document.querySelector('.hero-bg img');
  addEventListener('scroll', () => { if (scrollY < innerHeight) bg.style.transform = `translateY(${scrollY * .25}px) scale(1.08)`; }, { passive: true });

  // gallery lightbox
  const lb = document.getElementById('lb');
  document.querySelectorAll('.gal img').forEach(im => im.onclick = () => { lb.querySelector('img').src = im.src; lb.classList.add('on'); });
  lb.onclick = () => lb.classList.remove('on');

  // live status (public FiveM/RedM server list API)
  function show(key, on, n, max) {
    const pill = document.getElementById('st-' + key), ct = document.getElementById('ct-' + key);
    pill.classList.toggle('on', on); pill.classList.toggle('off', !on);
    pill.querySelector('em').textContent = on ? `${n}${max ? ' / ' + max : ''} online` : 'offline';
    if (ct) ct.querySelector('b').textContent = on ? n : '–';
  }
  async function poll(key, code, max) {
    if (!code) { const p = document.getElementById('st-' + key); p.classList.add('soon'); p.querySelector('em').textContent = 'join via Discord'; return; }
    try {
      const r = await fetch(`https://frontend.cfx-services.net/api/servers/single/${code}`, { cache: 'no-store' });
      if (!r.ok) throw 0;
      const d = (await r.json()).Data;
      show(key, true, d.clients ?? 0, d.sv_maxclients || max);
    } catch { show(key, false); }
  }
  const tick = () => { poll('gta', C.gta_code, C.max_gta); poll('redm', C.redm_code); };
  tick(); setInterval(tick, 60000);
})();
