// Dados: Supabase quando configurado, ou navegador no modo de teste.
(function () {
  const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const check = r => { if (r.error) throw r.error; return r.data; };

  // Acesso: nome escolhido pelo administrador. Maiúsculas e acentos não fazem diferença.
  const loginId = v => {
    const id = String(v).trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (id.length < 3 || id.length > 30 || !/^[a-z0-9]+([._-][a-z0-9]+)*$/.test(id)) throw new Error('acesso_invalido');
    return id;
  };

  function cloud(cfg) {
    // O Supabase exige um e-mail por conta. A Trilha monta um interno a partir do acesso; ninguém o vê e nada é enviado a ele.
    const HOST = '@' + new URL(cfg.url).hostname;
    const toEmail = login => loginId(login) + HOST;
    // Contas antigas, criadas com e-mail de verdade, continuam entrando com ele.
    const signInEmail = v => v.includes('@') ? v.trim().toLowerCase() : toEmail(v);
    const sb = supabase.createClient(cfg.url, cfg.key);
    let uid = null, busy = null, onStatus = () => {};
    const key = () => 'trilha:pendente:' + uid;
    async function run() {
      const id = uid, pend = read(key(), {});
      if (!Object.keys(pend).length) return onStatus('ok');
      onStatus('saving');
      try {
        for (const [day, data] of Object.entries(pend)) {
          check(await sb.from('days').upsert({ user_id: id, day, data }));
          const k = 'trilha:pendente:' + id, now = read(k, {});
          if (JSON.stringify(now[day]) === JSON.stringify(data)) { delete now[day]; write(k, now); }
        }
        onStatus(uid && Object.keys(read(key(), {})).length ? 'saving' : 'ok');
      } catch (e) { console.error(e); onStatus('error'); }
    }
    const flush = () => busy ||= run().finally(() => { busy = null; });
    return {
      demo: false, sb,
      status(f) { onStatus = f; },
      async session() { const { data } = await sb.auth.getSession(); uid = data.session?.user.id || null; return uid; },
      async signIn(login, password) { check(await sb.auth.signInWithPassword({ email: signInEmail(login), password })); },
      async signUp(name, login, password, invite) { return !!check(await sb.auth.signUp({ email: toEmail(login), password, options: { data: { name, invite } } })).session; },
      async needsOwner() { return check(await sb.rpc('needs_owner')); },
      admin: {
        async list() { return check(await sb.rpc('admin_list')).map(({ email, ...u }) => ({ ...u, login: email.endsWith(HOST) ? email.slice(0, -HOST.length) : email })); },
        // Cliente separado, só em memória: criar a conta de alguém não derruba o login do administrador.
        async create(name, login, password) {
          const id = loginId(login), email = toEmail(id);
          const invite = check(await sb.rpc('admin_code'));
          const tmp = supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'trilha:novo' } });
          if (!check(await tmp.auth.signUp({ email, password, options: { data: { name, invite } } })).session) throw new Error('confirm_email_on');
          await tmp.auth.signOut({ scope: 'local' });
          return id;
        },
        async password(target, new_password) { check(await sb.rpc('admin_password', { target, new_password })); },
        async block(target, block) { check(await sb.rpc('admin_block', { target, block })); },
        async remove(target) { check(await sb.rpc('admin_delete', { target })); }
      },
      async signOut() { await flush(); if (Object.keys(read(key(), {})).length) return false; await sb.auth.signOut({ scope: 'local' }); uid = null; return true; },
      async password(p) { check(await sb.auth.updateUser({ password: p })); },
      async load() {
        const [p, d, r] = await Promise.all([
          sb.from('profiles').select('*').eq('id', uid).single(),
          sb.from('days').select('day,data').order('day', { ascending: false }).limit(1000),
          sb.from('ranking').select('*')]);
        const days = Object.fromEntries(check(d).map(x => [x.day, x.data]));
        Object.assign(days, read(key(), {}));
        return { profile: check(p), days, ranking: check(r) };
      },
      async ranking() { return check(await sb.from('ranking').select('*')); },
      async saveProfile(p) { const { id, is_admin, ...rest } = p; check(await sb.from('profiles').update(rest).eq('id', uid)); },
      saveDay(day, data) { const q = read(key(), {}); q[day] = data; if (!write(key(), q)) onStatus('error'); },
      flush,
      async saveRanking(row) { check(await sb.from('ranking').update(row).eq('user_id', uid)); },
      async remove() { check(await sb.rpc('delete_my_account')); localStorage.removeItem(key()); await sb.auth.signOut({ scope: 'local' }); uid = null; }
    };
  }

  function demo() {
    const K = 'trilha:teste'; let onStatus = () => {};
    const get = () => read(K, null), set = v => { write(K, v); onStatus('ok'); };
    const mates = [['ex1', 'Exemplo 1', 1480, 9, 22, 290, 340, 2, null], ['ex2', 'Exemplo 2', 610, 3, 41, 120, 410, 1, null], ['ex3', 'Exemplo 3', 5200, 31, 100, 210, 380, 4, 'f'], ['ex4', 'Exemplo 4', 3900, 17, 100, 80, 300, 3, 'm']].map(([user_id, name, xp, streak, goal_pct, week_xp, prev_xp, league, medal]) => ({ user_id, name, xp, streak, goal_pct, week_xp, prev_xp, league, medal, week_start: Logic.monday(Logic.today()), last_day: Logic.today() }));
    const rank = s => [...mates, s.rank];
    return {
      demo: true, status(f) { onStatus = f; },
      async session() { return get() ? 'eu' : null; },
      async start() { set({ profile: { id: 'eu', name: 'Você', ready: false, start_date: null, weeks: 12, start_weight: null, goal_weight: null, targets: DEMO.targets, plan: DEMO.plan }, days: {}, rank: { user_id: 'eu', name: 'Você', xp: 0, streak: 0, goal_pct: 0 } }); },
      admin: {
        async list() { const s = get(); return [{ id: 'eu', name: s.profile.name, login: 'voce', is_admin: true, blocked: false, last_login: new Date().toISOString() }, ...(s.users || []).map(({ email, ...u }) => ({ ...u, login: u.login || email }))]; },
        async create(name, v) { const login = loginId(v), s = get(); s.users ||= []; if (login === 'voce' || s.users.some(u => u.login === login)) throw new Error('already registered'); s.users.push({ id: 'u' + Date.now(), name, login, is_admin: false, blocked: false, last_login: null }); set(s); return login; },
        async password() {}, async block(id, b) { const s = get(); s.users.find(u => u.id === id).blocked = b; set(s); }, async remove(id) { const s = get(); s.users = s.users.filter(u => u.id !== id); set(s); }
      },
      async signOut() { return true; }, async load() { const s = get(); return { ...s, profile: { ...s.profile, is_admin: true }, ranking: rank(s) }; }, async ranking() { return rank(get()); },
      async saveProfile(p) { set({ ...get(), profile: p }); }, saveDay(d, x) { const s = get(); s.days[d] = x; set(s); }, async flush() {},
      async saveRanking(r) { const s = get(); Object.assign(s.rank, r); set(s); }, async remove() { localStorage.removeItem(K); }
    };
  }
  window.makeStore = () => window.CONFIG?.url && window.CONFIG?.key ? cloud(window.CONFIG) : window.DEMO ? demo() : null;
})();
