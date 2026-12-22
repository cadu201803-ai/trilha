// Imagem do treino para os stories: PNG com fundo transparente, desenhado no próprio aparelho.
(function () {
  const W = 1080, H = 1160, PAD = 64, INK = '#14201b', SIGN = '#ffc629';
  const face = (w, px) => `${w} ${px}px "${w === 700 ? 'Barlow Condensed' : 'Barlow'}", "Arial Narrow", sans-serif`;

  // dark: texto preto, para fotos claras. n e total: treino atual e total da trilha (null fora dela). rise(t): altura do relevo, com t e resultado de 0 a 1.
  async function draw({ n, total, kcal, rise, dark }) {
    const FG = dark ? INK : '#fff';
    await Promise.all([document.fonts.load(face(700, 100)), document.fonts.load(face(600, 40))]).catch(() => {});
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    // Sombra leve em tudo, para o texto se destacar da foto.
    const shade = () => { g.shadowColor = dark ? 'rgba(255,255,255,.55)' : 'rgba(8,18,14,.5)'; g.shadowBlur = 22; g.shadowOffsetY = dark ? 0 : 3; };
    const text = (s, x, y, font, color) => { g.font = font; g.fillStyle = color; g.fillText(s, x, y); return x + g.measureText(s).width; };
    shade(); g.textBaseline = 'alphabetic'; g.lineJoin = g.lineCap = 'round';

    text('Treino', PAD, 118, face(700, 76), FG);
    const end = text(String(n), PAD - 8, 410, face(700, 380), FG);
    if (total) text('/' + total, end + 10, 410, face(700, 170), FG);

    // Trilha: o mesmo relevo do mapa, com o trecho percorrido em amarelo.
    const x0 = PAD + 14, x1 = W - PAD - 60, y0 = 890, y1 = 330, STEPS = 240;
    const at = t => [x0 + (x1 - x0) * t, y0 - (y0 - y1) * rise(t)];
    const path = to => { const k = Math.max(1, Math.round(STEPS * to)); g.beginPath(); for (let i = 0; i <= k; i++) g.lineTo(...at(to * i / k)); };
    const pos = total ? Math.min(1, n / total) : 1, [mx, my] = at(pos), [fx, fy] = at(1);
    path(1); g.strokeStyle = FG; g.lineWidth = 9; g.setLineDash([2, 24]); g.stroke(); g.setLineDash([]);
    path(pos); g.strokeStyle = SIGN; g.lineWidth = 16; g.stroke();
    g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 112); g.strokeStyle = FG; g.lineWidth = 9; g.stroke();
    g.beginPath(); g.moveTo(fx, fy - 114); g.lineTo(fx + 66, fy - 88); g.lineTo(fx, fy - 62); g.closePath(); g.fillStyle = SIGN; g.fill();
    g.beginPath(); g.arc(mx, my, 25, 0, 7); g.fillStyle = FG; g.fill();
    g.shadowColor = 'transparent'; g.beginPath(); g.arc(mx, my, 15, 0, 7); g.fillStyle = dark ? '#fff' : INK; g.fill(); shade();

    const kx = text(kcal.toLocaleString('pt-BR'), PAD, 1060, face(700, 132), FG);
    text('kcal', kx + 16, 1060, face(700, 66), FG);
    text('gasto estimado', PAD, 1112, face(600, 38), FG);

    // Placa da Trilha, igual à do site.
    g.font = face(700, 62); const w = g.measureText('Trilha').width + 82, x = W - PAD - w, y = 1024, h = 88;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + w - 28, y); g.lineTo(x + w, y + h / 2); g.lineTo(x + w - 28, y + h); g.lineTo(x, y + h); g.closePath(); g.fillStyle = SIGN; g.fill();
    g.shadowColor = 'transparent'; text('Trilha', x + 26, y + 64, face(700, 62), INK);
    return c;
  }
  window.Share = { draw };
})();
