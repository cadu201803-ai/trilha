// Regras do jogo: funções puras, sem tela nem banco.
(function (root) {
  const DAY = 864e5, MIN_FRAC = 0.7;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const add = (s, n) => new Date(parse(s) + n * DAY).toISOString().slice(0, 10);
  const diff = (a, b) => Math.round((parse(a) - parse(b)) / DAY);
  const dow = s => new Date(parse(s)).getUTCDay();
  const monday = s => add(s, -((dow(s) + 6) % 7));
  const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
  const num = v => { const s = String(v ?? '').trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null; };

  const start = p => monday(p.start_date);
  const weekOf = (p, date) => Math.floor(diff(date, start(p)) / 7) + 1;
  const phaseOf = (p, w) => (p.plan.phases || []).find(f => w >= f.from && w <= f.to) || null;
  const scheduled = (p, date) => p.plan.sessions.find(s => s.days.includes(dow(date))) || null;
  const perWeek = p => p.plan.sessions.reduce((n, s) => n + s.days.length, 0);

  function setsFor(p, ex, i, week) {
    const f = phaseOf(p, week), n = ex.sets;
    if (!f) return n;
    if (f.mode === 'ramp') return Math.min(n, ex.compound && week === 2 ? 3 : 2);
    if (f.mode === 'deload') return Math.max(1, i % 2 ? Math.floor(n / 2) : Math.ceil(n / 2));
    if (f.mode === 'over') return n + (i < 2 ? 1 : 0);
    return n;
  }
  function rirFor(p, ex, week) {
    if (!ex.rir) return '';
    const f = phaseOf(p, week);
    if (!f || f.mode === 'full') return ex.rir;
    return ex.risk && f.mode === 'over' ? '2 ou mais' : f.rir;
  }
  // Parte do treino cumprida (0 a 1). Pular por dor conta como cumprido.
  function fraction(p, sess, data, week) {
    let done = 0, total = 0;
    sess.exercises.forEach((ex, i) => {
      const n = setsFor(p, ex, i, week); total += n;
      done += data.skip?.[ex.name] ? n : (data.sets?.[ex.name] || []).slice(0, n).filter(s => s?.ok).length;
    });
    return total ? done / total : 0;
  }
  const HABITS = ['water', 'protein', 'sleep', 'steps'];
  const activeHabits = p => HABITS.filter(h => p.targets[h] > 0);

  function dayXP(p, date, d, waistCounted) {
    let xp = 0; const frac = d.frac || 0;
    xp += Math.round(frac * 100); if (frac >= 0.999) xp += 20;
    const hs = activeHabits(p), hit = hs.filter(h => d[h] >= p.targets[h]);
    xp += hit.length * 10;
    if (d.weight) xp += 10;
    if (d.waist && !waistCounted) xp += 10;
    const full = hs.length > 0 && hit.length === hs.length && (!scheduled(p, date) || frac >= MIN_FRAC);
    if (full) xp += 20;
    return { xp, full };
  }
  function level(xp) {
    let n = 1, base = 0, need = 300;
    while (xp >= base + need) { base += need; n++; need += 100; }
    return { n, into: xp - base, need };
  }
  // Um dia entra na ofensiva quando qualquer informação dele é preenchida.
  const filled = d => !!d && (['weight', 'waist', ...HABITS].some(k => d[k] > 0) || !!d.notes?.trim() || Object.keys(d.pain || {}).length > 0 || Object.keys(d.skip || {}).length > 0 || Object.values(d.sets || {}).some(a => a.some(s => s?.ok)));
  const FLAMES = ['vermelha', 'laranja', 'verde', 'azul', 'roxa', 'rosa', 'dourada'];
  const flameOf = n => Math.min(6, Math.floor(n / 5));
  const LEAGUES = ['Bronze', 'Prata', 'Ouro', 'Safira', 'Rubi', 'Esmeralda', 'Diamante'], UP = 400, DOWN = 150;
  function leagueOf(weekXp, mon) {
    const ws = Object.keys(weekXp).sort(); let l = 0;
    if (ws.length) for (let w = ws[0]; w < mon; w = add(w, 7)) { const x = weekXp[w] || 0; if (x >= UP) l = Math.min(6, l + 1); else if (x < DOWN) l = Math.max(0, l - 1); }
    return l;
  }
  const CONFIRM = 3; // pesagens em 7 dias para confirmar a meta e evitar erro de digitação
  function weightNow(p, days) {
    const ks = Object.keys(days).filter(k => days[k].weight && k >= start(p)).sort();
    if (!ks.length) return { avg: null, n: 0 };
    const last = ks.at(-1), w = ks.filter(k => diff(last, k) < 7).map(k => days[k].weight);
    return { avg: w.reduce((a, b) => a + b, 0) / w.length, n: w.length };
  }
  function weekAvg(days, mon) {
    const w = []; for (let i = 0; i < 7; i++) { const x = days[add(mon, i)]?.weight; if (x) w.push(x); }
    return { n: w.length, avg: w.length ? w.reduce((a, b) => a + b, 0) / w.length : null };
  }
  function stats(p, days, now) {
    const keys = Object.keys(days).filter(k => k <= now).sort();
    let xp = 0, workouts = 0, journey = 0, fulls = 0, best = 0, run = 0, prev = null, last = null, prs = 0;
    const waistWeeks = new Set(), max = {}, weekDone = {}, weekXp = {}, mon = monday(now), end = add(start(p), p.weeks * 7);
    for (const k of keys) {
      const d = days[k], wk = monday(k), r = dayXP(p, k, d, waistWeeks.has(wk));
      if (d.waist) waistWeeks.add(wk);
      xp += r.xp; weekXp[wk] = (weekXp[wk] || 0) + r.xp; if (r.full) fulls++;
      if ((d.frac || 0) >= MIN_FRAC) { workouts++; weekDone[wk] = (weekDone[wk] || 0) + 1; if (k >= start(p) && k < end) journey++; }
      for (const [n, sets] of Object.entries(d.sets || {})) {
        const m = Math.max(0, ...sets.filter(s => s?.ok && s.kg).map(s => s.kg));
        if (m) { if (max[n] && m > max[n]) prs++; max[n] = Math.max(max[n] || 0, m); }
      }
      if (filled(d)) { run = prev && diff(k, prev) === 1 ? run + 1 : 1; prev = last = k; best = Math.max(best, run); }
    }
    const streak = last && diff(now, last) <= 1 ? run : 0;
    const planned = perWeek(p) * p.weeks, { avg: cur, n: weighs } = weightNow(p, days), span = p.start_weight - p.goal_weight;
    const pct = cur == null || !span ? 0 : Math.max(0, Math.min(100, Math.round((p.start_weight - cur) / span * 100)));
    const pos = planned ? Math.min(1, journey / planned) : 0;
    const fullWeek = perWeek(p) > 0 && Object.values(weekDone).some(n => n >= perWeek(p));
    const medals = [
      ['Primeiro passo', 'Conclua 1 treino', workouts, 1], ['Semana fechada', 'Todos os treinos de uma semana', +fullWeek, 1],
      ['Sete dias', '7 dias de ofensiva', best, 7], ['Fogo dourado', '30 dias de ofensiva', best, 30],
      ['Carga nova', 'Supere sua carga em um exercício', prs, 1], ['Dez dias completos', 'Treino e hábitos no mesmo dia', fulls, 10],
      ['25 treinos', 'Conclua 25 treinos', workouts, 25], ['Meio caminho', 'Metade dos treinos da trilha', Math.round(pos * 100), 50],
      ['Cume', 'Todos os treinos da trilha', Math.round(pos * 100), 100]
    ].map(([name, how, v, goal]) => ({ name, how, v: Math.min(v, goal), goal, won: v >= goal }));
    return { xp, level: level(xp), workouts, journey, planned, pos, streak, best, last, cur, pct, medals, lit: last === now, weekXp: weekXp[mon] || 0, prevXp: weekXp[add(mon, -7)] || 0, league: leagueOf(weekXp, mon), reached: pct === 100 && weighs >= CONFIRM, confirm: pct === 100 ? Math.max(0, CONFIRM - weighs) : 0 };
  }
  function lastTime(days, name, before) {
    for (const k of Object.keys(days).filter(k => k < before).sort().reverse()) {
      const s = (days[k].sets?.[name] || []).filter(x => x?.ok && (x.kg || x.reps));
      if (s.length) return { date: k, sets: s };
    }
    return null;
  }
  function advice(p, ex, last, week) {
    if (!last) return '';
    const f = phaseOf(p, week), m = /^(\d+)-(\d+)$/.exec(ex.reps);
    if (f?.mode === 'deload') return 'Semana leve: use cerca de 10% menos carga.';
    if (!m || !last.sets.every(s => s.kg)) return '';
    if (last.sets.length > 1 && last.sets.every(s => s.reps >= +m[2])) return 'Você chegou ao topo da faixa: suba a carga de 2,5% a 5%' + (ex.risk ? ', se a técnica estiver limpa.' : '.');
    return 'Mantenha a carga e tente 1 repetição a mais por série.';
  }
  function trend(p, days, now) {
    const m = monday(now), w = [1, 2, 3].map(i => weekAvg(days, add(m, -7 * i)));
    if (w[0].n < 3 || w[1].n < 3) return null;
    const rate = (w[1].avg - w[0].avg) / w[1].avg * 100;
    if (rate > 0.75) return { bad: true, text: `Você perdeu ${rate.toFixed(1).replace('.', ',')}% do peso na última semana, um ritmo rápido demais. ` + (p.plan.advice ? 'Seu plano sugere comer de 150 a 200 kcal a mais por dia para preservar músculo.' : 'Coma um pouco mais e converse com um nutricionista.') };
    if (p.plan.advice && p.goal_weight < p.start_weight && w[2].n >= 3 && w[0].avg >= w[2].avg - 0.1) return { text: 'Seu peso não caiu nas últimas 2 semanas. Seu plano sugere 150 kcal a menos ou 2.000 passos a mais por dia.' };
    return { text: rate >= 0 ? `Média da última semana: ${rate.toFixed(1).replace('.', ',')}% mais leve que a anterior.` : 'A média subiu um pouco na última semana. Variações assim são normais.' };
  }
  // Número do treino na trilha. Fora do período da trilha, conta todos e não mostra o total.
  function workoutNo(p, days, date) {
    const a = start(p), end = add(a, p.weeks * 7), inside = date >= a && date < end;
    const n = Object.keys(days).filter(k => k <= date && (!inside || k >= a) && (days[k].frac || 0) >= MIN_FRAC).length;
    return { n, total: inside ? Math.max(n, perWeek(p) * p.weeks) : null };
  }
  // Gasto estimado: MET × peso × horas. Musculação 3,5 MET e cardio moderado 5 MET. Exercício pulado não gasta.
  function burn(p, sess, d, week, kg) {
    let lift = 8, cardio = 0; // 8 min de aquecimento
    sess.exercises.forEach((ex, i) => {
      if (d.skip?.[ex.name]) return;
      const done = (d.sets?.[ex.name] || []).slice(0, setsFor(p, ex, i, week)).filter(s => s?.ok); if (!done.length) return;
      if (/min/.test(ex.reps)) cardio += done.reduce((t, s) => t + (s.reps || +(ex.reps.match(/\d+/g) || [0]).at(-1)), 0);
      else lift += 1 + done.length * ((/lado/.test(ex.reps) ? 60 : 40) + (ex.rest || 0)) / 60;
    });
    const min = d.minutes || Math.round(lift + cardio), c = Math.min(cardio, min);
    return { min, kcal: Math.round(((min - c) * 3.5 + c * 5) / 60 * kg) };
  }
  root.Logic = { workoutNo, burn, parse, add, diff, dow, monday, today, num, start, weekOf, phaseOf, scheduled, perWeek, setsFor, rirFor, fraction, activeHabits, dayXP, level, weekAvg, stats, lastTime, advice, trend, MIN_FRAC, filled, flameOf, FLAMES, leagueOf, LEAGUES, UP, DOWN };
})(typeof window === 'undefined' ? globalThis : window);
