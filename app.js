"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const { places, mobs, spells, items, recipes, tags } = WORLD;
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const norm = (s) =>
  String(s).toLowerCase().replaceAll("ё", "е").replace(/[_-]/g, " ");
const glyph = {
  places: "M3 21V5h4v4h3V3h4v6h3V5h4v16H3Zm7 0v-6a2 2 0 0 1 4 0v6",
  mobs: "M8 21v-3H5v-2a8.6 8.6 0 1 1 14 0v2h-3v3H8Zm4-3v3 M7 11h2v2H7zm8 0h2v2h-2z",
  spells: "M3 3c4-1 6 0 9 2 3-2 5-3 9-2v16c-4-1-6 0-9 2-3-2-5-3-9-2zM12 5v16",
  craft: "m3 17 10-10 4 4L7 21Zm7-10 5-5 7 7-5 5M3 5h4M5 3v4",
  builds:
    "M3 3h4l13 14-3 3L3 7Zm18 0h-4l-3 4m-5 6-5 4 3 3 4-5M4 13l7 7m2 0 7-7m-2 5 3 3M6 18l-3 3",
  star: "M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6",
  filter: "M3 7h3m4 0h11M3 17h11m4 0h3M6 5h4v4H6zm8 10h4v4h-4z",
  down: "m6 9 6 6 6-6",
  right: "m9 6 6 6-6 6",
  back: "m10 5-7 7 7 7M3 12h18",
  sort: "M8 20V4L4 8m12-4v16l4-4M8 4l4 4m4 12-4-4",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  close: "M5 5l14 14m0-14L5 19",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.6",
  share: "M9 8V5h11v11h-3M4 9h11v12H4Z",
  box: "M2 9V6l2-2h16l2 2v3M2 9h20v11H2Zm8 0v4h4V9M5 5v4m14-4v4",
  magic:
    "M12 3c0 6 3 9 9 9-6 0-9 3-9 9 0-6-3-9-9-9 6 0 9-3 9-9Zm7-1v5m-2.5-2.5h5",
  shield: "M12 2 3 5v6q0 7 9 11 9-4 9-11V5Z",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2",
};
const ic = (k, c = "") =>
  '<svg class="' +
  c +
  '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  glyph[k] +
  '"/></svg>';
function cube(n) {
  const [a, b, c, d] = [
    ["#95df55", "#9b6b43", "#654933", "#51ad43"],
    ["#ff6657", "#a83c36", "#782b32", "#df4941"],
    ["#e2cbff", "#a781d6", "#695599", "#ba8ee9"],
  ][n];
  return (
    '<svg class="cube" aria-hidden="true" viewBox="0 0 18 18"><path fill="' +
    b +
    '" d="M1 5 9 9v9l-8-4z"/><path fill="' +
    c +
    '" d="m9 9 8-4v9l-8 4z"/><path fill="' +
    a +
    '" d="m1 5 8-4 8 4-8 4z"/><path fill="' +
    d +
    '" d="m1 5 8 4 8-4v3l-3 1.5v2l-2 1v-2L9 12l-3-1.5v2l-2-1v-2L1 8Z"/><path fill="#fff" opacity=".23" d="m4 5 3-1.5 2 1-3 1.5zM2 10l1 .5V12l-1-.5z"/></svg>'
  );
}
const dims = ["Верхний мир", "Незер", "Энд"],
  levels = ["", "Очень легко", "Легко", "Средне", "Сложно", "Очень сложно"],
  types = ["Боссы", "Элита", "Обычные", "Питомцы"];
function rating(l) {
  return (
    '<span class="rating" style="--tone:' +
    ["", "#70daa3", "#89dc8a", "#f7c362", "#ff985b", "#ff7374"][l] +
    '" aria-label="Сложность ' +
    l +
    ' из 5" title="' +
    levels[l] +
    " · " +
    l +
    '/5">' +
    Array.from(
      { length: 5 },
      (_, i) =>
        '<svg class="' +
        (i >= l ? "off" : "") +
        '" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M4 1h8v1h2v2h1v7h-3v4h-2v-3H9v3H7v-3H6v3H4v-4H1V4h1V2h2zM3 6v3h3V6zm7 0v3h3V6z"/></svg>',
    ).join("") +
    "</span>"
  );
}
const art = (n, body = "", cover = false) => {
  const a = n - 1;
  return (
    '<div class="art ' +
    (cover ? "cover" : "") +
    '" style="--img:url(assets/world' +
    (1 + Math.floor(a / 9)) +
    ".webp);--x:" +
    [0.74, 50, 99.26][a % 3] +
    "%;--y:" +
    [5, 50, 95][Math.floor((a % 9) / 3)] +
    '%">' +
    body +
    "</div>"
  );
};
const sections = {
  places: [
    "Структуры",
    "Атлас структур",
    "Где искать подземелья, как победить боссов и что забрать.",
  ],
  mobs: [
    "Бестиарий",
    "Бестиарий",
    "Кого встретите в пути, как сражаться и что выпадет.",
  ],
  spells: [
    "Заклинания",
    "Книга заклинаний",
    "Выберите школу, узнайте рецепт и соберите набор для боя.",
  ],
  craft: [
    "Крафт",
    "Рецепты и ресурсы",
    "От первой кирки до рунического клинка и магической брони.",
  ],
  builds: [
    "Сборки",
    "Сборки героев",
    "Четыре пути от железного снаряжения до последних боссов.",
  ],
  saved: [
    "Закладки",
    "Мои закладки",
    "Статьи, которые вы сохранили в этом браузере.",
  ],
  search: [
    "Поиск",
    "Поиск по вики",
    "Ищите по названию, трофею, биому или игровому идентификатору.",
  ],
};
const stations = {
  crafting_shaped: "Верстак",
  crafting_shapeless: "Без формы",
  smithing_transform: "Кузнечный стол",
  smithing_reroll: "Смена руны",
  weapon_fusion: "Механическая наковальня",
  amethyst_bless: "Алтарь аметиста",
  alchemist_cauldron_brew: "Алхимический котёл",
  stonecutting: "Камнерез",
  smelting: "Печь",
  blasting: "Плавильная печь",
  campfire_cooking: "Костёр",
  smoking: "Коптильня",
};
const aliases = {
  frostmaw: "Морозная пасть морозозев Фростмоу",
  ferrous_wroughtnaut: "Кованный Железный рыцарь",
  ender_guardian: "Страж края",
  sculptor: "скульптор Тонгби",
  fire_boss: "тайрос",
  stray: "зимогор",
  blaze: "ифрит",
  abyssal: "бездна",
  ignis: "игнис",
  ancient_remnant: "Древний реликт останки",
};
const lab = (x) => items[x]?.[0] || x.split(":").pop().replaceAll("_", " "),
  names = (x) => items[x]?.join(" ") || lab(x);
