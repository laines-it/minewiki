const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const source = (file) => readFileSync(join(__dirname, file), "utf8");
const {
  WORLD: w,
  guides,
  builds,
  schools,
  kits,
  rarity,
} = vm.runInNewContext(
  source("world.js") +
    "\n" +
    source("guides.js") +
    "\n;({WORLD,guides,builds,schools,kits,rarity})",
);
const ids = (arr) => arr.map((x) => x.id);
const targets = new Set([
  ...ids(w.places),
  ...ids(w.mobs),
  ...ids(w.spells),
  ...guides.map((g) => g[0]),
  ...w.recipes.map((r) => r[0].split(":")[1]),
]);
for (const section of [w.places, w.mobs, w.spells])
  assert.equal(section.length, new Set(ids(section)).size);
for (const p of w.places) {
  assert(p.level >= 1 && p.level <= 5 && p.art >= 1 && p.art <= 36, p.id);
  if (p.eye)
    assert(
      w.recipes.some((r) => r[0] === p.eye),
      p.eye,
    );
  for (const id of p.who) assert(ids(w.mobs).includes(id), id);
}
for (const m of w.mobs) {
  assert(m.area || w.places.some((p) => p.who.includes(m.id)), m.id);
  for (const [k] of m.d) assert(w.items[k], k);
}
for (const s of w.spells)
  assert(
    schools[s.s] &&
      rarity[s.r] &&
      Number.isFinite(s.m) &&
      Number.isFinite(s.cd) &&
      s.desc,
    s.id,
  );
for (const [k, t, grid] of w.recipes) {
  assert(w.items[k], k);
  for (const cell of grid.flat())
    if (cell) for (const key of cell.split("|")) assert(w.items[key], key);
}
function check(str) {
  for (const id of str.split(" ")) if (id) assert(targets.has(id), id);
}
for (const x of [...guides, ...builds])
  for (const step of x.at(-1)) check(step[2]);
for (const b of builds) check(kits[b[0]][1]);
console.log(
  "OK",
  w.places.length,
  "locations,",
  w.mobs.length,
  "mobs,",
  w.spells.length,
  "spells,",
  w.recipes.length,
  "recipes,",
  builds.length,
  "builds",
);

const plan = vm.runInNewContext(source("calc.js") + ";scrollPlan", {
  rarity,
  document: { addEventListener() {} },
});
for (const spell of w.spells) {
  for (let level = 1; level <= spell.l; level++) {
    const base = plan(spell, level, true),
      ready = plan(spell, level, false);
    assert(base.start >= 1 && base.start <= level);
    assert(base.cost <= ready.cost);
    for (const p of [base, ready]) {
      assert.equal(p.inks.length, level - p.start + 1);
      assert(
        p.inks.every(
          (t) => t >= Object.keys(rarity).indexOf(spell.r) && t <= 4,
        ),
      );
    }
  }
}
const sample = (id) => w.spells.find((s) => s.id === id);
assert.equal(plan(sample("fireball"), 1, true).cost, 16);
assert.equal(plan(sample("atomic_laser"), 2, true).cost, 512);
assert.equal(plan(sample("atomic_laser"), 2, true).inks.length, 2);
