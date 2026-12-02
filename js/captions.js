// (next D) Sound captions: a short line of text for each sound worth knowing about, with an arrow pointing
// the way it came from when we know where that was. Lines fade after a few seconds; a sound heard again
// while its line is still up just refreshes it (and counts it: "Zombie snarls ×3").
const ARROWS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
const LIFE = 3.5, MAX_LINES = 5;

// which way a point lies from someone facing along yaw: an arrow (↑ = ahead)
export function arrowTo(from, yaw, x, z) {
  const dx = x - from.x, dz = z - from.z;
  if (Math.hypot(dx, dz) < 1.5) return '•';
  const fwd = -dx * Math.sin(yaw) - dz * Math.cos(yaw), side = dx * Math.cos(yaw) - dz * Math.sin(yaw);
  const k = Math.round(Math.atan2(side, fwd) / (Math.PI / 4));
  return ARROWS[(k + 8) % 8];
}

export class Captions {
  constructor(el) {
    this.el = el;
    this.on = false;
    this.lines = []; // { text, arrow, n, t, div }
  }

  show(text, arrow = '') {
    if (!this.on || !text) return;
    let l = this.lines.find((o) => o.text === text);
    if (l) { l.n++; l.t = LIFE; l.arrow = arrow || l.arrow; this.lines.splice(this.lines.indexOf(l), 1); }
    else {
      l = { text, arrow, n: 1, t: LIFE, div: document.createElement('div') };
      l.div.className = 'cap';
      this.el.appendChild(l.div);
    }
    this.lines.unshift(l);
    while (this.lines.length > MAX_LINES) this.lines.pop().div.remove();
    this.draw(l);
    this.el.prepend(l.div);
  }

  draw(l) {
    l.div.innerHTML = `<span class="arrow">${l.arrow || ''}</span><span>${l.text}${l.n > 1 ? ` ×${l.n}` : ''}</span>`;
  }

  update(dt) {
    for (let i = this.lines.length - 1; i >= 0; i--) {
      const l = this.lines[i];
      l.t -= dt;
      l.div.style.opacity = Math.min(1, l.t / 0.8).toFixed(2);
      if (l.t <= 0) { l.div.remove(); this.lines.splice(i, 1); }
    }
  }

  clear() { for (const l of this.lines) l.div.remove(); this.lines = []; }
}

// What each creature's call sounds like, for its caption ("Wolf barks"). Anything else hostile snarls,
// bosses roar, and the rest just call.
export const CALLS = {
  wolf: 'barks', cat: 'meows', horse: 'neighs', chicken: 'clucks', pig: 'grunts', cow: 'moos', sheep: 'bleats', goat: 'bleats',
  duck: 'quacks', buffalo: 'lows', yak: 'lows', camel: 'grumbles', deer: 'calls', villager: 'mutters', trader: 'mutters',
  bee: 'buzzes', owl: 'hoots', bat: 'squeaks', crow: 'caws', dolphin: 'whistles', frog: 'croaks', spider: 'hisses',
  snail: 'squelches', sporeback: 'wheezes', gloomstalker: 'clicks', serpent: 'roars',
};
