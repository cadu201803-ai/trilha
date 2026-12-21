// Monta o treino de cada pessoa a partir das respostas. Funções puras, sem tela nem banco.
(function (root) {
  // e: equipamento mínimo (1 peso do corpo e elásticos, 2 halteres e banco, 3 academia). lv: nível mínimo.
  // no: articulações que o exercício castiga (j joelho, l lombar, o ombro, p punho/cotovelo, q quadril).
  // f: só entra se não houver opção melhor. c: composto. risk: carga só sobe com folga. adj: ajuste para quem tem dor.
  const X = (name, m, e, reps, rest, tip, o = {}) => ({ name, m, e, reps, rest, tip, ...o });
  const LIB = {
    pushH: [
      X('Supino reto com barra', 'peito', 3, '8-12', 120, 'Escápulas para trás; desça a barra até o meio do peito com os pés firmes no chão.', { c: 1, lv: 2, no: 'op' }),
      X('Supino reto na máquina', 'peito', 3, '8-12', 120, 'Escápulas para trás e para baixo; cotovelos a cerca de 45° do tronco.', { c: 1 }),
      X('Supino com halteres, pegada neutra', 'peito', 2, '8-12', 90, 'Palmas voltadas uma para a outra; desça até onde o ombro ficar confortável.', { c: 1 }),
      X('Flexão de braço', 'peito', 1, '8-15', 90, 'Corpo em linha reta; apoie os joelhos se não chegar a 8.', { c: 1, no: 'op', f: 1 }),
      X('Supino em pé com elástico', 'peito', 1, '12-15', 75, 'Elástico preso atrás, na altura do peito; empurre sem encolher os ombros.', { c: 1, f: 1 })],
    pushI: [
      X('Supino inclinado com halteres (30°)', 'peito', 2, '10-12', 90, 'Inclinação baixa poupa o ombro; palmas levemente voltadas uma para a outra.', { c: 1 }),
      X('Flexão com as mãos elevadas', 'peito', 1, '10-15', 75, 'Mãos em um banco firme; quanto mais alto, mais fácil.', { c: 1, no: 'p', f: 1 }),
      X('Supino inclinado com elástico', 'peito', 1, '12-15', 75, 'Elástico preso atrás, embaixo; empurre para cima e à frente.', { c: 1, f: 1 })],
    fly: [
      X('Voador (peck deck)', 'peito', 3, '12-15', 60, 'Cotovelos levemente flexionados; pare se a frente do ombro tracionar.'),
      X('Cross-over na polia', 'peito', 3, '12-15', 60, 'Leve flexão de cotovelo; junte as mãos à frente do esterno.'),
      X('Crucifixo no chão com halteres', 'peito', 2, '12-15', 60, 'O chão limita a descida e protege o ombro.'),
      X('Crucifixo em pé com elástico', 'peito', 1, '12-15', 60, 'Leve flexão de cotovelo; junte as mãos à frente do peito.', { f: 1 })],
    rowH: [
      X('Remada curvada com barra', 'costas', 3, '8-12', 120, 'Tronco inclinado e coluna neutra; puxe a barra em direção ao umbigo.', { c: 1, lv: 2, no: 'l', risk: true }),
      X('Remada baixa, pegada neutra', 'costas', 3, '8-12', 90, 'Peito aberto; puxe os cotovelos ao quadril, sem balançar o tronco.', { c: 1 }),
      X('Remada apoiada no peito', 'costas', 3, '8-12', 90, 'O apoio tira a carga da lombar; puxe os cotovelos para trás.', { c: 1 }),
      X('Remada unilateral com apoio', 'costas', 2, '10-12', 75, 'Joelho e mão no banco; coluna neutra, sem girar o tronco.', { c: 1 }),
      X('Remada sentada com elástico', 'costas', 1, '12-15', 75, 'Elástico preso à frente; puxe os cotovelos para trás e segure 1 s.', { c: 1, f: 1 })],
    pullV: [
      X('Barra fixa', 'costas', 3, '5-10', 120, 'Comece baixando as escápulas; suba até o queixo passar da barra.', { c: 1, lv: 3, no: 'op' }),
      X('Puxada alta, pegada neutra', 'costas', 3, '10-12', 90, 'Comece baixando as escápulas; leve a barra até a clavícula.', { c: 1 }),
      X('Puxada supinada', 'costas', 3, '8-12', 90, 'Cotovelos para baixo e para os lados do tronco.', { c: 1, no: 'p' }),
      X('Puxada alta com elástico', 'costas', 1, '12-15', 75, 'Elástico preso no alto; leve os cotovelos às costelas.', { c: 1, f: 1 })],
    pushV: [
      X('Desenvolvimento com halteres', 'ombro', 2, '8-12', 120, 'Sentado, costas apoiadas; suba sem arquear a lombar.', { c: 1, risk: true, no: 'o' }),
      X('Desenvolvimento na máquina, pegada neutra', 'ombro', 3, '8-12', 120, 'Costas coladas no encosto; pare antes de qualquer pinçamento no ombro.', { c: 1, risk: true }),
      X('Desenvolvimento com elástico', 'ombro', 1, '12-15', 75, 'Pise no elástico; empurre para cima sem arquear a lombar.', { c: 1, risk: true, no: 'o', f: 1 })],
    lat: [
      X('Elevação lateral com halteres', 'ombro', 2, '12-15', 60, 'Suba até a altura do ombro, cotovelo levemente flexionado, sem embalo.', { adj: { o: 'Braços um pouco à frente do corpo e só até onde não doer.' } }),
      X('Elevação lateral na polia', 'ombro', 3, '12-15', 60, 'Tensão constante; sem embalo.', { adj: { o: 'Braço um pouco à frente do corpo e só até onde não doer.' } }),
      X('Elevação lateral com elástico', 'ombro', 1, '12-15', 60, 'Pise no elástico; suba até a altura do ombro.', { f: 1, adj: { o: 'Só até onde não doer.' } })],
    rear: [
      X('Face pull', 'post', 3, '12-15', 60, 'Puxe em direção ao rosto com rotação externa; ombros longe das orelhas.'),
      X('Crucifixo inverso', 'post', 3, '12-15', 60, 'Conduza com os cotovelos; sem encolher o trapézio.'),
      X('Crucifixo inverso com halteres, peito apoiado', 'post', 2, '12-15', 60, 'Peito no banco inclinado; conduza com os cotovelos.'),
      X('Abertura com elástico', 'post', 1, '15-20', 45, 'Braços à frente; afaste as mãos até o elástico tocar o peito.', { f: 1 })],
    bi: [
      X('Rosca direta', 'bi', 2, '10-12', 60, 'Cotovelos fixos ao lado do corpo, sem embalo.', { no: 'p' }),
      X('Rosca martelo', 'bi', 2, '10-12', 60, 'Punho neutro, cotovelos fixos.'),
      X('Rosca martelo com elástico', 'bi', 1, '12-15', 60, 'Pise no elástico; punho neutro e cotovelos fixos.', { f: 1 })],
    tri: [
      X('Tríceps na polia (corda)', 'tri', 3, '10-15', 60, 'Cotovelos colados ao corpo; abra a corda no final.'),
      X('Tríceps francês na polia', 'tri', 3, '10-12', 60, 'Cotovelos apontados para a frente; estenda sem arquear a lombar.', { no: 'op' }),
      X('Tríceps testa com halteres', 'tri', 2, '10-12', 60, 'Braços parados; dobre só o cotovelo.', { no: 'p' }),
      X('Tríceps com elástico', 'tri', 1, '12-15', 60, 'Elástico preso no alto; cotovelos colados ao corpo.', { f: 1 })],
    quad: [
      X('Agachamento livre com barra', 'quad', 3, '8-12', 150, 'Joelhos acompanham a ponta dos pés; coluna neutra do início ao fim.', { c: 1, lv: 2, no: 'jlq', risk: true }),
      X('Leg press 45°', 'quad', 3, '8-12', 120, 'Joelhos acompanham a ponta dos pés; desça só até a lombar permanecer colada ao encosto.', { c: 1, adj: { j: 'Pés mais altos e só a amplitude sem dor.', q: 'Reduza a descida se o quadril pinçar.' } }),
      X('Leg press, pés altos e afastados', 'quad', 3, '10-12', 90, 'Pés altos reduzem a demanda no joelho; sacro sempre apoiado.', { c: 1, adj: { q: 'Reduza a descida se o quadril pinçar.' } }),
      X('Agachamento goblet', 'quad', 2, '10-12', 90, 'Halter junto ao peito; desça entre os joelhos com o tronco firme.', { c: 1, no: 'jq' }),
      X('Agachamento até o banco', 'quad', 1, '10-15', 90, 'Toque no banco de leve e suba; se ficar fácil, segure um peso.', { c: 1, f: 1, adj: { j: 'Use um banco mais alto, na amplitude sem dor.', q: 'Use um banco mais alto, na amplitude sem dor.' } })],
    qiso: [
      X('Cadeira extensora', 'quad', 3, '10-15', 75, 'Pausa de 1 s no topo; não chute.', { adj: { j: 'Use somente a amplitude sem dor.' } }),
      X('Agachamento búlgaro com halteres', 'quad', 2, '8-12/lado', 90, 'Pé de trás no banco; desça reto, com o tronco levemente à frente.', { c: 1, lv: 2, no: 'jq' }),
      X('Afundo com halteres', 'quad', 2, '10-12/lado', 90, 'Passo longo; o joelho de trás desce em direção ao chão.', { c: 1, no: 'jq' }),
      X('Afundo para trás', 'quad', 1, '10-15/lado', 75, 'Passo longo para trás; apoie a mão se faltar equilíbrio.', { no: 'jq', f: 1 }),
      X('Extensão de joelho com elástico', 'quad', 1, '12-15/lado', 60, 'Sentado, elástico no tornozelo; estenda e segure 1 s.', { f: 1, adj: { j: 'Use somente a amplitude sem dor.' } })],
    flex: [
      X('Cadeira flexora (sentado)', 'posterior', 3, '10-12', 90, 'Quadril colado ao banco; volta controlada de 2-3 s.'),
      X('Mesa flexora (deitado)', 'posterior', 3, '8-12', 90, 'Quadril no banco; não levante o quadril para compensar.'),
      X('Flexão de joelho com elástico', 'posterior', 1, '12-15', 60, 'Deitado de bruços, elástico no tornozelo; volta controlada.', { f: 1 }),
      X('Ponte com deslize de calcanhar', 'posterior', 1, '8-12', 75, 'Quadril no alto; deslize os calcanhares para longe e volte devagar.', { f: 1, no: 'jl' })],
    hinge: [
      X('Terra romeno com barra', 'posterior', 3, '8-12', 120, 'Coluna neutra, quadril para trás, barra rente à coxa; desça só até o joelho.', { c: 1, risk: true, lv: 2, no: 'lq' }),
      X('Terra romeno com halteres', 'posterior', 2, '8-12', 120, 'Coluna neutra, quadril para trás, halteres rente à coxa; desça só até o joelho.', { c: 1, risk: true, no: 'l' }),
      X('Pull-through na polia', 'posterior', 3, '12-15', 75, 'De costas para a polia; leve o quadril para trás e contraia o glúteo na volta.', { c: 1 }),
      X('Pull-through com elástico', 'posterior', 1, '12-15', 75, 'Elástico preso atrás, embaixo; leve o quadril para trás com a coluna neutra.', { c: 1, f: 1 })],
    glute: [
      X('Elevação pélvica (hip thrust)', 'gluteo', 3, '8-12', 90, 'Queixo recolhido, costelas para baixo; a força vem do glúteo, não da lombar.', { c: 1 }),
      X('Elevação pélvica com halter', 'gluteo', 2, '10-15', 90, 'Costas no banco, halter no quadril; suba até alinhar o tronco.', { c: 1 }),
      X('Ponte de glúteo', 'gluteo', 1, '15-20', 60, 'Costelas para baixo; segure 2 s no topo. Se ficar fácil, use uma perna.', { c: 1, f: 1 })],
    abd: [
      X('Cadeira abdutora', 'gluteo', 3, '12-15', 60, 'Tronco levemente inclinado à frente; controle a volta.'),
      X('Abdução de quadril com elástico', 'gluteo', 1, '15-20/lado', 45, 'Elástico acima dos joelhos; abra sem girar o quadril.', { f: 1 })],
    calf: [
      X('Panturrilha sentado', 'pant', 3, '10-15', 60, 'Alongue embaixo e pause 1 s no topo.'),
      X('Panturrilha em pé', 'pant', 3, '10-15', 60, 'Amplitude total, pausa de 1 s embaixo.'),
      X('Panturrilha em pé com halteres', 'pant', 2, '12-15', 60, 'Na ponta de um degrau; pausa de 1 s embaixo.'),
      X('Panturrilha unilateral', 'pant', 1, '12-20/lado', 45, 'Na ponta de um degrau, com a mão apoiada na parede.', { f: 1 })],
    core: [
      X('Prancha', 'core', 1, '30-45 s', 45, 'Glúteo contraído, costelas para baixo; não deixe a lombar afundar.'),
      X('Pallof press (polia)', 'core', 3, '10/lado', 45, 'Resista à rotação; costelas para baixo.'),
      X('Prancha lateral', 'core', 1, '20-30 s/lado', 30, 'Quadril alto, ombro empilhado sobre o cotovelo.', { no: 'o' }),
      X('Dead bug', 'core', 1, '8-12/lado', 45, 'Lombar colada ao chão; estenda braço e perna opostos devagar.')],
    low: [
      X('Hiperextensão 45°', 'lombar', 3, '12-15', 60, 'Suba até alinhar o corpo; não hiperestenda a lombar.', { no: 'l' }),
      X('Bird dog', 'lombar', 1, '8-12/lado', 45, 'De quatro apoios; estenda braço e perna opostos sem girar o quadril.')],
    cardio: [
      X('Cardio zona 2: bicicleta ou elíptico', 'cardio', 3, '15-20 min', 0, 'Ritmo em que você consegue conversar.', { adj: { j: 'Evite corrida enquanto houver dor no joelho.' } }),
      X('Cardio zona 2: caminhada rápida', 'cardio', 1, '15-20 min', 0, 'Ritmo em que você consegue conversar.', { f: 1, adj: { j: 'Prefira terreno plano e evite corrida.' } })]
  };
  // Cada vaga: movimento e prioridade (1 fica sempre que couber no tempo; 3 sai primeiro).
  const SES = {
    U1: ['Superior (força)', 'Peito, costas e ombros', 'pushH1 rowH1 pushI2 pullV1 lat2 tri3 rear3'],
    L1: ['Inferior (quadríceps)', 'Quadríceps, glúteos e core', 'quad1 flex1 qiso2 glute1 calf3 core2'],
    U2: ['Superior (volume)', 'Costas, ombros e braços', 'rowH1 pushV1 pullV1 fly2 rear3 bi2 tri2'],
    L2: ['Inferior (posterior)', 'Posterior, glúteos e lombar', 'flex1 hinge1 quad2 abd3 low3 calf2 core2'],
    E: ['Complemento + cardio', 'Ombro lateral, braços, core e gasto calórico', 'fly2 rowH2 lat1 rear3 bi1 tri1 core2 cardio1'],
    F1: ['Corpo inteiro (agachar)', 'Pernas, peito e costas', 'quad1 pushH1 rowH1 flex2 lat2 bi3 tri3 core2'],
    F2: ['Corpo inteiro (quadril)', 'Posterior, costas e peito', 'hinge1 pullV1 pushI1 qiso2 rear3 tri3 bi3 core2'],
    F3: ['Corpo inteiro (ombros)', 'Ombros, glúteos e costas', 'glute1 pushV1 rowH1 quad1 flex2 lat3 calf3 core2'],
    P1: ['Peito, ombro e tríceps', 'Empurrar, com ênfase no peito', 'pushH1 pushI1 pushV2 lat2 tri1 fly3'],
    C1: ['Costas e bíceps', 'Puxar, com ênfase na largura', 'pullV1 rowH1 rear2 bi1 low3 core2'],
    G1: ['Pernas (quadríceps)', 'Quadríceps e posterior', 'quad1 hinge1 qiso2 flex2 calf2 abd3'],
    P2: ['Ombro, peito e tríceps', 'Empurrar, com ênfase no ombro', 'pushV1 pushI1 fly2 lat1 tri1'],
    C2: ['Costas e braços', 'Puxar, com ênfase na espessura', 'rowH1 pullV1 rear2 bi1 low3 core3'],
    G2: ['Pernas (posterior e glúteos)', 'Glúteos e posterior', 'glute1 flex1 quad1 abd2 calf2 core3']
  };
  const SPLIT = { 2: ['F1', 'F2'], 3: ['F1', 'F2', 'F3'], 4: ['U1', 'L1', 'U2', 'L2'], 5: ['U1', 'L1', 'U2', 'L2', 'E'], 6: ['P1', 'C1', 'G1', 'P2', 'C2', 'G2'] };
  // Vaga extra para o músculo que a pessoa quer priorizar, nos treinos daquela região que ainda não o têm.
  const FOCUS = { peito: 'fly', costas: 'rowH', ombro: 'lat', bi: 'bi', tri: 'tri', quad: 'qiso', posterior: 'flex', gluteo: 'glute', pant: 'calf', core: 'core' };
  const REGION = { U: 'peito costas ombro bi tri', L: 'quad posterior gluteo pant core' };
  const WHY = {
    2: 'Com 2 dias, cada treino trabalha o corpo inteiro, para nenhum grupo ficar uma semana sem estímulo.',
    3: 'Com 3 dias, treinar o corpo inteiro faz cada grupo receber estímulo mais de uma vez por semana.',
    4: 'Com 4 dias, superior e inferior se alternam e cada grupo é treinado 2 vezes por semana.',
    5: 'Com 5 dias, superior e inferior se alternam, cada grupo é treinado 2 vezes, e o quinto dia é um complemento mais leve.',
    6: 'Com 6 dias, a semana repete empurrar, puxar e pernas 2 vezes, com sessões mais focadas.'
  };
  const MUSCLES = { peito: 'Peito', costas: 'Costas', ombro: 'Ombros', post: 'Ombro posterior', bi: 'Bíceps', tri: 'Tríceps', quad: 'Quadríceps', posterior: 'Posterior de coxa', gluteo: 'Glúteos', pant: 'Panturrilha', core: 'Core', lombar: 'Lombar' };
  const JOINTS = { j: 'Joelho', l: 'Lombar', o: 'Ombro', p: 'Punho ou cotovelo', q: 'Quadril' };
  const CARE = {
    j: 'Reduza a amplitude no leg press, na extensora e nos agachamentos. Evite agachamento profundo, saltos e corrida até a dor ceder.',
    l: 'Prefira remadas com apoio. Evite flexionar o tronco com carga e levantar peso do chão sem aquecer.',
    o: 'Use pegada neutra e suba os braços só até a altura do ombro. Evite puxada por trás da nuca, remada alta e elevação frontal.',
    p: 'Mantenha o punho reto e prefira pegada neutra. Evite apoiar o peso do corpo com o punho dobrado.',
    q: 'Reduza a profundidade se sentir pinçar na virilha. Evite passadas longas e agachamento profundo até a dor ceder.'
  };

  function phases(n, from, a) {
    const ramp = a.level === 1 || a.paused ? 2 : 1, m = n - ramp - 1, b = Math.max(1, Math.ceil((m + 1) / 6)), size = Array(b).fill(1), w = i => i % 2 ? 5 : 3;
    for (let k = m - (b - 1) - b; k > 0; k--) { let best = 0; for (let i = 1; i < b; i++) if (size[i] / w(i) < size[best] / w(best)) best = i; size[best]++; }
    const out = []; let at = from;
    const put = (len, name, mode, rir, focus) => { out.push({ from: at, to: at + len - 1, name, mode, rir, focus }); at += len; };
    put(ramp, 'Ramp-up', 'ramp', '3-4', a.level === 1 ? 'Aprender a técnica e descobrir cargas, com folga.' : 'Reaprender a técnica, descobrir cargas e testar a tolerância das articulações.');
    size.forEach((len, i) => {
      if (i) put(1, 'Deload', 'deload', '4', 'Metade das séries e carga 10% menor, para dissipar a fadiga.');
      if (i % 2 && a.level > 1) put(len, 'Sobrecarga', 'over', '1-2', 'Pico de estímulo, com 1 série extra nos 2 primeiros exercícios.');
      else put(len, i % 2 ? 'Progressão' : 'Base', 'full', '2-3', 'Subir carga ou repetições toda semana.');
    });
    put(1, 'Reavaliação', 'deload', '4', 'Metade das séries. Compare medidas e cargas com o começo.');
    return out;
  }
  const isCardio = x => x.m === 'cardio';
  const secs = x => isCardio(x) ? +/-(\d+)/.exec(x.reps)[1] * 60 : x.sets * ((/lado/.test(x.reps) ? 60 : 40) + x.rest) + 60;
  // Aquecimento de 8 min + séries, descansos e troca de aparelho. extra: conta a série a mais da Sobrecarga.
  const minutes = (xs, extra) => Math.round(8 + (xs.reduce((t, x) => t + secs(x), 0) + (extra ? xs.slice(0, 2).reduce((t, x) => t + (isCardio(x) ? 0 : 40 + x.rest), 0) : 0)) / 60);

  function food(a) {
    const bmi = a.weight / (a.height / 100) ** 2, k = Math.min(1, 32 / bmi) * a.weight;
    const water = Math.min(4, Math.max(2, Math.round(a.weight * 0.03 * 2) / 2)), base = { water, sleep: a.age < 18 ? 8 : 7, steps: 8000 };
    if (a.health || a.age < 18) return { targets: base, bmi };
    const bmr = 10 * a.weight + 6.25 * a.height - 5 * a.age + ({ m: 5, f: -161 }[a.sex] ?? -78);
    const keep = bmr * (a.days.length < 4 ? 1.4 : a.days.length < 6 ? 1.5 : 1.55), lean = bmi < 20;
    const f = { recomp: 0.83, emag: 0.8, hiper: 1.08, forca: 1, cond: 1 }[a.goal], cut = f < 1 && !lean;
    const kcal = Math.round(Math.max(bmr, keep * (lean ? Math.max(1, f) : f)) / 50) * 50, protein = Math.round(k * 1.8 / 10) * 10, fat = Math.round(k * 0.8 / 5) * 5;
    return { targets: { ...base, protein }, bmi, cut, lean: lean && f < 1, kcal, keep: Math.round(keep / 50) * 50, protein, fat, carb: Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 40) * 10) };
  }

  function build(a, weeks, from = 1) {
    const used = {}, level = a.level, extra = level > 1, limit = a.minutes, cardioGoal = ['emag', 'cond'], wantsCardio = cardioGoal.includes(a.goal) || cardioGoal.includes(a.goal2);
    const pick = (slot, inSession) => {
      const ok = LIB[slot].filter(x => x.e <= a.gear && (x.lv || 1) <= level && ![...(x.no || '')].some(j => a.pain.includes(j)) && !inSession.has(x.name));
      const good = ok.filter(x => !x.f), list = good.length ? good : ok;
      return list.sort((x, y) => (used[x.name] || 0) - (used[y.name] || 0))[0];
    };
    const order = [...a.days].sort((x, y) => (x + 6) % 7 - (y + 6) % 7);
    const sessions = SPLIT[order.length].map((key, n) => {
      const [name, focus, slots] = SES[key], seen = new Set(); let xs = [];
      const list = slots.split(' ').map(s => [s.slice(0, -1), +s.at(-1)]);
      for (const m of a.weak) if ((!REGION[key[0]] && !'PCG'.includes(key[0]) || REGION[key[0]]?.includes(m)) && !list.some(([slot]) => LIB[slot][0].m === m)) list.splice(-1, 0, [FOCUS[m], 1]);
      if (wantsCardio && !slots.includes('cardio')) list.push(['cardio', 1]);
      for (const [slot, pr] of list) {
        const x = pick(slot, seen); if (!x) continue; seen.add(x.name);
        const weak = a.weak.includes(x.m), c = !!x.c; let { reps, rest } = x, sets = c ? (level === 3 ? 4 : 3) : level === 1 ? 2 : 3;
        const strong = a.goal === 'forca' ? c : a.goal2 === 'forca' && c && !xs.length;
        if (strong && x.e > 1 && !x.risk && reps === '8-12') { reps = level > 1 && !a.pain.length ? '4-6' : '6-8'; rest = 150; }
        if (a.goal === 'cond' && /^\d+-\d+$/.test(reps)) { if (c) reps = '12-15'; rest = Math.min(rest, 60); }
        if (weak) sets = Math.min(4, sets + 1);
        if (limit <= 30) rest = Math.min(rest, 90);
        const card = isCardio(x); if (card) { sets = 1; if (key !== 'E') reps = '8-12 min'; }
        const tip = [x.tip, ...a.pain.map(j => x.adj?.[j])].filter(Boolean).join(' ');
        xs.push({ name: x.name, sets, reps, rir: card ? '' : x.risk ? '2-3' : level === 1 ? '2-3' : c || slot === 'core' ? '2' : '1-2', rest, tip, m: x.m, ...(c && { compound: true }), ...(x.risk && { risk: true }), pr: weak || slot === 'rear' && a.pain.includes('o') ? pr - 1 : pr });
      }
      // Ajusta ao tempo: primeiro tira séries dos acessórios menos importantes, depois exercícios inteiros.
      const low = f => xs.filter(f).sort((p, q) => q.pr - p.pr || xs.indexOf(q) - xs.indexOf(p))[0];
      while (minutes(xs, extra) > limit) {
        const t = low(x => !x.compound && !isCardio(x) && x.sets > 2);
        if (t && t.pr > 1) { t.sets--; continue; }
        const d = xs.length > 4 && low(x => x.pr > 1) || t || low(x => x.sets > 2) || low(isCardio) || xs.length > 3 && low(() => true);
        if (!d) break;
        if (d.sets > 2 && !(d.pr > 1 && xs.length > 4)) d.sets--; else xs = xs.filter(x => x !== d);
      }
      xs.forEach(x => { used[x.name] = (used[x.name] || 0) + 1; delete x.pr; });
      return { id: 'ABCDEF'[n], name, focus, days: [order[n]], exercises: xs };
    });
    const f = food(a), notes = [];
    if (a.health) notes.push('Você marcou uma condição de saúde. Mostre este treino ao profissional que te liberou e siga os limites que ele definir. Por isso, não calculei calorias nem proteína.');
    if (a.age < 18) notes.push('Antes dos 18 anos, treine com supervisão de um professor. Por isso, não calculei calorias nem proteína.');
    if (a.age >= 60) notes.push('Depois dos 60, suba as cargas com mais calma e vale fazer um check-up antes de começar.');
    if (level === 1 && a.days.length > 4) notes.push('Para quem está começando, 3 ou 4 dias por semana já dão ótimo resultado. Se o cansaço acumular, tire um dia.');
    if (f.lean) notes.push('Seu peso já é baixo para a sua altura, então o plano não sugere comer menos.');
    if (a.gear === 1) notes.push('Sem pesos, aproxime-se do limite de repetições e troque por um elástico mais forte quando chegar ao topo da faixa.');
    const { targets, bmi, ...guide } = f;
    return {
      targets, why: WHY[order.length],
      plan: { advice: !!f.cut, pain: a.pain.length ? a.pain.map(j => JOINTS[j]) : ['Dor articular'], phases: phases(weeks, from, a), sessions, answers: a, guide: { ...guide, notes, care: a.pain } }
    };
  }
  // Séries por semana de cada grupo muscular, na fase normal.
  function volume(plan) {
    const v = {}; for (const s of plan.sessions) for (const x of s.exercises) if (MUSCLES[x.m]) v[x.m] = (v[x.m] || 0) + (+x.sets || 0) * s.days.length;
    return Object.keys(MUSCLES).filter(m => v[m]).map(m => [MUSCLES[m], v[m]]);
  }
  root.Builder = { build, volume, minutes, MUSCLES, JOINTS, CARE, LIB };
})(typeof window === 'undefined' ? globalThis : window);
