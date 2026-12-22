(async function () {
  const L = Logic, $ = s => document.querySelector(s), app = $('#app');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const br = (n, d = 1) => n == null ? '–' : Number(n).toLocaleString('pt-BR', { maximumFractionDigits: d });
  const val = n => n == null ? '' : String(n).replace('.', ',');
  const DOW = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const fmt = (s, o) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...o }).format(L.parse(s));
  const copy = x => JSON.parse(JSON.stringify(x));
  const S = { rk: 'semana', tab: 'hoje', date: L.today(), open: null, owner: false, draft: null, save: 'ok', seen: L.today() };
  let store, stat, rankT, saveT, timer;

  const HAB = { water: ['Água', 'L', 15], protein: ['Proteína', 'g', 500], sleep: ['Sono', 'h', 24], steps: ['Passos', '', 100000] };
  const LIMIT = { weight: [30, 350], waist: [40, 250], water: [0, 15], protein: [0, 500], sleep: [0, 24], steps: [0, 100000] };

  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('on'), 3800); }
  const errText = e => {
    const m = (e?.code || '') + ' ' + (e?.message || '');
    if (/invalid_credentials|Invalid login/i.test(m)) return 'Acesso ou senha incorretos.';
    if (/email_not_confirmed/i.test(m)) return 'No Supabase, desligue a opção Confirm email. Depois exclua esta conta e crie de novo.';
    if (/user_banned|banned/i.test(m)) return 'Este acesso está suspenso. Fale com quem administra a Trilha.';
    if (/confirm_email_on/.test(m)) return 'No Supabase, desligue a opção Confirm email. Depois exclua este acesso, se ele aparecer na lista, e crie de novo.';
    if (/admin com usuarios/.test(m)) return 'Exclua os outros acessos no painel antes de excluir a conta de administrador.';
    if (/somente administrador|conta invalida/.test(m)) return 'Esta ação não é permitida para esta conta.';
    if (/acesso_invalido|email_address_invalid|invalid format/i.test(m)) return 'Acesso inválido. Use de 3 a 30 letras ou números, sem espaços. Ponto, hífen e _ só no meio.';
    if (/already/i.test(m)) return 'Esse acesso já está em uso. Escolha outro.';
    if (/Database error saving/i.test(m)) return 'Código do administrador incorreto.';
    if (/weak_password/i.test(m)) return 'Senha fraca. Use 8 caracteres ou mais, misturando letras e números.';
    if (/same_password/i.test(m)) return 'A nova senha precisa ser diferente da atual.';
    if (/reauth/i.test(m)) return 'Por segurança, saia, entre de novo e troque a senha em seguida.';
    if (/rate_limit|rate limit/i.test(m)) return 'Muitas tentativas. Espere alguns minutos.';
    if (/fetch|network/i.test(m)) return 'Sem conexão. Verifique a internet e tente de novo.';
    return 'Não deu certo. Tente de novo em instantes.';
  };

  /* ---------- comemorações ---------- */
  const GOD = { m: 'Deus Grego', f: 'Deusa Grega', n: 'Divindade Grega' };
  function party(art, title, text) {
    const d = $('#party'); d.innerHTML = `<div class="art">${art}</div><h2 id="partyt">${title}</h2><p>${text}</p><button class="cta" data-act="party">Continuar</button>`; if (!d.open) d.showModal();
  }
  // Confirmação dentro da página: prompt() e confirm() não funcionam em todo navegador embutido.
  function ask(title, text, yes, word) {
    return new Promise(done => {
      const d = $('#ask'), end = v => { d.close(); done(v); };
      d.innerHTML = `<form><h2 id="askt">${title}</h2><p>${text}</p>${word ? `<label>Digite ${word} para confirmar<input name="word" autocomplete="off" autocapitalize="characters"></label><p class="err" role="alert"></p>` : ''}<div class="askb"><button type="button" class="ghost">Cancelar</button><button class="danger">${yes}</button></div></form>`;
      d.querySelector('.ghost').onclick = () => end(false);
      d.querySelector('form').onsubmit = e => { e.preventDefault(); e.stopPropagation(); if (word && e.target.elements.word.value.trim().toUpperCase() !== word) { d.querySelector('.err').textContent = `Digite ${word} para continuar.`; return; } end(true); };
      d.oncancel = e => { e.preventDefault(); end(false); }; d.showModal();
    });
  }
  /* ---------- imagem para os stories ---------- */
  let shot = null, dark = false;
  const canShare = () => { const d = S.days[S.date], s = d && sessionOf(d); return !!s && (d.frac || 0) >= L.MIN_FRAC; };
  const shareBtn = () => canShare() ? '<button class="cta" id="sharebtn" data-act="share">Criar imagem para os stories</button>' : '';
  const burned = () => { const d = S.days[S.date]; return L.burn(S.profile, sessionOf(d), d, week(), stat.cur || S.profile.start_weight); };
  async function drawShare() {
    const no = L.workoutNo(S.profile, S.days, S.date), b = burned(), rise = relief();
    const canvas = await Share.draw({ ...no, kcal: b.kcal, dark, rise: t => rise(t * S.profile.weeks) });
    const img = $('#shareimg'), url = canvas.toDataURL('image/png'); if (!img) return;
    shot = new File([Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0))], `trilha-treino-${no.n}.png`, { type: 'image/png' });
    img.src = url; img.alt = `Treino ${no.n}${no.total ? ` de ${no.total}` : ''}, cerca de ${b.kcal} calorias`;
    document.querySelectorAll('#share [data-ready]').forEach(e => { e.disabled = false; });
  }
  async function openShare() {
    if (!canShare()) return; const d = $('#share'), files = [new File([''], 'a.png', { type: 'image/png' })]; shot = null;
    d.innerHTML = `<h2 id="sharet">Treino feito! Poste nos stories</h2><div class="shot${dark ? ' lightbg' : ''}"><img id="shareimg" alt=""></div>
    <div class="mins"><b>Cor do texto</b><div class="seg" role="group" aria-label="Cor do texto">${[['', 'Branco'], ['1', 'Preto']].map(([v, n]) => `<button data-act="shareink" data-v="${v}" aria-pressed="${dark === !!v}">${n}</button>`).join('')}</div></div>
    <label class="mins">Tempo de treino<span class="in"><input id="mins" data-mins inputmode="numeric" value="${burned().min}"> min</span></label><p class="hint">As calorias são uma estimativa pelo tempo e pelo seu peso. Ajuste o tempo para chegar mais perto do real.</p>
    <div class="qnav">${navigator.canShare?.({ files }) ? '<button class="cta" data-act="sendimg" data-ready disabled>Compartilhar</button>' : ''}${window.ClipboardItem && navigator.clipboard?.write ? '<button class="ghost" data-act="copyimg" data-ready disabled>Copiar</button>' : ''}<button class="ghost" data-act="saveimg" data-ready disabled>Baixar</button></div>
    <p class="hint">O fundo é transparente. No Instagram, abra a foto do story e cole a imagem copiada por cima.</p><button class="link" data-act="closeshare">Fechar</button>`;
    if (!d.open) d.showModal();
    try { await drawShare(); } catch (e) { console.error(e); toast('Não consegui criar a imagem. Tente de novo.'); }
  }
  let crowning = false;
  async function crown() {
    if (crowning || !stat?.reached || S.profile.crowned) return false; crowning = true;
    const p = { ...S.profile, crowned: L.today() };
    try { await store.saveProfile(p); S.profile.crowned = p.crowned; pushRank(); hud(); party(Art.medal(p.gender || 'n'), `Medalha de ${GOD[p.gender || 'n']}`, 'Você chegou à sua meta final. A medalha é sua para sempre.'); return true; }
    catch (e) { console.error(e); return false; } finally { crowning = false; }
  }
  function streakBlock() {
    const n = stat.streak, t = L.flameOf(n), left = (t + 1) * 5 - n;
    return `<div class="streak">${Art.flame(t, stat.lit)}<div><h2>${n} ${n === 1 ? 'dia' : 'dias'} de ofensiva</h2><p>${!stat.lit ? (n ? 'Registre algo hoje para não perder a ofensiva.' : 'Registre qualquer informação hoje para acender a chama.') : t === 6 ? 'Chama dourada, o nível máximo!' : `Chama ${L.FLAMES[t]}. ${left === 1 ? 'Falta 1 dia' : `Faltam ${left} dias`} para a ${L.FLAMES[t + 1]}.`}</p><div class="pips t${t}" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${t === 6 || i <= n % 5 ? 'on' : ''}"></i>`).join('')}</div><small>Recorde: ${stat.best}</small></div></div>`;
  }

  /* ---------- mapa ---------- */
  // Altura da trilha (0 a 1) na semana t. O mapa e a imagem dos stories usam o mesmo relevo.
  function relief() {
    const p = S.profile, N = p.weeks;
    const slope = i => { const f = L.phaseOf(p, i); if (!f) return 1 + 0.55 * Math.sin(i * 1.7); return i === N ? 0.9 : { ramp: 0.55, full: 1.05, deload: 0.04, over: 1.25 }[f.mode]; };
    const h = [0]; for (let i = 1; i <= N; i++) h.push(h[i - 1] + slope(i));
    return t => {
      const i = Math.min(N - 1, Math.floor(t)), u = t - i, g = k => h[Math.max(0, Math.min(N, k))], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u) / h[N];
    };
  }
  function mapSvg(W) {
    const p = S.profile, N = p.weeks, H = W < 600 ? 250 : 330, px = W < 600 ? 22 : 56, foot = 46;
    const X = i => px + (W - 2 * px) * i / N, base = H - foot - 26, rise = relief(), at = t => [X(t), base - rise(t) * (base - 62)];
    const pts = (to, off = 0, k = 1) => { const r = [], n = Math.max(2, Math.ceil(to * 12)); for (let j = 0; j <= n; j++) { const [x, y] = at(to * j / n); r.push(`${x.toFixed(1)},${(base - (base - y) * k + off).toFixed(1)}`); } return r; };
    const line = (a) => 'M' + a.join('L');
    const ridge = pts(N), y0 = ridge[0].split(',')[1], y1 = ridge.at(-1).split(',')[1];
    const pos = stat.pos * N, [wx, wy] = at(pos), wk = L.weekOf(p, L.today());
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Mapa da jornada: ${stat.journey} de ${stat.planned} treinos concluídos em ${N} semanas">`;
    s += `<path class="far" d="M0,${H}L0,${H * .62}L${W * .12},${H * .46}L${W * .2},${H * .55}L${W * .36},${H * .3}L${W * .47},${H * .45}L${W * .56},${H * .38}L${W * .72},${H * .2}L${W * .84},${H * .34}L${W},${H * .24}L${W},${H}Z"/>`;
    s += `<path class="hill" d="M0,${H}L0,${y0}L${ridge.join('L')}L${W},${+y1 + 26}L${W},${H}Z"/>`;
    for (let k = 1; k < 6; k++) s += `<path class="contour" d="${line(pts(N, k * 3, 1 - k * .17))}"/>`;
    s += `<rect class="ground" x="0" y="${H - foot}" width="${W}" height="${foot}"/>`;
    s += `<path class="path" d="${line(ridge)}"/>`;
    if (pos > 0) s += `<path class="walked" d="${line(pts(pos))}"/>`;
    const step = N > 16 && W < 600 ? 2 : 1;
    for (let i = 1; i <= N; i++) {
      const [x, y] = at(i), f = L.phaseOf(p, i), mid = X(i - .5);
      s += i === N ? `<g transform="translate(${x},${y})"><path d="M0,0V-32" stroke="#14201b" stroke-width="2.5"/><path d="M0,-32L20,-25L0,-18Z" fill="#ffc629" stroke="#14201b" stroke-width="1.5"/></g>` : `<circle class="node${pos >= i ? ' done' : ''}" cx="${x}" cy="${y}" r="${W < 600 ? 3.5 : 5}"/>`;
      if (f?.mode === 'deload' && i < N) s += `<g transform="translate(${mid},${at(i - .5)[1] - 2})"><path d="M-10,0L0,-15L10,0Z" fill="#fff" stroke="#14201b" stroke-width="1.5"/><path d="M-3,0L0,-8L3,0Z" fill="#14201b"/></g>`;
      if (i === wk) s += `<rect x="${mid - 11}" y="${H - foot + 5}" width="22" height="18" rx="4" fill="#ffc629"/>`;
      if ((i - 1) % step === 0 || i === wk) s += `<text class="wk${i === wk ? ' now' : ''}" x="${mid}" y="${H - foot + 19}">${i}</text>`;
    }
    for (const f of p.plan.phases || []) { if (f.from > N) continue; const a = X(f.from - 1), b = X(Math.min(f.to, N)); if (b - a > f.name.length * 6.2) s += `<text class="ph" x="${(a + b) / 2}" y="${H - 8}">${esc(f.name)}</text>`; }
    if (!p.plan.phases?.length) s += `<text class="ph" x="${W / 2}" y="${H - 8}">Semanas</text>`;
    s += `<g class="walker" transform="translate(${wx},${wy - 24})"><path d="M0,22L-6,12H6Z" fill="#14201b"/><rect x="-15" y="-17" width="30" height="30" rx="6" fill="#ffc629" stroke="#14201b" stroke-width="2.5"/><g fill="#14201b"><ellipse cx="-5" cy="1" rx="3.4" ry="5"/><ellipse cx="-5" cy="8.4" rx="2.4" ry="2"/><ellipse cx="5" cy="-6" rx="3.4" ry="5"/><ellipse cx="5" cy="1.6" rx="2.4" ry="2"/></g></g>`;
    return s + '</svg>';
  }
  function drawMap() { const m = $('#map'); if (m) m.innerHTML = mapSvg(Math.round(m.clientWidth)); }

  /* ---------- cálculo e gravação ---------- */
  const recalc = () => stat = L.stats(S.profile, S.days, L.today());
  const rankRow = () => ({ name: S.profile.name, xp: stat.xp, streak: stat.streak, last_day: stat.last, goal_pct: S.profile.targets.share === false ? null : stat.pct, week_start: L.monday(L.today()), week_xp: stat.weekXp, prev_xp: stat.prevXp, league: stat.league, medal: S.profile.crowned && S.profile.targets.share !== false ? S.profile.gender || 'n' : null });
  // Junta o ranking com meus números ao vivo e zera quem ainda não abriu a semana nova.
  function rows(mode) {
    const mon = L.monday(L.today()), old = L.add(mon, -7);
    return S.ranking.map(r => { const x = r.user_id === S.profile.id ? { ...r, ...rankRow() } : r; return { ...x, me: r.user_id === S.profile.id, week: x.week_start === mon ? x.week_xp : 0, prev: x.week_start === mon ? x.prev_xp : x.week_start === old ? x.week_xp : 0, fire: x.last_day && L.diff(L.today(), x.last_day) <= 1 ? x.streak : 0 }; })
      .sort((a, b) => (mode === 'geral' ? b.xp - a.xp : b.week - a.week || b.xp - a.xp) || a.name.localeCompare(b.name));
  }
  function pushRank() {
    clearTimeout(rankT);
    rankT = setTimeout(async () => { try { const r = rankRow(); await store.saveRanking(r); const me = S.ranking.find(x => x.user_id === S.profile.id); if (me) Object.assign(me, r); } catch (e) { console.error(e); } }, 900);
  }
  function change(fn) {
    const old = stat, d = copy(S.days[S.date] || {}), did = () => JSON.stringify([d.session, d.sets, d.skip]), was = did(); fn(d);
    // Só recalcula quando o treino muda: assim uma ficha nova não apaga o XP de treinos antigos.
    const ses = sessionOf(d); if (did() !== was) d.frac = ses ? L.fraction(S.profile, ses, d, week()) : (d.frac || 0);
    S.days[S.date] = d; recalc();
    store.saveDay(S.date, d); clearTimeout(saveT); saveT = setTimeout(() => store.flush(), 600); pushRank();
    const won = stat.medals.find((m, i) => m.won && !old.medals[i].won);
    const grew = S.date === L.today() && stat.streak > old.streak, t = L.flameOf(stat.streak);
    if (stat.reached && !S.profile.crowned) crown();
    else if (grew && t > L.flameOf(old.streak)) party(Art.flame(t), `Chama ${L.FLAMES[t]}!`, `${stat.streak} dias de ofensiva. ${t === 6 ? 'Você chegou ao nível dourado.' : 'Sua chama mudou de cor.'}`);
    else if (grew) toast(`Ofensiva: ${stat.streak} ${stat.streak === 1 ? 'dia' : 'dias'}!`);
    else if (stat.level.n > old.level.n) toast(`Nível ${stat.level.n} alcançado!`);
    else if (won) toast(`Medalha conquistada: ${won.name}`);
    else if (stat.xp > old.xp) toast(`+${stat.xp - old.xp} XP`);
    hud();
  }
  const week = () => L.weekOf(S.profile, S.date);
  const sessionOf = d => { const p = S.profile.plan.sessions; return d.session === 'none' ? null : p.find(s => s.id === d.session) || (d.session ? null : L.scheduled(S.profile, S.date)); };

  /* ---------- telas ---------- */
  function authView() {
    if (store.demo) return `<main class="gate"><div class="sign">Trilha</div><h1>Sua trilha de treino, um dia de cada vez</h1><p>Você está no modo de teste. Os dados ficam só neste navegador, sem login.</p><button class="cta" data-act="demo">Começar o teste</button></main>`;
    const up = S.owner;
    return `<main class="gate"><div class="sign">Trilha</div><h1>${up ? 'Crie a conta de administrador' : 'Continue sua trilha'}</h1>
    <form id="auth">${up ? `<label>Como quer ser chamado<input name="name" required maxlength="30" autocomplete="nickname"></label>` : ''}
    <label>${up ? 'Crie seu acesso' : 'Acesso'}<input name="login" required autocomplete="username" autocapitalize="none" spellcheck="false">${up ? '<small>É o nome que você vai digitar para entrar. Ex.: ana.treino</small>' : ''}</label>
    <label>Senha<input name="password" type="password" required minlength="${up ? 8 : 1}" autocomplete="${up ? 'new-password' : 'current-password'}">${up ? '<small>Mínimo de 8 caracteres.</small>' : ''}</label>
    ${up ? `<label>Código do administrador<input name="invite" required autocomplete="off" autocapitalize="characters"><small>Aparece no Supabase depois de rodar o schema.sql.</small></label><p class="hint">Esta é a primeira conta. Os outros acessos você cria no painel.</p>` : ''}
    <p class="err" role="alert"></p><button class="cta">${up ? 'Criar conta' : 'Entrar'}</button></form>
    ${up ? '' : '<p class="hint">Não tem acesso ou esqueceu a senha? Fale com quem administra a Trilha.</p>'}</main>`;
  }
  function profileForm(first) {
    const p = S.profile, t = p.targets, d = p.start_date || (L.dow(L.today()) === 1 ? L.today() : L.add(L.monday(L.today()), 7));
    const f = (n, l, v, x = 'inputmode="decimal"') => `<label>${l}<input name="${n}" value="${esc(val(v))}" ${x}></label>`;
    return `<form id="profile"><div class="grid">${f('name', 'Nome', p.name, 'required maxlength="30"')}${f('start_date', 'Início da trilha', d, 'type="date" required')}
    ${f('weeks', 'Duração em semanas (4 a 24)', p.weeks, 'inputmode="numeric" required')}${f('start_weight', 'Peso inicial (kg)', p.start_weight, 'inputmode="decimal" required')}${f('goal_weight', 'Peso que quer alcançar (kg)', p.goal_weight, 'inputmode="decimal" required')}</div>
    <p class="hint" id="pace"></p><label>Medalha ao atingir a meta<select name="gender" required><option value="">Escolha</option>${[['f', 'Deusa Grega (feminino)'], ['m', 'Deus Grego (masculino)'], ['n', 'Divindade Grega (prefiro não informar)']].map(([k, n]) => `<option value="${k}" ${p.gender === k ? 'selected' : ''}>${n}</option>`).join('')}</select><small>Quando você ganhar, ela aparece ao lado do seu nome no ranking.</small></label><h3>Metas por dia</h3><p class="hint">Deixe em branco o que não quiser acompanhar.</p>
    <div class="grid">${f('water', 'Água (L)', t.water)}${f('protein', 'Proteína (g)', t.protein)}${f('sleep', 'Sono (h)', t.sleep)}${f('steps', 'Passos', t.steps)}</div>
    <label class="check"><input type="checkbox" name="share" ${t.share === false ? '' : 'checked'}> Mostrar minha % da meta e a medalha no ranking</label>
    <p class="err" role="alert"></p><button class="cta">${first ? 'Começar a trilha' : 'Salvar perfil'}</button></form>`;
  }
  const shell = body => `<header class="top"><b class="sign">Trilha</b><nav aria-label="Principal">${[['hoje', 'Hoje'], ['progresso', 'Progresso'], ['turma', 'Ranking'], ['ficha', 'Ficha'], ['perfil', 'Perfil']].map(([k, n]) => `<button data-act="tab" data-v="${k}" ${S.tab === k || k === 'ficha' && S.tab === 'montar' || k === 'perfil' && S.tab === 'acessos' ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav><span id="save"></span></header>${store.demo ? '<p class="demo">Modo de teste: os dados ficam só neste navegador.</p>' : ''}${body}`;

  function bars() {
    const p = S.profile, l = stat.level, left = stat.cur == null ? null : Math.abs(stat.cur - p.goal_weight);
    const reached = stat.cur != null && stat.pct === 100;
    return `<div class="weightbar"><div class="row"><h2>${stat.cur == null ? 'Registre seu peso para ver a barra andar' : reached ? (S.profile.crowned || !stat.confirm ? 'Você chegou à sua meta de peso!' : `Meta à vista! Pese-se em mais ${stat.confirm} ${stat.confirm === 1 ? 'dia' : 'dias'} para ganhar a medalha`) : `Faltam ${br(left)} kg para a meta`}</h2><b>${stat.pct}%</b></div>
    <div class="bar big" role="progressbar" aria-label="Progresso da meta de peso" aria-valuenow="${stat.pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${stat.pct}%"></i></div>
    <div class="row small"><span>Início ${br(p.start_weight)} kg</span><span>${stat.cur == null ? '' : `Média atual ${br(stat.cur)} kg`}</span><span>Meta ${br(p.goal_weight)} kg</span></div></div>
    ${streakBlock()}<div class="mini"><div><span>Nível ${l.n}</span><div class="bar"><i style="width:${l.into / l.need * 100}%"></i></div><small>${br(l.need - l.into, 0)} XP para o nível ${l.n + 1}</small></div>
    <div><span>Liga ${L.LEAGUES[stat.league]}</span><small>${br(stat.weekXp, 0)} XP nesta semana</small></div><div><span>${stat.journey} de ${stat.planned} treinos</span><small>desta trilha</small></div></div>${S.tab === 'hoje' ? rankLine() : ''}`;
  }
  function rankLine() {
    const rs = rows('semana'), i = rs.findIndex(r => r.me), up = rs[i - 1]; if (i < 0) return '';
    return `<button class="rankline" data-act="tab" data-v="turma">${Art.shield(stat.league)}<span><b>${i + 1}º no ranking da semana</b><small>${up ? `Faltam ${br(up.week - rs[i].week + 1, 0)} XP para passar ${esc(up.name)}` : rs.length > 1 && rs[i].week ? `${br(rs[i].week - rs[1].week, 0)} XP à frente de ${esc(rs[1].name)}` : 'Some XP para largar na frente'}</small></span><span aria-hidden="true">›</span></button>`;
  }
  function strip() {
    const m = L.monday(S.date), now = L.today();
    return `<div class="strip"><button data-act="day" data-v="${L.add(S.date, -7)}" aria-label="Semana anterior">‹</button>${[0, 1, 2, 3, 4, 5, 6].map(i => { const k = L.add(m, i), s = L.scheduled(S.profile, k), d = S.days[k], done = (d?.frac || 0) >= L.MIN_FRAC; return `<button class="d${done ? ' done' : ''}" data-act="day" data-v="${k}" ${k > now ? 'disabled' : ''} ${k === S.date ? 'aria-current="date"' : ''} aria-label="${fmt(k, { weekday: 'long', day: 'numeric', month: 'long' })}${done ? ', treino concluído' : ''}"><small>${DOW[L.dow(k)]}</small><b>${+k.slice(8)}</b><em>${done ? '✓' : s ? esc(s.id) : '·'}</em></button>`; }).join('')}<button data-act="day" data-v="${L.add(S.date, 7) > now ? now : L.add(S.date, 7)}" ${L.monday(S.date) >= L.monday(now) ? 'disabled' : ''} aria-label="Próxima semana">›</button></div>`;
  }
  function exercise(ex, i, d, w) {
    const p = S.profile, n = L.setsFor(p, ex, i, w), sets = d.sets?.[ex.name] || [], ok = sets.slice(0, n).filter(s => s?.ok).length, skip = d.skip?.[ex.name], open = S.open === i;
    const last = L.lastTime(S.days, ex.name, S.date), rir = L.rirFor(p, ex, w), time = /min|s/.test(ex.reps);
    let h = `<li class="ex${ok >= n || skip ? ' done' : ''}"><button class="exh" id="ex${i}" data-act="open" data-i="${i}" aria-expanded="${open}"><span>${esc(ex.name)}<small>${n} × ${esc(ex.reps)}${rir ? ` · RIR ${esc(rir)}` : ''}</small></span><b>${skip ? 'Pulado' : `${ok}/${n}`}</b></button>`;
    if (!open) return h + '</li>';
    h += '<div class="exb">'; if (ex.tip) h += `<p>${esc(ex.tip)}</p>`;
    if (last) h += `<p class="last">Em ${fmt(last.date, { day: 'numeric', month: 'short' })}: ${last.sets.map(s => `${s.kg ? br(s.kg) + ' kg' : ''}${s.kg && s.reps ? ' × ' : ''}${s.reps || ''}`).join(', ')}. ${L.advice(p, ex, last, w)}</p>`;
    if (!skip) for (let j = 0; j < n; j++) {
      const s = sets[j] || {}, l = last?.sets[Math.min(j, last.sets.length - 1)];
      h += `<div class="set${s.ok ? ' ok' : ''}"><span>${j + 1}ª</span>${time ? '' : `<label><input id="k${i}_${j}" data-set="kg" data-i="${i}" data-j="${j}" inputmode="decimal" value="${val(s.kg)}" placeholder="${val(l?.kg)}" aria-label="Carga da série ${j + 1}"> kg</label>`}<label><input id="r${i}_${j}" data-set="reps" data-i="${i}" data-j="${j}" inputmode="numeric" value="${val(s.reps)}" placeholder="${val(l?.reps)}" aria-label="${time ? 'Tempo' : 'Repetições'} da série ${j + 1}"> ${/min/.test(ex.reps) ? 'min' : time ? 's' : 'reps'}</label><button id="c${i}_${j}" class="tick" data-act="set" data-i="${i}" data-j="${j}" aria-pressed="${!!s.ok}" aria-label="Concluir série ${j + 1}">✓</button></div>`;
    }
    return h + `<button class="link" id="s${i}" data-act="skip" data-i="${i}">${skip ? 'Voltar a fazer este exercício' : 'Parei por causa de dor'}</button>${skip ? '<p class="hint">Conta como cumprido. Respeitar a dor faz parte do treino.</p>' : ''}</div></li>`;
  }
  function painMsg(d) {
    const v = Math.max(0, ...Object.values(d.pain || {}));
    if (!Object.keys(d.pain || {}).length) return '';
    return v >= 6 ? '<p class="light r"><b>Vermelho.</b> Pare o exercício que causa a dor. Se for aguda, irradiar, formigar, inchar ou não melhorar em dias, procure um médico.</p>' : v >= 4 ? '<p class="light y"><b>Amarelo.</b> Reduza a carga de 10% a 20%, diminua a amplitude ou troque o exercício. Se não aliviar em 1 a 2 semanas, procure um fisioterapeuta.</p>' : '<p class="light g"><b>Verde.</b> Pode seguir, com atenção à técnica.</p>';
  }
  function todayView() {
    const p = S.profile, d = S.days[S.date] || {}, w = week(), f = L.phaseOf(p, w), ses = sessionOf(d), before = S.date < L.start(p), after = w > p.weeks;
    const info = before ? `A trilha começa em ${fmt(L.start(p), { day: 'numeric', month: 'long' })}. O que você registrar antes já vale XP.` : after ? 'Você passou da última semana. Para uma nova jornada, mude a data de início no Perfil.' : `Semana ${w} de ${p.weeks}${f ? `, ${f.name}. ${f.focus}` : '.'}`;
    const habit = h => { const [n, u] = HAB[h]; return `<div class="habit" data-h="${h}"><label for="h_${h}">${n}</label><div class="in"><input id="h_${h}" data-day="${h}" inputmode="decimal" value="${val(d[h])}"><span>${u}</span>${h === 'water' ? '<button id="wplus" data-act="water" aria-label="Somar 250 ml de água">+250 ml</button>' : ''}</div><small>meta ${br(p.targets[h])} ${u}</small><div class="bar"><i style="width:${Math.min(100, (d[h] || 0) / p.targets[h] * 100)}%"></i></div></div>`; };
    return `<section class="hero"><div id="map"></div></section><main><p class="phase">${esc(info)}</p><section id="hud">${bars()}</section>${strip()}
    <div class="cols"><section><div class="row"><h2>${ses ? `Treino ${esc(ses.id)}: ${esc(ses.name)}` : 'Dia de descanso'}</h2><b id="pct">${ses ? Math.round((d.frac || 0) * 100) + '%' : ''}</b></div>
    ${p.plan.sessions.length ? `<label class="pick">Treino do dia <select id="pick" data-pick>${p.plan.sessions.map(s => `<option value="${esc(s.id)}" ${ses?.id === s.id ? 'selected' : ''}>${esc(s.id)}: ${esc(s.name)}</option>`).join('')}<option value="none" ${ses ? '' : 'selected'}>Descanso</option></select></label>` : `<p>Sua ficha ainda está vazia. Responda algumas perguntas e a Trilha monta um treino para você.</p><button class="cta" data-act="tab" data-v="montar">Montar meu treino</button>`}
    ${ses ? `<p class="hint">Aqueça 8 minutos antes de começar. O treino conta no mapa a partir de 70% das séries.${ses.note ? ' ' + esc(ses.note) : ''}</p>${shareBtn()}<ol class="exs">${ses.exercises.map((e, i) => exercise(e, i, d, w)).join('')}</ol>` : p.plan.sessions.length ? '<p>Descansar também é progresso. Uma caminhada leve ajuda, e seus registros mantêm a sequência.</p>' : ''}</section>
    <section><h2>Registro do dia</h2><div class="habits"><div class="habit"><label for="h_weight">Peso em jejum</label><div class="in"><input id="h_weight" data-day="weight" inputmode="decimal" value="${val(d.weight)}"><span>kg</span></div><small>+10 XP</small></div><div class="habit"><label for="h_waist">Cintura</label><div class="in"><input id="h_waist" data-day="waist" inputmode="decimal" value="${val(d.waist)}"><span>cm</span></div><small>1 vez por semana</small></div>${L.activeHabits(p).map(habit).join('')}</div>
    <h3>Dor, de 0 a 10</h3>${(p.plan.pain || ['Dor articular']).map((a, i) => `<label class="pain" for="p${i}"><span>${esc(a)}</span><input id="p${i}" type="range" min="0" max="10" data-pain="${esc(a)}" value="${d.pain?.[a] ?? 0}"><output>${d.pain?.[a] ?? '–'}</output></label>`).join('')}<div id="light">${painMsg(d)}</div>
    <label class="notes">Anotações<textarea id="notes" data-notes maxlength="1000" rows="3">${esc(d.notes)}</textarea></label></section></div></main>`;
  }
  function chart(W) {
    const p = S.profile, ks = Object.keys(S.days).filter(k => S.days[k].weight).sort();
    if (!ks.length) return '<p class="hint">O gráfico aparece quando você registrar o primeiro peso.</p>';
    const H = 240, l = 40, r = 14, a = ks[0], span = Math.max(7, L.diff(ks.at(-1), a)), ws = ks.map(k => S.days[k].weight), all = [...ws, p.goal_weight];
    const lo = Math.floor(Math.min(...all) - 1), hi = Math.ceil(Math.max(...all) + 1), x = k => l + (W - l - r) * L.diff(k, a) / span, y = v => 12 + (H - 40) * (hi - v) / (hi - lo);
    const avg = ks.map(k => { const v = ks.filter(q => q <= k && L.diff(k, q) < 7).map(q => S.days[q].weight); return [k, v.reduce((m, n) => m + n, 0) / v.length]; });
    let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Peso de ${br(ws[0])} a ${br(ws.at(-1))} kg, meta ${br(p.goal_weight)} kg">`;
    for (let i = 0; i < 4; i++) { const v = lo + (hi - lo) * i / 3; s += `<path d="M${l},${y(v)}H${W - r}" stroke="#d5ded6"/><text x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${br(v, 0)}</text>`; }
    s += `<path d="M${l},${y(p.goal_weight)}H${W - r}" stroke="#14201b" stroke-dasharray="5 5"/><text x="${W - r}" y="${y(p.goal_weight) - 6}" text-anchor="end">Meta</text><path d="M${avg.map(([k, v]) => `${x(k)},${y(v)}`).join('L')}" fill="none" stroke="#25674b" stroke-width="3"/>`;
    ks.forEach(k => s += `<circle cx="${x(k)}" cy="${y(S.days[k].weight)}" r="4" fill="#ffc629" stroke="#14201b"><title>${fmt(k, { day: 'numeric', month: 'short' })}: ${br(S.days[k].weight)} kg</title></circle>`);
    return s + `<text x="${l}" y="${H - 6}">${fmt(a, { day: 'numeric', month: 'short' })}</text>${ks.length > 1 ? `<text x="${x(ks.at(-1))}" y="${H - 6}" text-anchor="end">${fmt(ks.at(-1), { day: 'numeric', month: 'short' })}</text>` : ''}</svg><p class="hint">Pontos: peso do dia. Linha: média de 7 dias, que ignora as oscilações normais.</p>`;
  }
  function progressView() {
    const p = S.profile, t = L.trend(S.profile, S.days, L.today()), wa = Object.keys(S.days).filter(k => S.days[k].waist).sort(), first = S.days[wa[0]]?.waist, now = S.days[wa.at(-1)]?.waist, best = {};
    for (const k of Object.keys(S.days).sort()) for (const [n, ss] of Object.entries(S.days[k].sets || {})) { const m = Math.max(0, ...ss.filter(s => s?.ok && s.kg).map(s => s.kg)); if (m) { best[n] ||= { a: m, b: m }; best[n].b = Math.max(best[n].b, m); } }
    return `<main><h1>Seu progresso</h1><section id="hud">${bars()}</section>${t ? `<p class="light ${t.bad ? 'y' : 'g'}">${t.text}</p>` : ''}<h2>Peso</h2><div id="chart"></div>
    <div class="cols"><section><h2>Cintura</h2>${wa.length ? `<p class="fact"><b>${br(now)} cm</b> ${wa.length > 1 ? `${now <= first ? br(first - now) + ' cm a menos' : br(now - first) + ' cm a mais'} desde ${fmt(wa[0], { day: 'numeric', month: 'long' })}` : 'primeira medida'}</p>` : '<p class="hint">Meça uma vez por semana, na altura do umbigo.</p>'}
    <h2>Cargas</h2>${Object.keys(best).length ? `<table><thead><tr><th>Exercício</th><th>Início</th><th>Recorde</th></tr></thead><tbody>${Object.entries(best).map(([n, b]) => `<tr><td>${esc(n)}</td><td>${br(b.a)} kg</td><td><b>${br(b.b)} kg</b></td></tr>`).join('')}</tbody></table>` : '<p class="hint">As cargas aparecem quando você der check em séries com peso.</p>'}</section>
    <section><h2>Medalha da meta</h2><div class="goalmedal${p.crowned ? '' : ' locked'}">${Art.medal(p.gender || 'n')}<div><b>${GOD[p.gender || 'n']}</b><small>${p.crowned ? `Conquistada em ${fmt(p.crowned, { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Chegue ao seu peso final, com 3 pesagens em 7 dias para confirmar.'}</small></div></div><h2>Medalhas</h2><ul class="medals">${stat.medals.map(m => `<li class="${m.won ? 'won' : ''}"><i>${m.won ? '✓' : ''}</i><span><b>${m.name}</b><small>${m.how}${m.won || m.goal === 1 ? '' : ` (${m.v}${m.goal === 50 || m.goal === 100 ? '%' : ''} de ${m.goal}${m.goal === 50 || m.goal === 100 ? '%' : ''})`}</small></span></li>`).join('')}</ul></section></div></main>`;
  }
  function crewView() {
    const wk = S.rk === 'semana', rs = rows(S.rk), left = 7 - L.diff(L.today(), L.monday(L.today())), l = stat.league, pts = r => wk ? r.week : r.xp;
    const champ = [...rs].sort((a, b) => b.prev - a.prev)[0], top = rs.slice(0, 3).filter(r => pts(r) > 0), god = r => r.medal ? `<span class="mg" role="img" aria-label="Medalha de ${GOD[r.medal]}" title="Medalha de ${GOD[r.medal]}">${Art.medal(r.medal, true)}</span>` : '';
    const face = r => `<span class="av l${r.league || 0}" aria-hidden="true">${esc([...r.name][0]?.toUpperCase())}</span>`;
    const next = stat.weekXp >= L.UP ? (l < 6 ? `Subida garantida para a liga ${L.LEAGUES[l + 1]} na segunda-feira.` : 'Você está no topo e vai continuar lá.') : l < 6 ? `Faltam ${br(L.UP - stat.weekXp, 0)} XP para subir para a liga ${L.LEAGUES[l + 1]}.` : stat.weekXp >= L.DOWN ? 'Você se mantém na liga máxima.' : `Some mais ${L.DOWN - stat.weekXp} XP para se manter.`;
    return `<main><div class="league">${Art.shield(l)}<div><h1>Liga ${L.LEAGUES[l]}</h1><p>${next}</p><div class="bar"><i style="width:${Math.min(100, stat.weekXp / L.UP * 100)}%"></i></div></div></div>
    <div class="seg" role="group" aria-label="Período do ranking">${[['semana', 'Esta semana'], ['geral', 'Geral']].map(([k, n]) => `<button id="rk_${k}" data-act="rk" data-v="${k}" aria-pressed="${S.rk === k}">${n}</button>`).join('')}</div>
    <p class="hint">${wk ? `${left === 1 ? 'Último dia!' : `Termina em ${left} dias.`} ${champ?.prev ? `Campeão da semana passada: <b>${esc(champ.name)}</b>, com ${br(champ.prev, 0)} XP.` : ''}` : 'XP somado desde o primeiro dia.'}</p>
    ${top.length ? `<div class="podium" aria-hidden="true">${[1, 0, 2].map(i => top[i] ? `<div class="p${i + 1}">${face(top[i])}<b>${esc(top[i].name)}</b><small>${br(pts(top[i]), 0)} XP</small><i>${i + 1}</i></div>` : '<div></div>').join('')}</div>` : '<p>A semana acabou de começar. Quem registrar primeiro sai na frente.</p>'}
    <ol class="rank">${rs.map((r, i) => `<li class="${r.me ? 'me' : ''}"><b class="pos">${i + 1}</b>${face(r)}<span class="who"><b>${esc(r.name)}${r.me ? ' (você)' : ''}${god(r)}</b><small>${L.LEAGUES[r.league || 0]}${r.goal_pct == null ? '' : ` · ${r.goal_pct}% da meta`}</small></span><span class="fire" aria-label="${r.fire} dias de ofensiva">${Art.flame(L.flameOf(r.fire), r.fire > 0)}${r.fire}</span><b class="xp">${br(pts(r), 0)} XP</b></li>`).join('')}</ol>
    <div class="cols"><section><h2>Como ganhar XP</h2><table><tbody><tr><td>Treino, proporcional às séries feitas</td><td>até 100</td></tr><tr><td>Treino 100% completo</td><td>+20</td></tr><tr><td>Cada meta diária batida</td><td>+10</td></tr><tr><td>Peso registrado no dia</td><td>+10</td></tr><tr><td>Cintura, 1 vez por semana</td><td>+10</td></tr><tr><td>Dia completo: metas e treino do dia</td><td>+20</td></tr></tbody></table></section>
    <section><h2>Cores da ofensiva</h2><ul class="flames">${L.FLAMES.map((n, i) => `<li>${Art.flame(i)}<span><b>${n[0].toUpperCase() + n.slice(1)}</b><small>${i ? i * 5 : 1} ${i ? 'dias' : 'dia'}</small></span></li>`).join('')}</ul><p class="hint">Ligas: ${L.UP} XP na semana sobe, menos de ${L.DOWN} desce.</p></section></div></main>`;
  }
  /* ---------- montar treino personalizado ---------- */
  const Q = {
    sex: [['f', 'Feminino'], ['m', 'Masculino'], ['n', 'Prefiro não informar']],
    level: [[1, 'Iniciante', 'Nunca treinou ou tem menos de 6 meses de treino'], [2, 'Intermediário', 'Já conhece os exercícios e sabe escolher as cargas'], [3, 'Avançado', 'Mais de 2 anos de treino constante']],
    paused: [['s', 'Sim, estou voltando agora'], ['n', 'Não, treinei no último mês']],
    goal: [['recomp', 'Recomposição', 'Ganhar músculo e perder gordura ao mesmo tempo'], ['hiper', 'Hipertrofia', 'Ganhar massa muscular'], ['emag', 'Emagrecimento', 'Perder gordura mantendo o músculo'], ['forca', 'Força', 'Levantar mais carga'], ['cond', 'Condicionamento', 'Ter mais fôlego e resistência']],
    minutes: [30, 45, 60, 75, 90].map(n => [n, n + ' min']),
    gear: [[3, 'Academia completa', 'Máquinas, polias, barras e halteres'], [2, 'Casa com pesos', 'Halteres, banco e elásticos'], [1, 'Casa sem pesos', 'Peso do corpo e elásticos']],
    pain: Object.entries(Builder.JOINTS), weak: Object.entries(Builder.MUSCLES).filter(([k]) => !['post', 'lombar'].includes(k)),
    health: [['n', 'Não'], ['s', 'Sim']]
  };
  const STEPS = ['Perfil', 'Nível e tempo de treino', 'Objetivo', 'Frequência e duração', 'Equipamentos', 'Restrições e pontos fracos'];
  const MULTI = ['days', 'pain', 'weak'];
  function newQuiz() {
    const p = S.profile, a = p.plan.answers;
    return { step: 0, trail: 'keep', a: { pain: [], weak: [], days: [], goal2: '', sex: p.gender || '', ...(a && { ...a, paused: a.paused ? 's' : 'n', health: '' }), weight: stat?.cur ? Math.round(stat.cur * 10) / 10 : p.start_weight } };
  }
  const opts = (n, list, multi) => `<div class="opts${list.some(o => o[2]) ? ' tall' : ''}">${list.map(([v, t, d]) => { const on = multi ? S.quiz.a[n].map(String).includes(String(v)) : String(S.quiz.a[n] ?? '') === String(v); return `<label><input type="${multi ? 'checkbox' : 'radio'}" name="${n}" value="${v}" ${on ? 'checked' : ''}><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></label>`; }).join('')}</div>`;
  const group = (title, hint, body) => `<fieldset class="q"><legend>${title}</legend>${hint ? `<p class="hint">${hint}</p>` : ''}${body}</fieldset>`;
  function quizStep() {
    const a = S.quiz.a, f = (n, l, m = 'numeric') => `<label>${l}<input name="${n}" value="${esc(val(a[n]))}" inputmode="${m}" autocomplete="off"></label>`;
    return [
      () => `<div class="grid">${f('age', 'Idade (anos)')}${f('weight', 'Peso atual (kg)', 'decimal')}${f('height', 'Altura (cm)')}</div>${group('Sexo', 'Entra só no cálculo de calorias.', opts('sex', Q.sex))}`,
      () => group('Qual é o seu nível?', '', opts('level', Q.level)) + group('Você está parado há mais de um mês?', '', opts('paused', Q.paused)),
      () => group('Objetivo principal', '', opts('goal', Q.goal)) + group('Objetivo secundário', 'Opcional.', opts('goal2', [['', 'Nenhum'], ...Q.goal.map(o => o.slice(0, 2))])),
      () => group('Em quais dias você pode treinar?', 'Escolha de 2 a 6 dias.', `<div class="dows">${[1, 2, 3, 4, 5, 6, 0].map(n => `<label><input type="checkbox" name="days" value="${n}" ${a.days.includes(n) ? 'checked' : ''}><span>${DOW[n]}</span></label>`).join('')}</div>`) + group('Quanto tempo você tem por treino, no máximo?', 'Já contando o aquecimento.', opts('minutes', Q.minutes)),
      () => group('O que você tem para treinar?', '', opts('gear', Q.gear)),
      () => group('Sente dor em alguma destas articulações?', 'Marque todas que incomodam. Deixe em branco se não sente dor.', opts('pain', Q.pain, true)) + group('Quer dar atenção extra a algum músculo?', 'Opcional, até 2.', opts('weak', Q.weak, true))
        + group('Algum destes casos vale para você?', 'Dor no peito, tontura ou falta de ar ao se esforçar; dor que irradia, formigamento ou travamento; lesão diagnosticada ou cirurgia recente; gravidez ou pós-parto; doença cardíaca, renal, diabetes ou pressão alta.', opts('health', Q.health))
        + `<div id="cleared" ${a.health === 's' ? '' : 'hidden'}><p class="light y">Antes de treinar, converse com um médico ou fisioterapeuta.</p><label class="check"><input type="checkbox" name="cleared" value="1" ${a.cleared ? 'checked' : ''}> Um profissional de saúde já me liberou para treinar</label></div>`
    ][S.quiz.step]();
  }
  // Lê a etapa visível e guarda, para voltar atrás ou trocar de aba sem perder nada.
  function readQuiz(f) {
    const d = new FormData(f), a = S.quiz.a;
    for (const n of new Set([...f.elements].map(e => e.name).filter(Boolean))) a[n] = n === 'days' ? d.getAll(n).map(Number) : MULTI.includes(n) ? d.getAll(n) : d.get(n);
  }
  function quizError() {
    const a = S.quiz.a, n = k => L.num(a[k]), has = k => a[k] !== undefined && a[k] !== null && a[k] !== '';
    return [
      () => !(Number.isInteger(n('age')) && n('age') >= 14 && n('age') <= 90) ? 'Informe a idade, de 14 a 90 anos.' : !(n('weight') >= 30 && n('weight') <= 350) ? 'Informe o peso em kg, entre 30 e 350.' : !(n('height') >= 120 && n('height') <= 230) ? 'Informe a altura em cm, entre 120 e 230. Exemplo: 170.' : !has('sex') ? 'Escolha uma opção em Sexo.' : '',
      () => !has('level') ? 'Escolha o seu nível.' : !has('paused') ? 'Diga se está parado há mais de um mês.' : '',
      () => !has('goal') ? 'Escolha o objetivo principal.' : '',
      () => a.days.length < 2 || a.days.length > 6 ? 'Escolha de 2 a 6 dias.' : !has('minutes') ? 'Escolha a duração do treino.' : '',
      () => !has('gear') ? 'Escolha o que você tem para treinar.' : '',
      () => a.weak.length > 2 ? 'Escolha no máximo 2 músculos.' : !has('health') ? 'Responda à última pergunta para sua segurança.' : a.health === 's' && !a.cleared ? 'Só monto o treino depois que um profissional de saúde liberar você.' : ''
    ][S.quiz.step]();
  }
  function quizPlan() {
    const a = S.quiz.a, p = S.profile, w = L.weekOf(p, L.today()), left = p.weeks - w + 1, fresh = w > 1 && (left < 4 || S.quiz.trail === 'new');
    const clean = { age: L.num(a.age), sex: a.sex, weight: L.num(a.weight), height: L.num(a.height), level: +a.level, paused: a.paused === 's', goal: a.goal, goal2: a.goal2 === a.goal ? '' : a.goal2, days: a.days, minutes: +a.minutes, gear: +a.gear, pain: a.pain, weak: a.weak, health: a.health === 's' };
    const from = fresh ? 1 : Math.max(1, w);
    return { w, left, fresh, ...Builder.build(clean, p.weeks - from + 1, from) };
  }
  function guideHtml(plan) {
    const g = plan.guide, k = n => br(n, 0);
    return `${g.notes.map(n => `<p class="light y">${n}</p>`).join('')}<div class="cols"><section><h2>Séries por semana</h2><table><tbody>${Builder.volume(plan).map(([n, v]) => `<tr><td>${n}</td><td><b>${v}</b></td></tr>`).join('')}</tbody></table><p class="hint">Contagem na fase normal. As semanas leves têm menos séries.</p></section>
    <section><h2>Fases</h2><table><tbody>${plan.phases.map(f => `<tr><td><b>${f.name}</b><small>${f.focus}</small></td><td>${f.from === f.to ? `Semana ${f.from}` : `Semanas ${f.from} a ${f.to}`}</td></tr>`).join('')}</tbody></table></section></div>
    <div class="cols"><section><h2>Como evoluir</h2><p>Mantenha a carga e tente 1 repetição a mais por série. Quando chegar ao topo da faixa em todas as séries, suba a carga de 2,5% a 5% e volte ao início da faixa.</p><p>RIR é quantas repetições ainda sobrariam no fim da série. RIR 2 quer dizer parar quando você faria só mais 2.</p>${g.care.length ? `<h2>Cuidados com a dor</h2>${g.care.map(j => `<p><b>${Builder.JOINTS[j]}.</b> ${Builder.CARE[j]}</p>`).join('')}` : ''}</section>
    ${g.kcal ? `<section><h2>Alimentação</h2><table><tbody><tr><td>Calorias por dia</td><td><b>${k(g.kcal - 100)} a ${k(g.kcal + 100)}</b></td></tr><tr><td>Proteína</td><td><b>${k(g.protein)} g</b></td></tr><tr><td>Gorduras</td><td><b>${k(g.fat)} g</b></td></tr><tr><td>Carboidratos</td><td><b>${k(g.carb)} g</b></td></tr></tbody></table><p class="hint">Estimativa por fórmula, com gasto diário de cerca de ${k(g.keep)} kcal. Ajuste pelo seu peso nas primeiras semanas ou com um nutricionista.</p></section>` : ''}</div>`;
  }
  function quizView() {
    S.quiz ||= newQuiz(); const q = S.quiz, last = STEPS.length;
    if (q.step < last) return `<main class="quiz"><h1>Montar meu treino</h1><p class="hint">Etapa ${q.step + 1} de ${last}</p><div class="bar" aria-hidden="true"><i style="width:${(q.step + 1) / last * 100}%"></i></div><h2 id="qt" tabindex="-1">${STEPS[q.step]}</h2><form id="quiz" novalidate>${quizStep()}<p class="err" role="alert"></p><div class="qnav">${q.step ? '<button type="button" class="ghost" data-act="qback">Voltar</button>' : ''}<button class="cta">${q.step === last - 1 ? 'Montar treino' : 'Continuar'}</button></div></form>${q.step ? '' : '<p class="hint">Suas respostas ficam só com você. Os amigos não veem.</p><button class="link" data-act="tab" data-v="ficha">Prefiro montar a ficha por conta própria</button>'}</main>`;
    const r = quizPlan(), t = r.targets;
    return `<main><h1 id="qt" tabindex="-1">Seu treino está pronto</h1><p class="phase">${r.why}</p>
    ${r.plan.sessions.map((s, i) => `<details class="ses" ${i ? '' : 'open'}><summary><b>${DOW[s.days[0]]}</b><span>Treino ${s.id}: ${s.name}<small>${s.focus} · cerca de ${Builder.minutes(s.exercises)} min</small></span></summary><ul>${s.exercises.map(x => `<li><b>${x.name}</b><span>${x.sets} × ${x.reps}${x.rir ? ` · RIR ${x.rir}` : ''}${x.rest ? ` · descanso ${x.rest} s` : ''}</span><small>${x.tip}</small></li>`).join('')}</ul></details>`).join('')}
    ${guideHtml(r.plan)}
    <form id="useplan">${r.w > 1 ? r.left >= 4 ? `<fieldset class="q"><legend>E a sua trilha?</legend><div class="opts tall">${[['keep', 'Continuar a trilha atual', `O treino novo entra na semana ${r.w} de ${S.profile.weeks}`], ['new', 'Começar uma trilha nova', 'O mapa volta ao início e o peso inicial passa a ser o atual']].map(([v, n, d]) => `<label><input type="radio" name="trail" value="${v}" ${q.trail === v ? 'checked' : ''}><span><b>${n}</b><small>${d}</small></span></label>`).join('')}</div></fieldset>` : '<p class="light g">Sua trilha atual está no fim, então este treino começa uma trilha nova. O mapa volta ao início e o peso inicial passa a ser o atual.</p>' : ''}
    <label class="check"><input type="checkbox" name="targets" checked> Usar também estas metas diárias: ${t.protein ? `${t.protein} g de proteína, ` : ''}${br(t.water)} L de água, ${t.sleep} h de sono e ${br(t.steps)} passos</label>
    <p class="err" role="alert"></p><div class="qnav"><button type="button" class="ghost" data-act="qback">Mudar respostas</button><button class="cta">Usar este treino</button></div></form><p class="hint">Depois você pode trocar exercícios, séries e dias na Ficha. Este plano é educativo e não substitui médico, fisioterapeuta ou nutricionista.</p></main>`;
  }
  function goStep(n) { S.quiz.step = n; render(); scrollTo(0, 0); $('#qt')?.focus({ preventScroll: true }); }

  function planView() {
    const D = S.draft ||= copy(S.profile.plan);
    return `<main><h1>Sua ficha</h1><div class="callout"><div><h2>${S.profile.plan.answers ? 'Refazer meu treino' : 'Treino personalizado'}</h2><p>Responda 6 etapas sobre perfil, objetivo, tempo, equipamentos e dores, e a Trilha monta o treino para você.</p></div><button class="cta" data-act="tab" data-v="montar">${S.quiz?.step ? 'Continuar' : 'Montar meu treino'}</button></div>${S.profile.plan.guide ? `<details class="ses"><summary><span>Resumo do meu plano<small>Volume, fases, evolução e cuidados</small></span></summary>${guideHtml(S.profile.plan)}</details>` : ''}<p class="phase">Ajuste os dias da semana e os exercícios de cada treino.</p><form id="plan">${D.sessions.map((s, i) => `<fieldset><legend>Treino ${esc(s.id)}</legend><label>Nome<input data-p="name" data-i="${i}" value="${esc(s.name)}" maxlength="40" placeholder="Ex.: Pernas"></label>
    <div class="dows">${[1, 2, 3, 4, 5, 6, 0].map(n => `<label><input type="checkbox" data-p="dow" data-i="${i}" value="${n}" ${s.days.includes(n) ? 'checked' : ''}><span>${DOW[n]}</span></label>`).join('')}</div>
    ${s.exercises.map((e, j) => `<div class="pe"><input data-p="ex" data-f="name" data-i="${i}" data-j="${j}" value="${esc(e.name)}" maxlength="60" placeholder="Exercício" aria-label="Exercício"><label>Séries<input data-p="ex" data-f="sets" data-i="${i}" data-j="${j}" value="${e.sets}" inputmode="numeric"></label><label>Reps<input data-p="ex" data-f="reps" data-i="${i}" data-j="${j}" value="${esc(e.reps)}" maxlength="15"></label><label>Descanso (s)<input data-p="ex" data-f="rest" data-i="${i}" data-j="${j}" value="${e.rest}" inputmode="numeric"></label><button type="button" data-act="delex" data-i="${i}" data-j="${j}" aria-label="Remover ${esc(e.name || 'exercício')}">×</button></div>`).join('')}
    <button type="button" class="ghost" data-act="addex" data-i="${i}">Adicionar exercício</button> <button type="button" class="link" data-act="delses" data-i="${i}">Remover treino</button></fieldset>`).join('')}
    <button type="button" class="ghost" data-act="addses">Adicionar treino</button><p class="err" role="alert"></p><button class="cta">Salvar ficha</button></form></main>`;
  }
  /* ---------- painel de acessos (só o administrador) ---------- */
  // Sem letras e números que se confundem, para ditar ou copiar à mão.
  const newPass = () => { const c = 'abcdefghjkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint32Array(12)); return [...b].map((n, i) => (i && i % 4 === 0 ? '-' : '') + c[n % c.length]).join(''); };
  const siteUrl = () => /^http/.test(location.protocol) ? location.origin + location.pathname : '';
  const invite = x => `Oi, ${x.name}! Seu acesso à Trilha${siteUrl() ? ': ' + siteUrl() : ''}\nAcesso: ${x.login}\nSenha: ${x.password}\nDepois de entrar, troque a senha em Perfil.`;
  function accessView() {
    if (!S.profile.is_admin) return '<main><h1>Acesso restrito</h1></main>';
    const us = S.users, x = S.given;
    return `<main><button class="link" data-act="tab" data-v="perfil">‹ Voltar ao Perfil</button><h1>Painel de acessos</h1><p class="phase">Só quem você cadastrar aqui consegue entrar.</p>${store.demo ? '<p class="light y">No modo de teste, os acessos são só uma demonstração.</p>' : ''}
    ${x ? `<section class="given" role="status"><h2 id="given" tabindex="-1">${x.fresh ? 'Acesso criado' : 'Senha trocada'}</h2><pre>${esc(invite(x))}</pre><p class="hint">Copie agora. A senha não aparece de novo.</p><div class="qnav"><button class="cta" data-act="copyacc">Copiar mensagem</button><button class="ghost" data-act="closeacc">Já enviei</button></div></section>` : ''}
    <h2>Novo acesso</h2><form id="access"><div class="grid"><label>Nome<input name="name" required maxlength="30" autocomplete="off"></label><label>Acesso<input name="login" required maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Ex.: ana.treino"></label><label>Senha provisória<input name="password" required minlength="8" maxlength="72" autocomplete="off" value="${newPass()}"></label></div><p class="err" role="alert"></p><button class="cta">Criar acesso</button></form>
    <h2>Acessos${us ? ` (${us.length})` : ''}</h2>${S.usersErr ? `<p class="err">${S.usersErr}</p>` : !us ? '<p class="hint">Carregando…</p>' : `<ul class="access">${us.map(u => `<li><div><b>${esc(u.name)}${u.is_admin ? ' (administrador)' : ''}</b><small>Acesso: ${esc(u.login)}</small><small>${u.is_admin ? 'Seu acesso' : u.blocked ? '<strong>Suspenso</strong>' : u.last_login && !(new Date(u.last_login) - new Date(u.created_at) < 2000) ? `Último login em ${new Date(u.last_login).toLocaleDateString('pt-BR')}` : 'Ainda não entrou'}</small></div>${u.is_admin ? '' : `<div class="accb"><button class="ghost" data-act="accpass" data-id="${esc(u.id)}">Nova senha</button><button class="ghost" data-act="accblock" data-id="${esc(u.id)}">${u.blocked ? 'Reativar' : 'Suspender'}</button><button class="link" data-act="accdel" data-id="${esc(u.id)}">Excluir</button></div>`}</li>`).join('')}</ul>`}</main>`;
  }
  async function loadUsers() { try { S.users = await store.admin.list(); S.usersErr = ''; } catch (e) { console.error(e); S.usersErr = errText(e); } if (S.tab === 'acessos') render(); }
  async function onUser(b, fn) { const u = S.users.find(x => x.id === b.dataset.id); try { if (await fn(u) !== false) await loadUsers(); } catch (e) { console.error(e); toast(errText(e)); } }
  const profileView = () => `<main><h1>Perfil</h1>${S.profile.is_admin ? '<div class="callout"><div><h2>Painel de acessos</h2><p>Crie logins, troque senhas e suspenda ou exclua acessos.</p></div><button class="cta" data-act="tab" data-v="acessos">Abrir painel</button></div>' : ''}${profileForm()}<h2>Conta</h2>${store.demo ? '<button class="link" data-act="del">Apagar os dados de teste</button>' : `<form id="pass"><label>Nova senha<input name="password" type="password" minlength="8" required autocomplete="new-password"></label><p class="err" role="alert"></p><button class="ghost">Trocar senha</button></form><p><button class="ghost" data-act="out">Sair</button></p><button class="link" data-act="del">Excluir minha conta e todos os meus dados</button>`}<p class="hint">A Trilha não substitui médico, nutricionista ou fisioterapeuta.</p></main>`;

  function render() {
    const id = document.activeElement?.id;
    if (!S.profile) app.innerHTML = authView();
    else if (!S.profile.ready) { app.innerHTML = `<main class="gate wide"><div class="sign">Trilha</div><h1>Marque o início e o cume</h1>${profileForm(true)}</main>`; pace(); }
    else {
      recalc(); app.innerHTML = shell({ hoje: todayView, progresso: progressView, turma: crewView, ficha: planView, montar: quizView, perfil: profileView, acessos: accessView }[S.tab]());
      drawMap(); const c = $('#chart'); if (c) c.innerHTML = chart(Math.round(c.clientWidth)); if (S.tab === 'perfil') pace(); showSave();
    }
    if (id) document.getElementById(id)?.focus({ preventScroll: true });
  }
  function hud() {
    const h = $('#hud'); if (h) h.innerHTML = bars(); drawMap(); const d = S.days[S.date] || {};
    document.querySelectorAll('.habit[data-h]').forEach(e => { e.querySelector('.bar i').style.width = Math.min(100, (d[e.dataset.h] || 0) / S.profile.targets[e.dataset.h] * 100) + '%'; });
    const l = $('#light'); if (l) l.innerHTML = painMsg(d);
  }
  function showSave() { const e = $('#save'); if (!e || store.demo) return; e.textContent = { ok: 'Salvo', saving: 'Salvando…', error: 'Não enviado. Guardado neste aparelho.' }[S.save]; e.className = S.save; }
  function pace() {
    const f = $('#profile'), e = $('#pace'); if (!f || !e) return;
    const a = L.num(f.start_weight.value), b = L.num(f.goal_weight.value), w = L.num(f.weeks.value); e.textContent = '';
    if (!a || !b || !w || b >= a) return; const k = (a - b) / w, pc = k / a * 100;
    e.textContent = `Isso dá ${br(k, 2)} kg por semana. ` + (pc > 0.75 ? `É um ritmo rápido demais: até ${br(a * 0.005, 1)} kg por semana é mais sustentável. Aumente as semanas ou aproxime a meta.` : 'É um ritmo sustentável.');
  }

  /* ---------- cronômetro ---------- */
  function rest(sec) {
    clearInterval(timer); const e = $('#timer'); if (!sec) { e.hidden = true; return; } const end = Date.now() + sec * 1000; e.hidden = false;
    const tick = () => { const s = Math.ceil((end - Date.now()) / 1000); if (s <= 0) { clearInterval(timer); e.innerHTML = '<b>Próxima série!</b>'; navigator.vibrate?.([200, 100, 200]); setTimeout(() => { if (e.textContent === 'Próxima série!') e.hidden = true; }, 5000); return; } e.innerHTML = `Descanso <b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b> <button data-act="stop">Pular</button>`; };
    timer = setInterval(tick, 500); tick();
  }

  /* ---------- eventos ---------- */
  const acts = {
    async demo() { await store.start(); await enter(); },
    async tab(b) { if (S.tab === 'ficha' && S.draft && JSON.stringify(S.draft) !== JSON.stringify(S.profile.plan) && b.dataset.v !== 'ficha' && !await ask('Sair sem salvar a ficha?', 'As mudanças que você fez serão perdidas.', 'Sair sem salvar')) return; S.draft = null; S.given = null; S.tab = b.dataset.v; render(); scrollTo(0, 0); if (S.tab === 'acessos') return loadUsers(); if (S.tab === 'turma') { try { await store.flush(); S.ranking = await store.ranking(); if (S.tab === 'turma') render(); } catch { toast('Não consegui atualizar o ranking.'); } } },
    day(b) { S.date = b.dataset.v; S.open = null; render(); }, open(b) { const i = +b.dataset.i; S.open = S.open === i ? null : i; render(); },
    water() { change(d => { d.water = Math.min(15, Math.round(((d.water || 0) + 0.25) * 100) / 100); }); $('#h_water').value = val(S.days[S.date].water); },
    set(b) {
      const i = +b.dataset.i, j = +b.dataset.j, was = S.days[S.date]?.frac || 0; let on, ex, all;
      change(d => {
        const s = sessionOf(d); d.session = s.id; ex = s.exercises[i]; const a = (d.sets ||= {})[ex.name] ||= []; for (let k = 0; k <= j; k++) a[k] ||= {};
        on = a[j].ok = !a[j].ok; if (on && a[j].kg == null) { const l = L.lastTime(S.days, ex.name, S.date), k = j && a[j - 1].kg || l?.sets[Math.min(j, l.sets.length - 1)].kg; if (k) a[j].kg = k; }
        if (on && a[j].reps == null) { const l = L.lastTime(S.days, ex.name, S.date), r = l?.sets[Math.min(j, l.sets.length - 1)].reps; if (r) a[j].reps = r; }
        const n = L.setsFor(S.profile, ex, i, week()); all = a.slice(0, n).filter(x => x?.ok).length >= n;
      });
      if (on && all) { const s = sessionOf(S.days[S.date]); S.open = i + 1 < s.exercises.length ? i + 1 : null; }
      const full = S.days[S.date].frac >= 0.999;
      if (full) rest(0); else if (on && S.date === L.today()) rest(ex.rest); render();
      // Se uma comemoração já abriu, o botão no treino continua disponível.
      if (full && was < 0.999 && !crowning && !$('#party').open) openShare();
    },
    skip(b) { change(d => { const s = sessionOf(d); d.session = s.id; const n = s.exercises[+b.dataset.i].name; d.skip ||= {}; if (d.skip[n]) delete d.skip[n]; else d.skip[n] = true; }); render(); },
    shareink(b) { dark = !!b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('.shot').classList.toggle('lightbg', dark); drawShare().catch(console.error); },
    share: openShare, closeshare() { $('#share').close(); },
    async sendimg() { try { await navigator.share({ files: [shot] }); } catch (e) { if (e.name !== 'AbortError') toast('Não consegui compartilhar. Use Baixar.'); } },
    async copyimg() { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': shot })]); toast('Imagem copiada. Agora cole no story.'); } catch { toast('Não consegui copiar. Use Baixar.'); } },
    saveimg() { const a = document.createElement('a'); a.href = URL.createObjectURL(shot); a.download = shot.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); },
    party() { $('#party').close(); }, rk(b) { S.rk = b.dataset.v; render(); },
    async copyacc() { try { await navigator.clipboard.writeText(invite(S.given)); toast('Mensagem copiada.'); } catch { getSelection().selectAllChildren($('.given pre')); toast('Texto selecionado. Copie com Ctrl+C.'); } },
    closeacc() { S.given = null; render(); },
    accpass(b) { return onUser(b, async u => { if (!await ask('Gerar nova senha?', `A senha atual de ${esc(u.name)} deixa de funcionar.`, 'Gerar senha')) return false; const password = newPass(); await store.admin.password(u.id, password); S.given = { name: u.name, login: u.login, password }; render(); $('#given').focus(); scrollTo(0, 0); }); },
    accblock(b) { return onUser(b, async u => { if (!u.blocked && !await ask('Suspender este acesso?', `${esc(u.name)} não consegue mais fazer login. Se estiver com a página aberta, pode levar até 1 hora para sair. Os dados ficam guardados.`, 'Suspender')) return false; await store.admin.block(u.id, !u.blocked); toast(u.blocked ? 'Acesso reativado.' : 'Acesso suspenso.'); }); },
    accdel(b) { return onUser(b, async u => { if (!await ask('Excluir este acesso?', `Isso apaga a conta e todos os registros de ${esc(u.name)}, e não pode ser desfeito. Para só impedir o login, use Suspender.`, 'Excluir tudo', 'EXCLUIR')) return false; await store.admin.remove(u.id); if (S.given?.login === u.login) S.given = null; toast('Acesso excluído.'); }); },
    stop() { rest(0); }, qback() { const f = $('#quiz'); if (f) readQuiz(f); goStep(S.quiz.step === STEPS.length ? 0 : S.quiz.step - 1); }, addex(b) { S.draft.sessions[+b.dataset.i].exercises.push({ name: '', sets: 3, reps: '10-12', rir: '', rest: 60, tip: '' }); render(); },
    delex(b) { S.draft.sessions[+b.dataset.i].exercises.splice(+b.dataset.j, 1); render(); }, async delses(b) { if (await ask('Remover este treino?', 'O histórico dele continua salvo.', 'Remover')) { S.draft.sessions.splice(+b.dataset.i, 1); render(); } },
    addses() { const id = [...'ABCDEFGHIJ'].find(c => !S.draft.sessions.some(s => s.id === c)); if (id) { S.draft.sessions.push({ id, name: '', days: [], exercises: [{ name: '', sets: 3, reps: '10-12', rir: '', rest: 60, tip: '' }] }); render(); } },
    async out() { if (!await store.signOut()) return toast('Há registros não enviados. Conecte-se à internet antes de sair.'); location.reload(); },
    async del() { if (!await ask(store.demo ? 'Apagar os dados de teste?' : 'Excluir sua conta?', 'Isso apaga todos os seus registros e não pode ser desfeito.', 'Excluir tudo', 'EXCLUIR')) return; try { clearTimeout(rankT); clearTimeout(saveT); await store.remove(); location.reload(); } catch (e) { toast(errText(e)); } }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act](b); });
  document.addEventListener('input', e => {
    const t = e.target, q = t.dataset;
    if (t.type === 'range') t.parentNode.querySelector('output').textContent = t.value;
    if (t.closest('#profile')) pace();
    if (t.closest('#quiz')) { readQuiz(t.form); if (t.name === 'health') $('#cleared').hidden = t.value !== 's'; }
    if (t.name === 'trail') { S.quiz.trail = t.value; const y = scrollY; render(); scrollTo(0, y); $(`[name=trail][value=${t.value}]`).focus({ preventScroll: true }); }
    if (q.p) { const s = S.draft.sessions[+q.i]; if (q.p === 'name') s.name = t.value; else if (q.p === 'dow') s.days = t.checked ? [...s.days, +t.value] : s.days.filter(n => n !== +t.value); else s.exercises[+q.j][q.f] = t.value; }
  });
  document.addEventListener('change', e => {
    const t = e.target, q = t.dataset, good = (min, max) => { const v = L.num(t.value), ok = !t.value.trim() || (v != null && v >= min && v <= max); t.setAttribute('aria-invalid', !ok); if (!ok) toast(`Use um número entre ${br(min)} e ${br(max)}.`); return ok ? { v } : null; };
    if (q.day) { const r = good(...LIMIT[q.day]); if (r) change(d => { if (r.v == null) delete d[q.day]; else d[q.day] = r.v; }); }
    else if ('mins' in q) { const r = good(1, 300); if (r) { change(d => { if (r.v == null) delete d.minutes; else d.minutes = Math.max(1, Math.round(r.v)); }); t.value = burned().min; drawShare().catch(console.error); } }
    else if (q.set) { const r = good(0, q.set === 'kg' ? 600 : 999); if (r) change(d => { const s = sessionOf(d); d.session = s.id; const a = (d.sets ||= {})[s.exercises[+q.i].name] ||= []; for (let k = 0; k <= +q.j; k++) a[k] ||= {}; if (r.v == null) delete a[+q.j][q.set]; else a[+q.j][q.set] = r.v; }); }
    else if (q.pain) change(d => { (d.pain ||= {})[q.pain] = +t.value; });
    else if ('notes' in q) change(d => { d.notes = t.value; });
    else if ('pick' in q) { change(d => { d.session = t.value; if (t.value === 'none') d.frac = 0; }); S.open = null; render(); }
  });
  document.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, err = f.querySelector('.err'), btn = f.querySelector('button:not([type=button])'), v = Object.fromEntries(new FormData(f)); err.textContent = '';
    const fail = m => { err.textContent = m; }; btn.disabled = true;
    try {
      if (f.id === 'auth') { if (S.owner) { if (!await store.signUp(v.name.trim(), v.login, v.password, v.invite)) throw new Error('email_not_confirmed'); } else await store.signIn(v.login, v.password); await enter(); }
      if (f.id === 'access') {
        const x = { name: v.name.trim(), login: v.login, password: v.password, fresh: true }; if (!x.name) return fail('Preencha o nome.');
        x.login = await store.admin.create(x.name, x.login, x.password); S.given = x; await loadUsers(); scrollTo(0, 0); $('#given')?.focus({ preventScroll: true });
      }
      if (f.id === 'pass') { await store.password(v.password); f.reset(); toast('Senha trocada.'); }
      if (f.id === 'profile') {
        const n = k => L.num(v[k]), t = { share: !!v.share }; if (!v.name.trim()) return fail('Preencha seu nome.');
        if (!(Number.isInteger(n('weeks')) && n('weeks') >= 4 && n('weeks') <= 24)) return fail('A duração deve ser de 4 a 24 semanas.');
        for (const k of ['start_weight', 'goal_weight']) if (!(n(k) >= 30 && n(k) <= 350)) return fail('Informe os pesos em kg, entre 30 e 350.');
        if (n('start_weight') === n('goal_weight')) return fail('A meta precisa ser diferente do peso inicial.');
        for (const k in HAB) if (v[k].trim()) { if (n(k) == null || n(k) > HAB[k][2]) return fail(`Confira a meta de ${HAB[k][0].toLowerCase()}.`); if (n(k)) t[k] = n(k); }
        const p = { ...S.profile, name: v.name.trim(), start_date: v.start_date, weeks: n('weeks'), start_weight: n('start_weight'), goal_weight: n('goal_weight'), gender: v.gender, targets: t, ready: true }, first = !S.profile.ready;
        await store.saveProfile(p); S.profile = p; recalc(); pushRank(); crown(); if (first) S.tab = p.plan.sessions.length ? 'hoje' : 'montar'; else toast('Perfil salvo.'); render(); if (first) scrollTo(0, 0);
      }
      if (f.id === 'quiz') { readQuiz(f); const m = quizError(); if (m) return fail(m); goStep(S.quiz.step + 1); }
      if (f.id === 'useplan') {
        const r = quizPlan(), had = S.profile.plan.sessions.length;
        if (had && !await ask('Trocar a ficha atual?', 'O treino novo substitui os treinos que estão na sua ficha. Seus registros e seu XP continuam salvos.', 'Trocar ficha')) return;
        const p = { ...S.profile, plan: r.plan }, now = L.today();
        if (v.targets) p.targets = { ...p.targets, ...r.targets };
        if (r.fresh) { p.start_date = L.dow(now) === 1 ? now : L.add(L.monday(now), 7); p.start_weight = r.plan.answers.weight; }
        await store.saveProfile(p); S.profile = p; S.quiz = null; S.open = null; S.tab = 'hoje'; S.date = now; recalc(); pushRank(); render(); scrollTo(0, 0);
        toast(r.fresh ? 'Treino pronto! Confira sua meta de peso no Perfil.' : 'Treino pronto! Ele já está no seu mapa.');
      }
      if (f.id === 'plan') {
        const D = copy(S.draft), used = new Set();
        for (const s of D.sessions) {
          s.name = s.name.trim(); if (!s.name) return fail(`Dê um nome ao treino ${s.id}.`); if (!s.exercises.length) return fail(`Adicione um exercício ao treino ${s.id}.`);
          for (const d of s.days) { if (used.has(d)) return fail(`Dois treinos estão marcados para ${DOW[d]}. Deixe só um por dia.`); used.add(d); }
          const names = new Set(); for (const x of s.exercises) { x.name = x.name.trim(); x.sets = L.num(x.sets); x.rest = L.num(x.rest) || 0; x.reps = String(x.reps).trim(); if (!x.name || !x.reps) return fail(`Complete os exercícios do treino ${s.id}.`); if (!(Number.isInteger(x.sets) && x.sets >= 1 && x.sets <= 10) || x.rest > 600) return fail(`Confira séries (1 a 10) e descanso (até 600 s) em ${x.name}.`); if (names.has(x.name)) return fail(`${x.name} aparece duas vezes no treino ${s.id}.`); names.add(x.name); }
        }
        const p = { ...S.profile, plan: D }; await store.saveProfile(p); S.profile = p; S.draft = null; recalc(); pushRank(); toast('Ficha salva.'); render();
      }
    } catch (x) { console.error(x); fail(errText(x)); } finally { btn.disabled = false; }
  });
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw && S.profile?.ready) { rw = innerWidth; drawMap(); const c = $('#chart'); if (c) c.innerHTML = chart(c.clientWidth); } });
  setInterval(async () => { if (S.tab !== 'turma' || document.hidden || !S.profile?.ready) return; try { S.ranking = await store.ranking(); if (S.tab === 'turma') render(); } catch { /* tenta de novo no próximo ciclo */ } }, 45000);
  addEventListener('online', () => S.profile && store.flush());
  setInterval(() => { if (S.save === 'error') store.flush(); }, 30000);
  let hid = 0; document.addEventListener('visibilitychange', async () => {
    if (!S.profile?.ready) return; if (document.hidden) { hid = Date.now(); return store.flush(); }
    if (Date.now() - hid < 60000 || ['ficha', 'perfil', 'montar', 'acessos'].includes(S.tab) || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    if (S.seen !== L.today()) { S.date = S.seen = L.today(); S.open = null; }
    try { Object.assign(S, await store.load()); } catch { /* segue com o que já está na tela */ } render();
  });

  async function enter() { if (!await store.session()) { S.profile = null; S.owner = !store.demo && await store.needsOwner(); return render(); } Object.assign(S, await store.load()); render(); store.flush(); if (S.profile.ready) { pushRank(); crown(); } }
  if (!(window.CONFIG?.url && window.CONFIG?.key)) await new Promise(r => { const s = document.createElement('script'); s.src = 'demo.js'; s.onload = s.onerror = r; document.head.append(s); });
  store = makeStore();
  if (!store) { app.innerHTML = '<main class="gate"><h1>Falta configurar</h1><p>Preencha o arquivo config.js com os dados do Supabase e publique de novo.</p></main>'; return; }
  store.status(s => { S.save = s; showSave(); });
  try { await enter(); } catch (e) { console.error(e); app.innerHTML = `<main class="gate"><h1>Não consegui abrir</h1><p>${errText(e)}</p><button class="cta" id="retry">Tentar de novo</button></main>`; $('#retry').onclick = () => location.reload(); }
})();