const cat = (x) =>
  /(_eye|compass)$/.test(x)
    ? "Поиск"
    : /spell_book|scroll_forge|inscription_table|arcane_anvil|alchemist_cauldron|_ink|pearl|essence|orb|rune|_staff|magic_cloth|manuscript/.test(
          x,
        )
      ? "Магия"
      : /helmet|boots|leggings|chestplate|hood|hat$|armor|_mask|_greaves|_belt|_skirt/.test(
            x,
          )
        ? "Броня"
        : /sword|blade|_axe|spear|katana|claymore|great|glaive|halberd|rapier|cutlass|scythe|sai$|chakram|hammer|_bow|dagger|flamberge|incinerator|astrape|gauntlet|trident/.test(
              x,
            )
          ? "Оружие"
          : /ingot|_ore|fragment|nugget|shard|essence|_gem|_bone|scrap|template|_block$/.test(
                x,
              )
            ? "Материалы"
            : "Прочее";

const records = [],
  byKey = new Map(),
  byId = new Map();
function add(sec, id, name, o, search) {
  const x = {
    sec,
    id,
    name,
    o,
    key: sec + "/" + id,
    text: norm([name, id, search, aliases[id] || ""].join(" ")),
  };
  records.push(x);
  byKey.set(x.key, x);
  if (!byId.has(id)) byId.set(id, x);
  return x;
}
const atMob = (id) => places.filter((p) => p.who.includes(id));
const drops = (m) => m.d.map((d) => names(d[0]) + " " + d[0]).join(" ");
const mobNames = (m) => [m.name, m.en, aliases[m.id]].join(" ");
places.forEach((p) =>
  add(
    "places",
    p.id,
    p.name,
    p,
    [
      p.biome,
      dims[p.dim],
      p.rewards,
      p.intro,
      p.tactic,
      p.who
        .map((id) => {
          const m = mobs.find((m) => m.id === id);
          return mobNames(m) + " " + drops(m);
        })
        .join(" "),
      p.eye ? names(p.eye) : "",
      p.ch.map(names).join(" "),
    ].join(" "),
  ),
);
mobs
  .sort((a, b) => a.type - b.type || a.name.localeCompare(b.name, "ru"))
  .forEach((m) =>
    add(
      "mobs",
      m.id,
      m.name,
      m,
      [
        m.key,
        mobNames(m),
        m.area,
        m.tip,
        drops(m),
        ...atMob(m.id).map((p) => p.name),
      ].join(" "),
    ),
  );
spells
  .sort(
    (a, b) =>
      Object.keys(rarity).indexOf(a.r) - Object.keys(rarity).indexOf(b.r) ||
      a.name.localeCompare(b.name, "ru"),
  )
  .forEach((s) =>
    add(
      "spells",
      s.id,
      s.name,
      s,
      [s.en, s.desc, s.role, rarity[s.r], ...schools[s.s].slice(0, 2)].join(
        " ",
      ),
    ),
  );
guides.forEach((g) =>
  add("craft", g[0], g[1], { g, cat: "Гайды" }, JSON.stringify(g)),
);
builds.forEach((b) =>
  add(
    "builds",
    b[0],
    b[1],
    { b },
    JSON.stringify(b) +
      " " +
      {
        archer: "маг с луком damage dealer дд",
        tank: "двуручное оружие",
        wave: "AoE DPS",
        rage: "берсеркер",
      }[b[0]],
  ),
);
const prior =
  "scroll_forge inscription_table copper_spell_book wayward_compass arcane_anvil alchemist_cauldron fire_pickaxe iron_claymore iron_greataxe iron_warglaive iron_greathammer".split(
    " ",
  );
const rank = (id) => prior.indexOf(id.split(":")[1]) + 1 || 100;
const outputs = [...new Set(recipes.map((r) => r[0]))].sort(
  (a, b) => rank(a) - rank(b) || lab(a).localeCompare(lab(b), "ru"),
);
for (const k of outputs) {
  const rr = recipes.filter((r) => r[0] === k),
    id = k.split(":")[1],
    x = add(
      "craft",
      k,
      lab(k),
      { k, rr, cat: cat(k) },
      [
        names(k),
        cat(k),
        ...rr.map(
          (r) =>
            stations[r[1]] +
            " " +
            r[2].flat().filter(Boolean).map(names).join(" "),
        ),
      ].join(" "),
    );
  if (!byId.has(id)) byId.set(id, x);
}
const find = (id) => byKey.get(id) || byId.get(id);
const read = (key, d) => {
  try {
    return JSON.parse(localStorage.getItem("mw1." + key)) || d;
  } catch {
    return d;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem("mw1." + k, JSON.stringify(v));
  } catch {}
};
let saved = new Set(read("save", [])),
  done = read("done", {}),
  sec = "",
  filter = {},
  limit = 30,
  sort = "",
  lastSection = "places",
  current = null,
  depth = 0;
const bookmark = (x) =>
  '<button class="save ' +
  (saved.has(x.key) ? "on" : "") +
  '" aria-pressed="' +
  saved.has(x.key) +
  '" data-save="' +
  x.key +
  '" aria-label="Закладка · ' +
  esc(x.name) +
  '">' +
  ic("star") +
  "</button>";
const link = (x, title, sub = "") =>
  x
    ? '<a class="usage" href="#' +
      x.key +
      '"><span>' +
      esc(title || x.name) +
      (sub ? "<small>" + esc(sub) + "</small>" : "") +
      "</span>" +
      ic("right") +
      "</a>"
    : "";
const links = (ids) =>
  '<div class="links">' +
  [...new Set(ids.filter(Boolean))]
    .map((x) => link(typeof x === "string" ? find(x) : x))
    .join("") +
  "</div>";
function media(x, n, b = "") {
  return art(n, b) + bookmark(x);
}
function heading(x) {
  return (
    '<h3 class="itemName"><a class="open" href="#' +
    x.key +
    '">' +
    esc(x.name) +
    "</a></h3>"
  );
}
const row = (icon, title, cl = "") =>
  '<div class="row">' +
  ic(icon, cl) +
  '<span class="ell" title="' +
  esc(title) +
  '">' +
  esc(title) +
  "</span></div>";
