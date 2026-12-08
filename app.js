(() => {
  const C = window.XAFADA;
  const join = c => `https://cfx.re/join/${c}`;
  const links = {
    play_gta: C.gta_code ? join(C.gta_code) : C.discord_gta,
    play_redm: C.redm_code ? join(C.redm_code) : C.discord_redm,
    discord_gta: C.discord_gta, discord_redm: C.discord_redm, linktree: C.linktree,
  };
  document.querySelectorAll('[data-link]').forEach(a => { a.href = links[a.dataset.link] || '#'; a.target = '_blank'; a.rel = 'noopener'; });
  document.getElementById('yr').textContent = new Date().getFullYear();

  // F8 connect line + copy
  const cmd = `connect cfx.re/join/${C.gta_code}`;
  document.getElementById('connect-cmd').textContent = cmd;
  const toast = document.getElementById('toast');
  document.getElementById('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(cmd); } catch { const t = document.createElement('textarea'); t.value = cmd; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 2200);
  };

  // nav
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 30);
  // gentle parallax on the full-bleed images
  const imgs = [];
  addEventListener('scroll', () => imgs.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) el.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -0.06}px) scale(1.08)`; }), { passive: true });
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // reveal + count-up
  const countUp = el => { const n = +el.dataset.count, t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

  // section videos only play while on screen (saves data on phones)
  const vio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .25 });
  document.querySelectorAll('.row-img,.final-vid').forEach(v => vio.observe(v));

  // live server status (public FiveM server list API)
  const $ = id => document.getElementById(id);
  async function server() {
    const st = $('sc-state'), dot = $('dot');
    try {
      const r = await fetch(`https://frontend.cfx-services.net/api/servers/single/${C.gta_code}`, { cache: 'no-store' });
      if (!r.ok) throw 0;
      const d = (await r.json()).Data, n = d.clients ?? 0, max = d.sv_maxclients || C.max_gta;
      $('sc-players').textContent = n; $('sc-max').textContent = max;
      st.textContent = 'Server online · free to play'; dot.className = 'on';
    } catch { st.textContent = 'Server restarting'; dot.className = 'off'; }
  }
  // Discord member counts (public invite info)
  async function discord() {
    try {
      const code = C.discord_gta.split('/').pop();
      const d = await (await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`)).json();
      const fmt = n => n >= 1000 ? (n / 1000).toFixed(1) + 'k' : n;
      $('sc-members').textContent = fmt(d.approximate_member_count);
    } catch {}
  }
  server(); discord(); setInterval(server, 60000);
})();
