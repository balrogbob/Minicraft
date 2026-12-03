// Quests (v50 later 2): every village has two jobs going, new every three days, offered by any of its villagers
// (in the trade panel). Take up to three at a time; they're kept in your quest log (J) and marked on the map.
//   deliver  carry a parcel to another village, and hand it to anyone there
//   fetch    find a thing lost at a ruin or a shipwreck nearby, and bring it back
//   gather   a big order: bring a lot of one thing
//   hunt     defeat creatures of one kind (not in peaceful)
// The jobs come from the world's seed, the village and the three days, so they're the same each time you look.
import { CHUNK } from './terrain.js';

export const QUEST_DAYS = 3, MAX_QUESTS = 3;
export const periodOf = (day) => Math.floor((day - 1) / QUEST_DAYS);
const VILLAGE_REGION = 64;

function hashOf(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// a little generator of numbers in [0, 1), from a seed
function rng(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pickOf = (r, a) => a[Math.floor(r() * a.length)];

export const HUNT_KINDS = { gloomling: ['gloomling', 'gloomlings', 6], thornspitter: ['thornspitter', 'thornspitters', 4], mossback: ['mossback', 'mossbacks', 2], spider: ['cave spider', 'cave spiders', 5], moth: ['cinder moth', 'cinder moths', 4] };
const HUNT_WHY = {
  gloomling: 'Gloomlings have been creeping round the houses at night',
  thornspitter: 'Thornspitters keep shooting at the shepherds',
  mossback: 'A mossback trampled the fences last night',
  spider: 'Cave spiders have been coming up out of the mine',
};
const LOST_WHO = ['grandmother', 'grandfather', 'great-aunt', 'old uncle', 'mother', 'father'];
const DELIVER_WHAT = ['a parcel of letters', 'a bundle of seeds', 'some mended clothes', 'a jar of honey', 'a present for a cousin', 'a sack of tools'];

// Nearby places (ruins and wrecks within about 280 blocks of the village), worked out once per village.
const placeCache = new Map();
function placesNear(g, v) {
  const key = `${v.x},${v.z}`;
  if (placeCache.has(key)) return placeCache.get(key);
  const out = [], cx0 = Math.floor(v.x / CHUNK), cz0 = Math.floor(v.z / CHUNK), R = 17;
  for (let cz = cz0 - R; cz <= cz0 + R; cz++) for (let cx = cx0 - R; cx <= cx0 + R; cx++) {
    const r = g.ruinAt?.(cx, cz);
    if (r) out.push({ place: 'ruin', x: r.x + 3, y: r.y, z: r.z + 3 });
    const w = g.wreckAt?.(cx, cz);
    if (w) out.push({ place: 'wreck', x: w.x + 2, y: w.y, z: w.z });
  }
  const near = out.map((p) => ({ ...p, d: Math.hypot(p.x - v.x, p.z - v.z) })).filter((p) => p.d > 40).sort((a, b) => a.d - b.d);
  placeCache.set(key, near);
  return near;
}
// Other villages 100 to 600 blocks away.
const townCache = new Map();
function villagesNear(g, v) {
  const key = `${v.x},${v.z}`;
  if (townCache.has(key)) return townCache.get(key);
  const out = [], rx0 = Math.floor(v.x / VILLAGE_REGION), rz0 = Math.floor(v.z / VILLAGE_REGION), R = 9;
  for (let rz = rz0 - R; rz <= rz0 + R; rz++) for (let rx = rx0 - R; rx <= rx0 + R; rx++) {
    const h = g.villageHead(rx, rz);
    if (!h) continue;
    const d = Math.hypot(h.x - v.x, h.z - v.z);
    if (d >= 100 && d <= 600) out.push([rx, rz, d]);
  }
  out.sort((a, b) => a[2] - b[2]);
  townCache.set(key, out);
  return out;
}

// The two jobs a village has going in a period. ids: { coin, parcel, heirlooms: [...], gather: [[id, n, coins], ...] }.
export function questOffers(g, v, period, ids, peaceful) {
  const key = `${v.x},${v.z}`, r = rng(hashOf(`${g.seed}:${key}:${period}`));
  const out = [];
  const kinds = ['deliver', 'fetch', 'gather', 'hunt'].filter((k) => !(k === 'hunt' && peaceful));
  for (let k = 0; k < 2; k++) {
    let kind = pickOf(r, kinds);
    if (k === 1 && out[0]?.kind === kind) kind = kinds[(kinds.indexOf(kind) + 1) % kinds.length]; // (two different jobs)
    const q = { id: `${key}:${period}:${k}`, kind, home: { key, name: v.name, x: v.x, z: v.z } };
    if (kind === 'deliver') {
      const towns = villagesNear(g, v);
      if (towns.length) {
        const [rx, rz, d] = towns[Math.floor(r() * Math.min(4, towns.length))];
        const t = g.villageAt(rx, rz);
        if (t && t.name !== v.name) { // (not a village of the same name: that would be confusing)
          q.to = { key: `${t.x},${t.z}`, name: t.name, x: t.x, z: t.z };
          q.item = ids.parcel; q.n = 1;
          q.coins = 3 + Math.round(d / 40);
          q.text = `Take ${pickOf(r, DELIVER_WHAT)} to ${t.name}`;
          out.push(q); continue;
        }
      }
      q.kind = kind = 'gather'; // (no village near enough: a big order instead)
    }
    if (kind === 'fetch') {
      const ps = placesNear(g, v);
      if (ps.length) {
        const p = ps[Math.floor(r() * Math.min(5, ps.length))];
        q.spot = { place: p.place, x: p.x, y: p.y, z: p.z };
        q.item = pickOf(r, ids.heirlooms); q.n = 1;
        q.coins = 5 + Math.round(p.d / 40);
        q.book = true;
        q.who = pickOf(r, LOST_WHO);
        q.text = p.place === 'wreck' ? `Find my ${q.who}'s ${ids.name(q.item).toLowerCase()}: it went down with a ship off the coast`
          : `Find my ${q.who}'s ${ids.name(q.item).toLowerCase()}: it was lost at the old ruin`;
        out.push(q); continue;
      }
      q.kind = kind = 'gather';
    }
    if (kind === 'hunt') {
      const mob = pickOf(r, Object.keys(HUNT_KINDS)), [, many, n] = HUNT_KINDS[mob];
      q.mob = mob; q.n = n;
      q.coins = 4 + n * (mob === 'mossback' ? 4 : 2);
      q.text = `${HUNT_WHY[mob]}: defeat ${n} ${many}`;
      out.push(q); continue;
    }
    const [item, n, coins] = pickOf(r, ids.gather);
    q.kind = 'gather'; q.item = item; q.n = n; q.coins = coins;
    q.text = `We need ${n} × ${ids.name(item)} for the village`;
    out.push(q);
  }
  return out;
}

// Where a quest leads you next: [x, z, what] or null.
export function questTarget(q) {
  if (q.kind === 'deliver') return [q.to.x, q.to.z, q.to.name];
  if (q.kind === 'fetch' && !q.found) return [q.spot.x, q.spot.z, q.spot.place === 'wreck' ? 'the shipwreck' : 'the ruin'];
  if (q.kind === 'hunt' && (q.got ?? 0) < q.n) return null;
  if ((q.kind === 'lair' || q.kind === 'dungeon') && !q.got) return [q.spot.x, q.spot.z, q.spot.name];
  if (q.kind === 'escort') return [q.to.x, q.to.z, q.to.name];
  return [q.home.x, q.home.z, q.home.name];
}

// A quest from a save, checked over.
export function loadQuest(q) {
  if (!q || typeof q.id !== 'string' || !['deliver', 'fetch', 'gather', 'hunt', ...BOUNTY_KINDS].includes(q.kind) || !q.home || ![q.home.x, q.home.z].every(Number.isFinite)) return null;
  if ((q.kind === 'deliver' || q.kind === 'escort') && !(q.to && [q.to.x, q.to.z].every(Number.isFinite))) return null;
  if ((q.kind === 'fetch' || q.kind === 'lair' || q.kind === 'dungeon') && !(q.spot && [q.spot.x, q.spot.y, q.spot.z].every(Number.isFinite))) return null;
  if (q.kind === 'lair' && !TALE_LAIRS[q.spot.kind]) return null;
  if (!Number.isInteger(q.n) || !Number.isFinite(q.coins)) return null;
  return { ...q, text: String(q.text ?? '').slice(0, 200), got: Number.isInteger(q.got) ? q.got : 0, found: !!q.found };
}

// ---------- (village polish 2) tavern tales ----------
// Each tavern's innkeeper has one story to tell: someone in their family went after a lair long ago and never
// came home. The tale runs in three steps: find their journal at a ruin or wreck near the village, defeat what
// guards the lair the journal tells of, and go back to the tavern with the end of the story. A tale comes from
// the world's seed and the village, so it's always the same one; you can follow one tale at a time.
const TELLERS = ['Hesper', 'Odo', 'Marigold', 'Brannoc', 'Tamsin', 'Wendel', 'Isolde', 'Corwin', 'Petra', 'Aldous', 'Rowena', 'Fennick'];
const TALE_WHO = ['grandfather', 'grandmother', 'great-uncle', 'great-aunt', 'elder brother', 'elder sister'];
const TALE_YEARS = ['forty', 'thirty', 'fifty', 'sixty'];
const TALE_WHY = ['sure there was gold enough down there to buy the whole valley', 'wanting to see the thing that guards it, just once',
  'with a map bought off a travelling tinker', 'meaning to put an end to the thing once and for all'];
export const TALE_LAIRS = { tomb: ['the old tomb under the sands', 'The Dune Warden'], crypt: ['the frozen crypt', 'The Frost Wraith'], fortress: ['the fire fortress down by the lava', 'The Ember Lord'] };
// the lairs within about 380 blocks of a place, nearest first
const lairCache = new Map();
function lairsNear(g, x, z) {
  const key = `${x},${z}`;
  if (lairCache.has(key)) return lairCache.get(key);
  const cx0 = Math.floor(x / CHUNK), cz0 = Math.floor(z / CHUNK), R = 24, out = [];
  for (let cz = cz0 - R; cz <= cz0 + R; cz++) for (let cx = cx0 - R; cx <= cx0 + R; cx++) {
    const L = g.lairAt?.(cx, cz);
    if (L) out.push({ kind: L.kind, x: L.x, y: L.y, z: L.z, d: Math.hypot(L.x - x, L.z - z) });
  }
  out.sort((a, b) => a.d - b.d);
  lairCache.set(key, out);
  return out;
}
const lairNear = (g, x, z) => lairsNear(g, x, z)[0] ?? null;
const taleCache = new Map();
// A village's tale: { id, teller, who, text, spot, lair, coins } or null (no ruin, wreck or lair near enough).
export function taleFor(g, v) {
  const key = `${v.x},${v.z}`;
  if (taleCache.has(key)) return taleCache.get(key);
  const r = rng(hashOf(`${g.seed}:${key}:tale`)), ps = placesNear(g, v);
  let tale = null;
  if (ps.length) {
    const p = ps[Math.floor(r() * Math.min(5, ps.length))], L = lairNear(g, p.x, p.z);
    if (L) {
      const teller = pickOf(r, TELLERS), who = pickOf(r, TALE_WHO), [lairName, guard] = TALE_LAIRS[L.kind];
      const at = p.place === 'wreck' ? 'the wreck of a ship off the coast' : 'the old ruin';
      tale = {
        id: `${key}:tale`, home: { key, name: v.name, x: v.x, z: v.z }, teller, who, lairName, guard,
        text: `My ${who} went looking for ${lairName} ${pickOf(r, TALE_YEARS)} years ago, ${pickOf(r, TALE_WHY)}, and never came home. The last trace anyone found was at ${at}.`,
        spot: { place: p.place, x: p.x, y: p.y, z: p.z }, lair: { kind: L.kind, x: L.x, y: L.y, z: L.z },
        coins: 20 + Math.round((p.d + Math.hypot(L.x - p.x, L.z - p.z)) / 30),
      };
    }
  }
  taleCache.set(key, tale);
  return tale;
}
// What a tale asks of you now (by its step: 0 the journal, 1 the lair, 2 home again) and where: [x, z, what].
export function taleStep(t) {
  if (t.step === 0) return [`Look for your way to ${t.lairName}: find ${t.teller}'s ${t.who}'s journal at ${t.spot.place === 'wreck' ? 'the shipwreck' : 'the ruin'}`, [t.spot.x, t.spot.z, t.spot.place === 'wreck' ? 'the shipwreck' : 'the ruin']];
  if (t.step === 1) return [`The journal leads to ${t.lairName}: defeat ${t.guard}, who guards it`, [t.lair.x, t.lair.z, t.lairName]];
  return [`Go back to ${t.home.name} and tell ${t.teller} how the story ends`, [t.home.x, t.home.z, t.home.name]];
}
// A tale from a save, checked over.
export function loadTale(t) {
  if (!t || typeof t.id !== 'string' || !t.home || !t.spot || !t.lair || ![t.home.x, t.home.z, t.spot.x, t.spot.y, t.spot.z, t.lair.x, t.lair.y, t.lair.z].every(Number.isFinite)) return null;
  if (!TALE_LAIRS[t.lair.kind] || !Number.isFinite(t.coins)) return null;
  const s = (v, n = 60) => String(v ?? '').slice(0, n);
  return { ...t, teller: s(t.teller), who: s(t.who), lairName: s(t.lairName), guard: s(t.guard), text: s(t.text, 400), step: [0, 1, 2].includes(t.step) ? t.step : 0 };
}

// ---------- (village polish 3) the tavern's bounty board ----------
// Two bounties at each tavern, new every three days, worth more than the villagers' jobs (and taking one of your
// three places for them):
//   lair     put an end to the guardian of a lair near the village
//   dungeon  beat the Mossback King in an old dungeon near the village
//   escort   ride guard on the wagon to a village you've been to: something's waiting on the road
// A lair or dungeon bounty is claimed back at the tavern once its shrine has gone quiet; an escort pays on arrival.
// towns: the villages you've been to, [{ key, name, x, z }].
const DUNGEON_WHY = ['Something big has been heard roaring under the hill', 'The miners won\'t go down any more: a mossy king walks the old halls',
  'Livestock keep going missing near the old dungeon'];
const ESCORT_WHY = ['The wagoner wants a guard on the road', 'There\'s been trouble on the road: the wagoner will pay for a guard',
  'A wagon of goods needs a guard'];
function dungeonsNear(g, v) {
  const cx0 = Math.floor(v.x / CHUNK), cz0 = Math.floor(v.z / CHUNK), R = 18, out = [];
  for (let cz = cz0 - R; cz <= cz0 + R; cz++) for (let cx = cx0 - R; cx <= cx0 + R; cx++) {
    const d = g.dungeonAt?.(cx, cz);
    if (d) out.push({ x: d.x, y: d.y, z: d.z, d: Math.hypot(d.x - v.x, d.z - v.z) });
  }
  return out.sort((a, b) => a.d - b.d);
}
export const BOUNTY_KINDS = ['lair', 'dungeon', 'escort'];
export function bountyOffers(g, v, period, towns, peaceful) {
  const key = `${v.x},${v.z}`, r = rng(hashOf(`${g.seed}:${key}:${period}:bounty`)), out = [];
  const lairs = lairsNear(g, v.x, v.z).filter((L) => L.d > 30), dungeons = dungeonsNear(g, v).filter((d) => d.d > 30);
  const away = towns.filter((t) => t.key !== key).map((t) => ({ ...t, d: Math.hypot(t.x - v.x, t.z - v.z) })).filter((t) => t.d >= 80 && t.d <= 900);
  const kinds = BOUNTY_KINDS.filter((k) => (k === 'lair' ? lairs.length : k === 'dungeon' ? dungeons.length : away.length && !peaceful));
  for (let k = 0; k < 2 && kinds.length; k++) {
    const kind = kinds.splice(Math.floor(r() * kinds.length), 1)[0];
    const q = { id: `${key}:${period}:b${k}`, kind, home: { key, name: v.name, x: v.x, z: v.z }, n: 1, bounty: true };
    if (kind === 'lair') {
      const L = lairs[Math.floor(r() * Math.min(4, lairs.length))], [lairName, guard] = TALE_LAIRS[L.kind];
      q.spot = { kind: L.kind, x: L.x, y: L.y, z: L.z, name: lairName };
      q.coins = 30 + Math.round(L.d / 20); q.book = true;
      q.text = `Bounty: put an end to ${guard} in ${lairName}`;
    } else if (kind === 'dungeon') {
      const d = dungeons[Math.floor(r() * Math.min(4, dungeons.length))];
      q.spot = { kind: 'dungeon', x: d.x, y: d.y, z: d.z, name: 'the old dungeon' };
      q.coins = 18 + Math.round(d.d / 25);
      q.text = `Bounty: ${pickOf(r, DUNGEON_WHY)}. Beat the Mossback King`;
    } else {
      const t = away[Math.floor(r() * Math.min(5, away.length))];
      q.to = { key: t.key, name: t.name, x: t.x, z: t.z };
      q.coins = 12 + Math.round(t.d / 40);
      q.text = `Bounty: ${pickOf(r, ESCORT_WHY)}. Ride on the wagon to ${t.name}`;
    }
    out.push(q);
  }
  return out;
}

// ---------- (E4) The Old Ways ----------
// The quest that teaches you to make a portal key: three waystone shards, at the two old ruins or wrecks nearest where
// it starts and in the nearest old dungeon, brought back to a waygate. A spot that can't be found is left null (its
// shard turns up straight away).
export const OLD_WAYS_STEPS = 4; // 0..2 a shard each, 3 back to a gate (4: done)
export function oldWaysSpots(g, x, z) {
  const cx0 = Math.floor(x / CHUNK), cz0 = Math.floor(z / CHUNK), R = 24, places = [], dungeons = [];
  for (let cz = cz0 - R; cz <= cz0 + R; cz++) for (let cx = cx0 - R; cx <= cx0 + R; cx++) {
    const r = g.ruinAt?.(cx, cz);
    if (r) places.push({ place: 'ruin', x: r.x + 3, y: r.y, z: r.z + 3 });
    const w = g.wreckAt?.(cx, cz);
    if (w) places.push({ place: 'wreck', x: w.x + 2, y: w.y, z: w.z });
    const d = g.dungeonAt?.(cx, cz);
    if (d) dungeons.push({ place: 'dungeon', x: d.x, y: d.y, z: d.z });
  }
  const near = (list) => list.map((p) => ({ ...p, d: Math.hypot(p.x - x, p.z - z) })).sort((a, b) => a.d - b.d).map(({ d, ...p }) => p);
  const ps = near(places), ds = near(dungeons);
  return [ps[0] ?? null, ps[1] ?? null, ds[0] ?? null];
}
export const OLD_WAYS_PLACE = { ruin: 'the old ruin', wreck: 'the shipwreck', dungeon: 'the old dungeon' };
// what it asks of you now, and where ([x, z, name] or null)
export function oldWaysStep(o) {
  if (o.step < 3) {
    const s = o.spots[o.step];
    const n = ['first', 'second', 'third'][o.step];
    return [s ? `Find the ${n} waystone shard, at ${OLD_WAYS_PLACE[s.place]}` : `Find the ${n} waystone shard`, s ? [s.x, s.z, OLD_WAYS_PLACE[s.place]] : null];
  }
  return ['Bring the three waystone shards to a waygate', null];
}
export function loadOldWays(o) {
  if (!o || !Number.isInteger(o.step) || o.step < 0 || o.step > OLD_WAYS_STEPS || !Array.isArray(o.spots) || o.spots.length !== 3) return null;
  const spot = (s) => (s && OLD_WAYS_PLACE[s.place] && [s.x, s.y, s.z].every(Number.isFinite) ? { place: s.place, x: s.x, y: s.y, z: s.z } : null);
  return { step: o.step, spots: o.spots.map(spot) };
}