const progress = (b) => b[5].filter((_, i) => done[b[0] + i]).length;
const bar = (b) =>
  '<div class="track"><i style="width:' +
  (progress(b) / b[5].length) * 100 +
  '%"></i></div><div class="hint" style="margin-top:7px">Пройдено этапов · ' +
  progress(b) +
  " из " +
  b[5].length +
  "</div>";
function card(x) {
  const o = x.o;
  if (x.sec === "places") {
    const { art: n, dim, level, biome, who, rewards } = o;
    const occupants = who.map((y) => find(y).name);
    return (
      '<article class="card">' +
      media(x, n, '<span class="badge">' + cube(dim) + dims[dim] + "</span>") +
      '<div class="cardbody"><div class="line">' +
      heading(x) +
      rating(level) +
      '</div><div class="tagline">' +
      ic("pin") +
      '<span class="ell" title="' +
      esc(biome) +
      '">' +
      esc(biome) +
      '</span></div><div class="rows">' +
      row(
        "builds",
        occupants.length
          ? occupants.slice(0, 2).join(", ") +
              (occupants.length > 2 ? " и ещё " + (occupants.length - 2) : "")
          : "Без постоянной охраны",
        "swords",
      ) +
      row("box", rewards, "treasure") +
      "</div></div></article>"
    );
  }
  if (o.g || o.b) {
    const b = o.b || o.g;
    return (
      '<article class="card">' +
      media(x, b[2]) +
      '<div class="cardbody"><div class="over" style="margin-bottom:8px">' +
      (o.g ? "Руководство" : "Маршрут · 6 этапов") +
      "</div>" +
      heading(x) +
      '<p class="sub">' +
      esc(b[3]) +
      "</p>" +
      (o.b ? bar(b) : "") +
      "</div></article>"
    );
  }
  let label = "",
    desc = "",
    foot = "",
    en = "",
    color = "var(--green)",
    icon = "craft";
  if (x.sec === "mobs") {
    icon = "mobs";
    color = ["#ff9b80", "#f7c362", "#9ed6c0", "#8fc8ef"][o.type];
    label = types[o.type];
    en = o.en;
    desc =
      o.area ||
      atMob(o.id)
        .map((p) => p.name)
        .join(" · ");
    foot = row(
      "box",
      o.d
        .slice(0, 3)
        .map((d) => lab(d[0]))
        .join(", ") + (o.d.length > 3 ? "…" : ""),
      "treasure",
    );
  }
  if (x.sec === "spells") {
    icon = "magic";
    color = schools[o.s][3];
    label = schools[o.s][0] + " · " + o.role;
    desc = o.desc;
    en = o.en;
    foot =
      '<div class="line"><span>' +
      (o.special === "item"
        ? "Экипировка"
        : o.special === "loot"
          ? "Трофей"
          : rarity[o.r] + " чернила") +
      '</span><span class="inline">' +
      ic("magic") +
      o.m +
      " " +
      ic("time") +
      o.cd +
      " с</span></div>";
  }
  if (x.sec === "craft") {
    label = o.cat;
    desc = o.rr[0][2]
      .flat()
      .filter((y, i, a) => y && a.indexOf(y) === i)
      .map(lab)
      .join(" · ");
    en = items[o.k]?.at(-1);
    foot =
      stations[o.rr[0][1]] +
      (o.rr.length > 1 ? " · вариантов " + o.rr.length : "");
  }
  return (
    '<article class="card compact" style="--accent:' +
    color +
    '">' +
    bookmark(x) +
    '<div class="cardbody"><div class="over label">' +
    ic(icon) +
    esc(label) +
    "</div>" +
    heading(x) +
    (en && en !== x.name ? "<small>" + esc(en) + "</small>" : "") +
    '<p class="desc">' +
    esc(desc) +
    '</p><div class="rows hint">' +
    foot +
    "</div></div></article>"
  );
}
const op = (id, v, title, icon = "") =>
  '<button class="chip ' +
  ((filter[id] || "") === v ? "selected" : "") +
  '" aria-pressed="' +
  ((filter[id] || "") === v) +
  '" data-f="' +
  id +
  '" data-v="' +
  v +
  '">' +
  icon +
  esc(title) +
  "</button>";
