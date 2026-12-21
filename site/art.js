// Desenhos: chama da ofensiva, escudo da liga e medalha de deus(a) grego(a).
(function () {
  const flame = (tier, lit = true) => `<svg class="flame t${tier}${lit ? '' : ' off'}" viewBox="0 0 80 96" aria-hidden="true">
    ${tier === 6 && lit ? `<g class="rays">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M40,2L43,14H37Z" transform="rotate(${a} 40 52)"/>`).join('')}</g>` : ''}
    <g class="f1"><path d="M42,8C46,24 66,32 66,58C66,77 54,90 40,90C26,90 14,77 14,59C14,46 21,38 25,28C28,33 30,37 31,42C38,34 42,22 42,8Z"/></g>
    <g class="f2"><path d="M43,34C45,45 57,50 57,65C57,78 49,87 40,87C31,87 23,78 23,66C23,58 28,53 30,47C33,50 34,53 35,56C40,50 43,43 43,34Z"/></g>
    <g class="f3"><path d="M41,57C43,63 49,66 49,74C49,82 45,86 40,86C35,86 31,81 31,75C31,68 38,65 41,57Z"/></g></svg>`;

  const shield = l => `<svg class="shield l${l}" viewBox="0 0 40 46" aria-hidden="true"><path class="s1" d="M20,2L37,8V23C37,34 30,41 20,45C10,41 3,34 3,23V8Z"/><path class="s2" d="M20,2L37,8V23C37,34 30,41 20,45Z"/><path class="s3" d="M9,30L16,18L21,25L25,20L31,30Z"/></svg>`;

  // m: deus com barba e louros. f: deusa com diadema e cabelos longos. n: coroa de louros.
  function medal(g, small) {
    const leaf = [...Array(9)].map((_, i) => { const a = 200 - i * 17; return `<ellipse cx="0" cy="-70" rx="4.6" ry="10" transform="rotate(${a} 0 0) translate(0 0) rotate(38 0 -70)"/>`; }).join('');
    const key = [...Array(24)].map((_, i) => `<path d="M-6,-91V-85H4V-89H0" transform="rotate(${i * 15})"/>`).join('');
    const face = '<path class="skin" d="M-19,-18C-19,-38 19,-38 19,-18V2C19,16 9,25 0,25C-9,25 -19,16 -19,2Z"/>';
    const eyes = '<g class="ln"><path d="M-14,-11Q-9,-15 -4,-11M4,-11Q9,-15 14,-11"/><path d="M-12,-5Q-9,-8 -5,-5M5,-5Q9,-8 12,-5"/><path d="M0,-9V4L-4,6"/></g>';
    const crown = '<g class="gold2">' + [-1, 1].map(s => [0, 1, 2, 3].map(i => `<ellipse cx="${s * (6 + i * 7)}" cy="${-37 + i * i * 1.7}" rx="7" ry="3.4" transform="rotate(${s * (12 + i * 17)} ${s * (6 + i * 7)} ${-37 + i * i * 1.7})"/>`).join('')).join('') + '</g>';
    const art = {
      m: `<path class="robe" d="M-46,58C-42,36 -22,30 0,30C22,30 42,36 46,58C34,68 18,73 0,73C-18,73 -34,68 -46,58Z"/><path class="fold" d="M-34,42C-14,46 12,56 26,68M-20,35C0,40 22,48 38,62"/><path class="hair" d="M-24,-2C-32,-10 -29,-24 -25,-30C-22,-44 -10,-48 0,-47C10,-48 22,-44 25,-30C29,-24 32,-10 24,-2Z"/>${face}<path class="hair" d="M-20,-1C-24,16 -18,34 -9,39C-6,46 6,46 9,39C18,34 24,16 20,-1C16,8 10,9 6,8Q0,5 -6,8C-10,9 -16,8 -20,-1Z"/><path class="skin" d="M-6,14Q0,11 6,14Q0,19 -6,14Z"/><path class="fold" d="M-12,18Q-10,30 -5,36M12,18Q10,30 5,36M0,24V40"/>${eyes}${crown}`,
      f: `<path class="hair" d="M-24,-24C-36,-4 -28,10 -36,24C-42,36 -34,48 -24,50L24,50C34,48 42,36 36,24C28,10 36,-4 24,-24C20,-46 -20,-46 -24,-24Z"/><path class="skin" d="M-8,18H8V36L22,44C10,56 -10,56 -22,44L-8,36Z"/><path class="robe" d="M-46,58C-42,46 -32,42 -20,40C-10,54 10,54 20,40C32,42 42,46 46,58C34,68 18,73 0,73C-18,73 -34,68 -46,58Z"/><path class="fold" d="M-28,46Q-14,64 0,66Q14,64 28,46"/>${face}<path class="hair" d="M-20,-8C-20,-30 -8,-33 0,-33C8,-33 20,-30 20,-8C27,-28 14,-46 0,-46C-14,-46 -27,-28 -20,-8Z"/>${eyes}<path class="lip" d="M-6,13Q-3,10 0,12Q3,10 6,13Q0,19 -6,13Z"/><path class="gold2" d="M-23,-27Q0,-40 23,-27L21,-34L13,-37L9,-44L4,-40L0,-52L-4,-40L-9,-44L-13,-37L-21,-34Z"/><circle class="gold2" cx="-21" cy="8" r="3"/><circle class="gold2" cx="21" cy="8" r="3"/>`,
      n: `<path class="gold2" d="M0,-44L12,-14L44,-12L19,8L28,40L0,22L-28,40L-19,8L-44,-12L-12,-14Z"/>`
    }[g] || '';
    return `<svg class="god" viewBox="-104 -104 208 208" aria-hidden="true"><circle class="c1" r="100"/><circle class="c2" r="94"/>${small ? '' : `<g class="key">${key}</g>`}<circle class="c3" r="80"/><g class="leaf">${leaf}<g transform="scale(-1 1)">${leaf}</g></g><g transform="translate(0 -4) scale(.92)">${art}</g></svg>`;
  }
  window.Art = { flame, shield, medal };
})();