function sel(id, title, opts, icon = "filter", val = filter[id] || "") {
  let data = [
    ["", title],
    ...opts.map((x) => (typeof x === "string" ? [x, x] : x)),
  ];
  return (
    '<label class="select ' +
    (val ? "changed" : "") +
    '">' +
    ic(icon) +
    esc(data.find((x) => x[0] === val)?.[1] || title) +
    ic("down") +
    '<select data-select="' +
    id +
    '" aria-label="' +
    esc(title) +
    '">' +
    data
      .map(
        ([k, t]) =>
          '<option value="' +
          esc(k) +
          '" ' +
          (k === val ? "selected" : "") +
          ">" +
          esc(t) +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
const chipGroup = (id, arr, icons = []) =>
  '<div class="chips">' +
  arr
    .map((t, i) => op(id, i ? String(i - 1) : "", t, icons[i] || ""))
    .join("") +
  "</div>";
function filters() {
  let a = "",
    b = "";
  if (sec === "places") {
    a = chipGroup(
      "dim",
      ["Все миры", ...dims],
      [ic("grid"), cube(0), cube(1), cube(2)],
    );
    b =
      sel(
        "level",
        "Сложность",
        levels.slice(1).map((x, i) => [String(i + 1), i + 1 + "/5 · " + x]),
        "shield",
      ) +
      sel(
        "boss",
        "Все типы",
        [
          ["yes", "С боссом"],
          ["no", "Без босса"],
          ["eye", "Есть указатель"],
        ],
        "filter",
      );
  }
  if (sec === "mobs") {
    a = chipGroup("type", ["Все мобы", ...types]);
    b =
      sel(
        "dim",
        "Все миры",
        dims.map((x, i) => [String(i), x]),
      ) +
      sel(
        "loc",
        "Локация",
        places.map((p) => [p.id, p.name]),
      );
  }
  if (sec === "spells") {
    a = chipGroup("how", [
      "Все заклинания",
      "Обычный крафт",
      "С условием",
      "Из предметов",
      "Трофейные",
    ]);
    b =
      sel(
        "school",
        "Школа",
        Object.entries(schools).map(([k, v]) => [k, v[0]]),
        "magic",
      ) +
      sel("role", "Роль", [...new Set(spells.map((x) => x.role))]) +
      sel("rar", "Чернила", Object.entries(rarity), "box");
  }
  if (sec === "craft") {
    a = chipGroup("cat", [
      "Все",
      "Гайды",
      "Магия",
      "Поиск",
      "Оружие",
      "Броня",
      "Материалы",
      "Прочее",
    ]);
    b = sel("station", "Рабочее место", Object.entries(stations), "craft");
  }
  if (["saved", "search"].includes(sec))
    a = chipGroup("sec", [
      "Все разделы",
      ...Object.values(sections)
        .slice(0, 5)
        .map((x) => x[0]),
    ]);
  $("#filters").innerHTML =
    a + (b ? '<div class="chips options">' + b + "</div>" : "");
  $("#extra").innerHTML =
    sec === "spells"
      ? '<a class="lead" href="#craft/start">' +
        ic("spells") +
        "<div><strong>Как создать первое заклинание</strong><small>Пошаговое руководство по свиткам, книгам и кузнице</small></div>" +
        ic("right") +
        "</a>"
      : "";
}
const hasBoss = (p) => p.who.some((id) => find(id).o.type === 0);
function match(x) {
  const o = x.o,
    f = filter,
    is = (k, v) => !f[k] || f[k] === String(v);
  if (sec === "places")
    return (
      is("dim", o.dim) &&
      is("level", o.level) &&
      (!f.boss ||
        (f.boss === "eye"
          ? o.eye && o.eye.indexOf("soulcaller") < 0
          : hasBoss(o) === (f.boss === "yes")))
    );
  if (sec === "mobs")
    return (
      is("type", o.type) &&
      (!f.loc || atMob(o.id).some((p) => p.id === f.loc)) &&
      (!f.dim ||
        [
          ...atMob(o.id).map((p) => p.dim),
          ...(o.area
            ? [o.area.includes("Незер") ? 1 : o.area.includes("Энда") ? 2 : 0]
            : []),
        ].some((n) => is("dim", n)))
    );
  if (sec === "spells")
    return (
      is("school", o.s) &&
      is("role", o.role) &&
      is("rar", ["item", "loot"].includes(o.special) ? "" : o.r) &&
      is(
        "how",
        o.special === "item" ? 2 : o.special === "loot" ? 3 : o.special ? 1 : 0,
      )
    );
  if (sec === "craft")
    return (
      is(
        "cat",
        [
          "Гайды",
          "Магия",
          "Поиск",
          "Оружие",
          "Броня",
          "Материалы",
          "Прочее",
        ].indexOf(o.cat),
      ) &&
      (!f.station || o.rr?.some((r) => r[1] === f.station))
    );
  return is("sec", Object.keys(sections).indexOf(x.sec));
}
function render() {
  filters();
  const q = norm($("#q").value.trim()),
    words = q.split(/\s+/);
  let list = records.filter(
    (x) =>
      (sec === "search" ||
        (sec === "saved" ? saved.has(x.key) : x.sec === sec)) &&
      match(x) &&
      words.every((w) => x.text.includes(w)),
  );
  if (q) {
    const score = (x) => {
      let t = norm(x.name + " " + (x.o.en || ""));
      return norm(x.name) === q
        ? 0
        : t.startsWith(q)
          ? 1
          : t.includes(q)
            ? 2
            : norm(x.id).includes(q)
              ? 3
              : 4;
    };
    list.sort((a, b) => score(a) - score(b));
  }
  if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  if (sort === "up" || sort === "down")
    list.sort((a, b) => (a.o.level - b.o.level) * (sort === "up" ? 1 : -1));
  if (sort === "mana") list.sort((a, b) => a.o.m - b.o.m);
  $("#results").className = sec === "builds" ? "duo" : "";
  $("#meta").innerHTML =
    '<div class="inline"><span>Найдено <b>' +
    list.length +
    "</b></span>" +
    (Object.values(filter).some(Boolean)
      ? '<button class="textlink" data-reset>Сбросить</button>'
      : "") +
    "</div>" +
    sel(
      "sort",
      "По умолчанию",
      [
        ["az", "По алфавиту"],
        ...(sec === "places"
          ? [
              ["up", "Сначала простые"],
              ["down", "Сначала сложные"],
            ]
          : sec === "spells"
            ? [["mana", "Меньше маны"]]
            : []),
      ],
      "sort",
      sort,
    );
  $("#results").innerHTML =
    list.slice(0, limit).map(card).join("") ||
    '<div class="empty"><h3>' +
      (sec === "saved" && !saved.size
        ? "Закладок пока нет"
        : "Ничего не найдено") +
      "</h3><p>" +
      (sec === "saved" && !saved.size
        ? "Нажмите на значок закладки в карточке."
        : "Попробуйте другое название или снимите фильтры.") +
      '</p><button class="button" data-reset>Вернуться к списку</button></div>';
  $("#more").innerHTML =
    list.length > limit
      ? '<button class="button" data-more>Показать ещё ' +
        Math.min(list.length - limit, 30) +
        " из " +
        (list.length - limit) +
        ic("down") +
        "</button>"
      : "";
}
function renderHeader() {
  $("#nav").innerHTML = Object.entries(sections)
    .slice(0, 5)
    .map(
      ([k, x]) =>
        '<a href="#' +
        k +
        '" class="' +
        (k === sec ? "active" : "") +
        '">' +
        ic(k) +
        x[0] +
        "</a>",
    )
    .join("");
  $("#actions").innerHTML =
    '<a href="#saved" aria-label="Закладки" title="Закладки" class="' +
    (sec === "saved" ? "active" : "") +
    '">' +
    ic("star") +
    (saved.size ? "<b>" + saved.size + "</b>" : "") +
    '</a><a href="#about/info" aria-label="О вики" title="О вики">' +
    ic("info") +
    "</a>";
  const h = sections[sec];
  $("#title").textContent = h[1];
  $("#subtitle").textContent = h[2];
  document.title = h[1] + " — MineWiki";
  $("#kicker").innerHTML = "<i></i>Minecraft 1.21.1 &nbsp;·&nbsp; NeoForge";
}
function section(id, clear = true) {
  if (clear) {
    $("#q").value = "";
    $("#clear").hidden = true;
  }
  if (sec !== id) {
    sec = id;
    filter = {};
    sort = "";
    limit = 30;
    renderHeader();
  }
  render();
}

const ext = (u, t) =>
  '<a class="usage" href="' +
  esc(u) +
  '" target="_blank" rel="noopener">' +
  esc(t) +
  " ↗</a>";
const h = (t) => "<h3>" + esc(t) + "</h3>",
  para = (t) => "<p>" + esc(t) + "</p>",
  hint = (t) => '<p class="hint">' + esc(t) + "</p>";
const intro = (l, n, e = "") =>
  '<div class="over">' +
  esc(l) +
  '</div><h2 id="modalName">' +
  esc(n) +
  "</h2>" +
  (e ? '<div class="hint">' + esc(e) + "</div>" : "");
const stat = (xs) =>
  '<div class="stats">' +
  xs
    .map(
      ([n, v]) =>
        "<div><small>" +
        esc(n) +
        "</small><strong>" +
        esc(v) +
        "</strong></div>",
    )
    .join("") +
  "</div>";
const note = (t) => '<div class="note">' + esc(t) + "</div>";
const chipItems = (xs) =>
  '<div class="inline">' +
  xs
    .map((k) =>
      find(k)
        ? '<a class="pill textlink" href="#' +
          find(k).key +
          '">' +
          esc(lab(k)) +
          "</a>"
        : '<span class="pill" title="' +
          esc(k) +
          '">' +
          esc(lab(k)) +
          "</span>",
    )
    .join("") +
  "</div>";
const uses = (k) =>
  records.filter((a) =>
    a.o.rr?.some((r) =>
      r[2]
        .flat()
        .some((y) => y.split("|").some((z) => z === k || tags[z]?.includes(k))),
    ),
  );
function related(rows, title) {
  const uniq = [...new Set(rows)].filter((x) => x && x !== current);
  return uniq.length
    ? h(title) +
        links(uniq.slice(0, 8)) +
        (uniq.length > 8
          ? '<details class="drop"><summary>Ещё ' +
            (uniq.length - 8) +
            "</summary>" +
            links(uniq.slice(8)) +
            "</details>"
          : "")
    : "";
}
function placeDetail(p) {
  const m = p.who.map((id) => find(id)),
    boss = m.find((x) => x.o.type === 0),
    loot = [...new Set(m.flatMap((x) => x.o.d.map((a) => a[0])))];
  return (
    intro(
      dims[p.dim] + " · " + levels[p.level] + " · " + p.level + "/5",
      p.name,
      p.ns + ":" + p.id,
    ) +
    '<div class="tagline">' +
    ic("pin") +
    esc(p.biome) +
    "</div>" +
    note(p.rewards) +
    h("Как найти и подготовиться") +
    para(p.intro) +
    (p.eye
      ? link(
          find(p.eye),
          lab(p.eye),
          p.id === "citadel"
            ? "Рецепт предмета призыва"
            : "Открыть рецепт указателя",
        )
      : "") +
    h(boss ? "Тактика и награда" : "Что делать на месте") +
    para(p.tactic) +
    (m.length
      ? h("Кого можно встретить") +
        '<div class="links">' +
        m
          .map((x) =>
            link(
              x,
              x.name,
              x.o.d
                .slice(0, 2)
                .map((d) => lab(d[0]))
                .join(" · "),
            ),
          )
          .join("") +
        "</div>"
      : "") +
    (p.ch.length
      ? '<details class="drop"><summary>Возможная добыча из контейнеров · ' +
        p.ch.length +
        "</summary>" +
        hint(
          "Общий список для разных сундуков, бочек и тайников. Состав случайный.",
        ) +
        chipItems(p.ch) +
        "</details>"
      : "") +
    related(
      loot.flatMap(uses).filter((x) => !x.id.includes("nugget")),
      "Что сделать из трофеев",
    ) +
    related(
      records.filter(
        (x) => x.o.b && x.o.b[5].some((y) => y[2].split(" ").includes(p.id)),
      ),
      "В маршрутах",
    ) +
    '<details class="drop"><summary>Поиск командой</summary>' +
    hint("Если на сервере доступны команды, используйте в нужном измерении.") +
    '<p class="hint">/locate structure ' +
    esc(p.ns + ":" + p.id) +
    "</p></details>" +
    hint(
      "Сложность оценена для одиночной игры. Иллюстрация художественная, планировка в игре может отличаться.",
    )
  );
}
function mobDetail(m) {
  const locs = atMob(m.id),
    x = m.key.startsWith("minecraft:");
  return (
    intro(
      types[m.type],
      m.name,
      (m.en !== m.name ? m.en + " · " : "") + m.key,
    ) +
    h("Где искать") +
    (m.area ? para(m.area) : "") +
    links(locs.map((p) => p.id)) +
    h("Как действовать") +
    para(m.tip) +
    h(x ? "Дополнительная добыча сборки" : "Добыча и условия") +
    m.d
      .map(
        ([k, t]) =>
          '<div class="loot"><div>' +
          (find(k)
            ? '<a class="textlink" href="#' +
              find(k).key +
              '">' +
              esc(lab(k)) +
              "</a>"
            : esc(lab(k))) +
          (items[k]?.[1]
            ? '<div class="hint">' + esc(items[k][1]) + "</div>"
            : "") +
          "</div><small>" +
          esc(t || "В таблице добычи") +
          "</small></div>",
      )
      .join("") +
    hint(
      "Шансы указаны без зачарования «Добыча». «Игрок» означает добивание игроком. «Из пула» означает выбор из группы, шанс группы не равен шансу каждого предмета. Отсутствие процента не гарантирует выпадение.",
    ) +
    related(
      m.d.flatMap(([k]) => uses(k)),
      "Крафт из добычи",
    ) +
    (m.id === "dead_king"
      ? links(["fang_swirl"])
      : m.id === "fire_boss"
        ? links(["raise_hell"])
        : "") +
    related(
      records.filter(
        (x) =>
          x.sec === "spells" &&
          {
            ignited_revenant: "ashes",
            maledictus: "curse",
            the_leviathan: "claws",
          }[m.id] === x.o.special,
      ),
      "Связанные заклинания",
    )
  );
}
function spellDetail(s) {
  const [school, focus, how, , material] = schools[s.s],
    isItem = s.special === "item",
    book =
      s.id === "tectonic_tremble" ? "monstrous_flamberge" : "desert_spell_book";
  const conditions = {
    ashes:
      "Держите Burning Ashes с огненного ревенанта в инвентаре, пока создаёте свиток. Не расходуйте последнюю порцию на призыв Игниса заранее.",
    curse:
      "Для крафта нужен слиток курсиума в инвентаре. Его можно получить после победы над Маледиктусом.",
    claws:
      "Возьмите Tidal Claws с Левиафана в основную руку перед работой с кузницей.",
    learn:
      "Сначала изучите это заклинание при помощи Eldritch Manuscript. На рукопись уйдут 8 фрагментов древних знаний и осколок эха.",
  };
  let info =
    intro(school + " · " + s.role, s.name, s.en + " · " + s.id) +
    stat([
      ["Мана I уровня", s.m],
      ["Откат", s.cd + " с"],
      ["Макс. уровень", s.l],
      ["За уровень", "+" + (s.plus || 0) + " маны"],
    ]) +
    para(s.desc) +
    hint(
      "Базовые параметры без бонусов экипировки. У поддерживаемой магии мана может списываться несколько раз за применение.",
    );
  if (s.special === "loot")
    return (
      info +
      note("Трофейное заклинание. Создание в кузнице свитков отключено.") +
      h("Где добыть свиток") +
      (s.id === "fang_swirl"
        ? para(
            "Победите Мёртвого короля в зловещем варианте боя. В его дополнительной таблице есть свиток Fang Swirl. Для шанса на него требуется убийство игроком.",
          ) + links(["catacombs", "dead_king", "wayward_compass"])
        : para(
            "Победите Эхо Тироса в цитадели Незера и откройте хранилище ветхим ключом. В числе наград возможен свиток Raise Hell.",
          ) + links(["citadel", "fire_boss", "cinderous_soulcaller"])) +
      para(
        "Запишите свиток в книгу подходящей редкости на начертательном столе.",
      ) +
      links(["inscription_table", "start"])
    );
  if (isItem)
    return (
      info +
      note("Встроенное заклинание. Обычный свиток в кузнице не создаётся.") +
      h("Как получить") +
      para(
        book === "monstrous_flamberge"
          ? "Улучшите Keeper Flamberge чудовищным рогом и незеритовым шаблоном на кузнечном столе. Активируйте магию с полученного клинка."
          : "Используйте Desert Spellbook. Она имеет дополнительный шанс выпадения 50% с Древних Останков." +
              (s.id === "thoths_witness"
                ? " Наденьте полный комплект фараона и накопите достаточно маны."
                : ""),
      ) +
      links(
        book === "monstrous_flamberge"
          ? [book, "soul_black_smith", "citadel"]
          : ["ancient_remnant", "cursed_pyramid", "pharaoh_helmet"],
      )
    );
  const other = {
    ashes: "ignited_revenant",
    curse: "maledictus",
    claws: "the_leviathan",
    learn: "eldritch_manuscript",
  }[s.special];
  return (
    info +
    h("Рецепт свитка") +
    note(
      "Бумага + " +
        rarity[s.r].toLowerCase() +
        " чернила + " +
        focus.toLowerCase(),
    ) +
    (s.special ? h("Обязательное условие") + para(conditions[s.special]) : "") +
    h("Где взять фокус") +
    para(how) +
    h("Как изготовить и использовать") +
    para(
      "В кузницу свитков положите бумагу, фокус и чернила. Минимум для этого заклинания — " +
        rarity[s.r].toLowerCase() +
        " чернила. Выберите «" +
        s.en +
        "» в списке, проверьте уровень и возьмите свиток.",
    ) +
    para(
      "Для одного применения используйте свиток из руки. Чтобы колдовать за ману, запишите его в подходящую книгу на начертательном столе и экипируйте её.",
    ) +
    links([
      other,
      material,
      "scroll_forge",
      s.r + "_ink",
      "inscription_table",
      "start",
      "ink",
    ]) +
    related(
      records.filter(
        (x) => x.o.b && x.o.b[5].some((y) => y[2].split(" ").includes(s.id)),
      ),
      "Подходит для сборки",
    )
  );
}
function ingredient(k, heading) {
  if (!k) return '<div class="slot"></div>';
  const vals = k.split("|"),
    t = vals.map(lab).join(" / "),
    x = find(k) || find(tags[k]?.[0]),
    attrs = x ? 'a href="#' + x.key + '"' : "div";
  return (
    "<" +
    attrs +
    ' class="slot" title="' +
    esc(k) +
    '">' +
    (heading ? "<small>" + esc(heading) + "</small>" : "") +
    esc(t) +
    "</" +
    (x ? "a" : "div") +
    ">"
  );
}
const origins = {
  "irons_spellbooks:raw_mithril": "Верхний мир, Y −63…−38",
  "irons_spellbooks:ruined_book": "Древний город, библиотека цитадели",
  "irons_spellbooks:common_ink": "Магические постройки, переработка свитков",
  "irons_spellbooks:lightning_bottle": "Пустой пузырёк на заряженном крипере",
  "irons_spellbooks:blood_vial": "Котёл с мобом над костром и пузырёк",
  "simplyswords:runic_tablet": "Трофейная скрижаль из сундуков подземелий",
  "minecraft:echo_shard": "Древний город",
  "minecraft:crying_obsidian": "Разрушенный портал или обмен с пиглинами",
  "minecraft:ender_eye": "Жемчуг Эндера + огненный порошок",
  "minecraft:netherite_upgrade_smithing_template": "Сундуки развалин бастиона",
  "minecraft:blaze_rod": "Ифрит в крепости Незера",
  "minecraft:ender_pearl": "Эндермены, обмен с пиглинами",
};
function recipe(r) {
  const [k, t, a, count] = r,
    brew = Array.isArray(count),
    labels = t.includes("smithing")
      ? ["Шаблон", "Основа", "Добавка"]
      : t === "weapon_fusion"
        ? ["Основа", "Добавка"]
        : brew
          ? [count[0] + " мВ", "Реагент"]
          : [];
  const flat = a.flat(),
    cols = Math.min(3, Math.max(...a.map((row) => row.length))),
    materials = [...new Set(flat.filter(Boolean))];
  return (
    "<section>" +
    h(stations[t] + " · " + (brew ? count[1] + " мВ" : "×" + count)) +
    (t === "crafting_shapeless"
      ? hint("Расположите ингредиенты в любом порядке.")
      : t === "crafting_shaped"
        ? hint(
            "Повторите схему на верстаке. Каждая занятая ячейка требует один предмет.",
          )
        : t === "smithing_reroll"
          ? hint("На кузнечном столе заменяет руну уже готового оружия.")
          : t === "weapon_fusion"
            ? link(find("mechanical_fusion_anvil"))
            : brew
              ? link(find("alchemist_cauldron"))
              : "") +
    '<div class="recipe" style="grid-template-columns:repeat(' +
    cols +
    ', minmax(0,1fr))">' +
    flat.map((k, i) => ingredient(k, labels[i])).join("") +
    "</div>" +
    hint(
      materials
        .map(
          (k) =>
            flat.filter((y) => y === k).length +
            " × " +
            k.split("|").map(lab).join(" / "),
        )
        .join("  ·  "),
    ) +
    materials
      .map((k) => {
        const x = tags[k]?.[0] || k;
        return origins[x]
          ? hint(lab(k) + " — " + origins[x])
          : tags[k]?.length > 1
            ? hint(lab(k) + " — " + tags[k].map(lab).join(", "))
            : "";
      })
      .join("") +
    "</section>"
  );
}
function craftDetail(o) {
  const { k, rr } = o,
    materials = [
      ...new Set(
        rr
          .flatMap((r) => r[2].flat())
          .flatMap((y) => [y, ...(tags[y] || [])])
          .filter(Boolean),
      ),
    ];
  const sources = (items) =>
    records.filter((r) =>
      r.sec === "mobs"
        ? r.o.d.some(([i]) => items.includes(i))
        : r.sec === "places"
          ? r.o.ch.some((i) => items.includes(i))
          : false,
    );
  return (
    intro(o.cat, lab(k), (items[k][1] ? items[k][1] + " · " : "") + k) +
    rr.map(recipe).join("") +
    (rr.some((r) => r[2].flat().some((y) => y.startsWith("#forge:")))
      ? note(
          "Рецепт использует старые теги Forge. На NeoForge проверьте, подставляется ли материал в вашей книге рецептов.",
        )
      : "") +
    related(sources([k]), "Также встречается в добыче") +
    related(sources(materials), "Где взять компоненты") +
    related(
      records.filter((x) => x.sec === "places" && x.o.eye === k),
      "Куда ведёт предмет",
    ) +
    related(uses(k), "Куда идёт этот предмет") +
    links([
      k.startsWith("oreandmore:")
        ? "ore"
        : k.includes("spell_book")
          ? "start"
          : k.startsWith("simplyswords:")
            ? "combat"
            : "",
    ])
  );
}
function longArticle(o) {
  const a = o.b || o.g;
  return (
    intro(o.b ? "Маршрут персонажа" : "Руководство", a[1], a[3]) +
    (o.b
      ? para(a[4]) +
        '<div id="progress">' +
        bar(a) +
        "</div>" +
        hint(
          "Отмечайте пройденные этапы. Прогресс сохраняется в этом браузере.",
        )
      : "") +
    (o.b
      ? h("Целевой комплект") +
        para(kits[a[0]][0]) +
        links(kits[a[0]][1].split(" ")) +
        h("Порядок прохождения")
      : "") +
    a
      .at(-1)
      .map(
        ([name, t, ids], i) =>
          (o.b
            ? '<section class="step"><label><input type="checkbox" data-check="' +
              a[0] +
              i +
              '" ' +
              (done[a[0] + i] ? "checked" : "") +
              "><strong>" +
              (i + 1) +
              ". " +
              esc(name) +
              "</strong></label>"
            : h(name)) +
          para(t) +
          (ids ? links(ids.split(" ")) : "") +
          (o.b ? "</section>" : ""),
      )
      .join("")
  );
}
function about() {
  const refs = [
    ["https://modrinth.com/mod/l_enders-cataclysm", "L_Ender’s Cataclysm 3.33"],
    [
      "https://www.curseforge.com/minecraft/mc-mods/mowzies-mobs",
      "Mowzie’s Mobs 1.8.2",
    ],
    [
      "https://www.curseforge.com/minecraft/mc-mods/mowzies-cataclysm",
      "Mowzie’s Cataclysm 1.2.2",
    ],
    [
      "https://modrinth.com/mod/irons-spells-n-spellbooks",
      "Iron’s Spells ’n Spellbooks 3.16.4",
    ],
    [
      "https://modrinth.com/mod/cataclysm-spellbooks",
      "Cataclysm: Spellbooks 1.1.11",
    ],
    [
      "https://www.curseforge.com/minecraft/mc-mods/aces-spell-utils",
      "Ace’s Spell Utils 1.2.7.5",
    ],
    ["https://modrinth.com/mod/simply-swords", "Simply Swords 1.70.2"],
    [
      "https://www.curseforge.com/minecraft/mc-mods/simply-bows",
      "Simply Bows 0.1.4",
    ],
    ["https://modrinth.com/mod/better-combat/versions", "Better Combat 2.3.0"],
    [
      "https://www.curseforge.com/minecraft/mc-mods/oam-by-choupiclou2007",
      "Ore and More 8.0.0",
    ],
    ["https://iron.wiki/", "Основы магии"],
    ["https://iron.wiki/blocks/", "Станции и механика блоков"],
    ["https://iron.wiki/items/", "Ключи и предметы призыва"],
    [
      "https://lendercataclysm.wiki.gg/wiki/The_Harbinger",
      "Активация Предвестника",
    ],
    ["https://lendercataclysm.wiki.gg/wiki/Ender_Guardian", "Страж Энда"],
    ["https://lendercataclysm.wiki.gg/wiki/Scylla", "Призыв Сциллы"],
    [
      "https://www.minecraft-guides.com/mod/cataclysm/wiki/cursed-tombstone/",
      "Проклятое надгробие",
    ],
    [
      "https://blog.curseforge.com/mowzies-mobs-minecraft-mod-faqs/",
      "Испытания и существа",
    ],
  ];
  return (
    intro(
      "Minecraft Java Edition · NeoForge",
      "О справочнике",
      "Версия мира 1.21.1",
    ) +
    para(
      "MineWiki объединяет локации, мобов, заклинания и ремесло. Поиск работает по русским и английским именам, идентификаторам и добыче. Нажмите / для поиска, Esc для возврата.",
    ) +
    stat([
      ["Локации", places.length],
      ["Бестиарий", mobs.length],
      ["Заклинания", spells.length],
      ["Схемы", recipes.length],
    ]) +
    h("Как читать данные") +
    para(
      "Один череп — разведка с базовыми запасами. Два — бой в железе. Три — зачарованное снаряжение и знание механики. Четыре — подготовленный рейд. Пять — поздние боссы с несколькими угрозами. Оценки, маршруты и тактика авторские.",
    ) +
    para(
      "Биомы, указатели, схемы, добыча и характеристики сверены по данным модов для перечисленных версий. Основные источники внутри пакетов — worldgen, recipe, loot_table, loot_modifiers, tags, weapon_attributes и реестры. Вложенные таблицы, экипировка врагов и редкие события могут давать дополнительную добычу. Несколько схем одного предмета объединены в статью.",
    ) +
    para(
      "Указаны 111 заклинаний основной книги и 34 из дополнения. Техномантия встречается в переводе, но в версии 1.1.11 для 1.21.1 её заклинания отсутствуют в реестре. Ace’s Spell Utils обеспечивает вспомогательные механики предметов и проверок. Ограничения сервера, настройки и наборы данных могут изменить результат.",
    ) +
    para(
      "Иллюстрации созданы специально для вики и не воспроизводят точную геометрию построек. Закладки и этапы хранятся только в браузере на этом устройстве.",
    ) +
    h("Версии и источники") +
    '<div class="links">' +
    refs.map((r) => ext(...r)).join("") +
    "</div>" +
    hint(
      "Неофициальный фанатский проект. Названия модов и игры принадлежат их авторам. Шрифты Onest и Unbounded распространяются по SIL OFL.",
    )
  );
}
const modal = $("#modal");
function show(x) {
  current = x;
  const o = x.o || {},
    n = o.art || o.g?.[2] || o.b?.[2];
  const body =
    x.key === "about/info"
      ? about()
      : o.g || o.b
        ? longArticle(o)
        : x.sec === "places"
          ? placeDetail(o)
          : x.sec === "spells"
            ? spellDetail(o)
            : x.sec === "mobs"
              ? mobDetail(o)
              : craftDetail(o);
  $("#detail").innerHTML =
    '<div class="tools"><button class="back" data-back>' +
    ic("back") +
    (depth > 1 ? "Назад" : sections[sec][0]) +
    '</button><button title="Скопировать ссылку" aria-label="Скопировать ссылку" data-copy>' +
    ic("share") +
    "</button>" +
    (x.sec ? bookmark(x) : "") +
    '<button aria-label="Закрыть" data-close>' +
    ic("close") +
    "</button></div>" +
    (n ? art(n, "", true) : "") +
    '<div class="article">' +
    body +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  document.title = x.name + " — MineWiki";
}
function route() {
  const k = location.hash.slice(1) || "places",
    x = k === "about/info" ? { key: k, name: "О вики" } : byKey.get(k);
  if (x) {
    if (!sec) section(x.sec || "places");
    if (history.state?.article === k) depth = history.state.depth;
    else {
      depth = 0;
      history.replaceState({ article: k, depth }, "");
    }
    show(x);
    return;
  }
  const next = Object.hasOwn(sections, k) ? k : "places",
    was = modal.open;
  if (was) modal.close();
  current = null;
  depth = 0;
  if (was && sec === next) {
    renderHeader();
    render();
    return;
  }
  section(next, next !== "search");
  renderHeader();
  window.scrollTo(0, 0);
}
function back(all = false) {
  if (
    depth > (all ? 0 : 1) &&
    history.state?.article &&
    history.state?.fromSite
  ) {
    history.go(all ? -depth : -1);
    return;
  }
  location.replace("#" + sec);
}
function search() {
  const is = !!$("#q").value.trim();
  $("#clear").hidden = !is;
  if (is && sec !== "search") {
    lastSection = sec;
    history.replaceState({}, "", "#search");
    section("search", false);
  } else if (!is) {
    const s = sections[lastSection] ? lastSection : "places";
    history.replaceState({}, "", "#" + s);
    section(s);
  } else {
    limit = 30;
    render();
  }
}
$("#searchBox").insertAdjacentHTML("afterbegin", ic("search"));
$("#searchBox").onsubmit = (e) => {
  e.preventDefault();
  $("#q").blur();
  $("#filters").scrollIntoView({ block: "start" });
};
$("#q").oninput = search;
$("#clear").onclick = () => {
  $("#q").value = "";
  search();
  $("#q").focus();
};
window.addEventListener("keydown", (e) => {
  if (modal.open) return;
  if (e.key === "/" && document.activeElement !== $("#q")) {
    e.preventDefault();
    $("#q").focus();
    $("#q").select();
  }
  if (e.key === "Escape" && $("#q").value) $("#clear").click();
});
document.addEventListener("change", (e) => {
  const a = e.target;
  if (a.dataset.select) {
    const id = a.dataset.select;
    if (id === "sort") sort = a.value;
    else filter[id] = a.value;
    limit = 30;
    render();
  }
  if (a.dataset.check) {
    done[a.dataset.check] = a.checked;
    write("done", done);
    $("#progress").innerHTML = bar(current.o.b);
  }
});
document.addEventListener("click", async (e) => {
  const el = e.target.closest("button,a");
  if (!el) return;
  const d = el.dataset;
  if (
    el.tagName === "A" &&
    el.hash &&
    el.origin === location.origin &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey
  ) {
    const k = el.hash.slice(1);
    if (byKey.has(k) || k === "about/info") {
      e.preventDefault();
      if (k === current?.key) return;
      depth++;
      history.pushState({ article: k, depth, fromSite: true }, "", el.hash);
      route();
      return;
    }
    if (
      el.hash === location.hash ||
      (!location.hash && el.hash === "#places")
    ) {
      e.preventDefault();
      section(k);
      window.scrollTo(0, 0);
      return;
    }
  }
  if (d.save) {
    if (saved.has(d.save)) saved.delete(d.save);
    else saved.add(d.save);
    write("save", [...saved]);
    renderHeader();
    $$("[data-save]")
      .filter((b) => b.dataset.save === d.save)
      .forEach((b) => {
        b.classList.toggle("on", saved.has(d.save));
        b.setAttribute("aria-pressed", String(saved.has(d.save)));
      });
    if (sec === "saved" && !modal.open) render();
    if (current) document.title = current.name + " — MineWiki";
  }
  if (d.f) {
    filter[d.f] = d.v;
    limit = 30;
    render();
    const active = $$("[data-f]").find(
      (x) => x.dataset.f === d.f && x.dataset.v === d.v,
    );
    if (active)
      active.parentElement.scrollLeft = Math.max(
        0,
        active.offsetLeft - active.parentElement.offsetLeft - 16,
      );
  }
  if ("more" in d) {
    limit += 30;
    render();
  }
  if ("reset" in d) {
    filter = {};
    sort = "";
    limit = 30;
    if (sec === "saved" && !saved.size) location.hash = "places";
    else if (sec === "search") $("#clear").click();
    else render();
  }
  if ("back" in d) back();
  if ("close" in d) back(true);
  if ("copy" in d) {
    try {
      await navigator.clipboard.writeText(location.href);
      el.textContent = "✓";
      setTimeout(() => (el.innerHTML = ic("share")), 1200);
    } catch {
      window.prompt("Ссылка на статью", location.href);
    }
  }
});
modal.addEventListener("cancel", (e) => {
  e.preventDefault();
  back(true);
});
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      back(true);
  }
});
window.addEventListener("hashchange", route);
route();
