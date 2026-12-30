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
    "Пять путей от железного снаряжения до последних боссов.",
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
        healer: "лекарь поддержка хилл саппорт healer support",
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
function preview(a) {
  return [...new Set(a.filter(Boolean))]
    .map(
      (k) =>
        '<a class="mini" href="#' +
        materialKey(k) +
        '" title="' +
        esc(k.split("|").map(lab).join(" / ")) +
        '">' +
        (sprite(k) || esc(lab(k))) +
        "<b>×" +
        a.filter((y) => y === k).length +
        "</b></a>",
    )
    .join(" ");
}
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
    foot =
      '<div class="inline">' +
      ic("box") +
      o.d
        .slice(0, 6)
        .map(
          ([k]) =>
            '<span title="' +
            esc(lab(k)) +
            '">' +
            (sprite(k) || esc(lab(k))) +
            "</span>",
        )
        .join("") +
      (o.d.length > 6 ? "…" : "") +
      "</div>";
  }
  if (x.sec === "spells") {
    icon = "magic";
    color = schools[o.s][3];
    label = schools[o.s][0] + " · " + o.role;
    desc =
      Object.entries(o.metrics)
        .slice(0, 2)
        .map(
          ([k, v]) =>
            k +
            " " +
            fmt(v[0]) +
            (v.at(-1) !== v[0] ? " → " + fmt(v.at(-1)) : ""),
        )
        .join(" · ") || o.desc;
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
    sprite(o.k) +
    heading(x) +
    (en && en !== x.name ? "<small>" + esc(en) + "</small>" : "") +
    '<p class="desc">' +
    (o.rr ? preview(o.rr[0][2].flat()) : esc(desc)) +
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
  $("#calcEntry").innerHTML =
    sec === "spells" || sec === "craft"
      ? '<a class="calcOpen" href="#calc/fireball/1">Калькулятор заклинаний ' +
        ic("right") +
        "</a>"
      : "";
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
    .map(
      (k) =>
        '<a class="pill textlink" href="#' +
        materialKey(k) +
        '" title="' +
        esc(lab(k)) +
        '" aria-label="' +
        esc(lab(k)) +
        '">' +
        (sprite(k) || esc(lab(k))) +
        "</a>",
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
          '<div class="loot"><div><a class="textlink" href="#' +
          materialKey(k) +
          '">' +
          sprite(k) +
          esc(lab(k)) +
          "</a>" +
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
            ignited_revenant: "burning",
            the_prowler: "disc",
            the_watcher: "disc",
            ender_guardian: "end",
            ancient_remnant: "desert",
            netherite_monstrosity: "encoded",
            maledictus: "frozen",
            the_leviathan: "sea",
          }[m.id] === x.o.special,
      ),
      "Связанные заклинания",
    )
  );
}
const unlocks = {
  learn: [
    "Соберите в катакомбах 8 фрагментов древних знаний и найдите осколок эха в древнем городе. Сделайте рукопись и изучите нужное заклинание. Ещё один осколок оставьте для свитка.",
    "eldritch_manuscript",
    "catacombs",
  ],
  sea: [
    "Победите Левиафана в Затонувшем городе и изучите рукопись Бездны (Abyssal Manuscript).",
    "the_leviathan",
  ],
  end: [
    "Победите Стража Энда и используйте письмена на панцире шалкера (Oracle Shulker Shell Script).",
    "ender_guardian",
  ],
  frozen: [
    "Обыщите сундуки ледяной тюрьмы. Соедините 8 фрагментов ледяных знаний и 1 слиток курсиума с Маледиктуса. Используйте скрижаль.",
    "frozen_tablet",
    "maledictus",
  ],
  burning: [
    "Соберите 8 фрагментов пламенных знаний с огненных ревенантов и берсерков. Добавьте 1 слиток игнития с Игниса и изучите рукопись.",
    "burning_manuscript",
    "ignited_revenant",
    "ignited_berserker",
    "ignis",
  ],
  encoded: [
    "Победите Незеритового монстра в Кузнице душ. Изучите чертёж Encoded Print.",
    "netherite_monstrosity",
    "soul_black_smith",
  ],
  desert: [
    "Пройдите Проклятую пирамиду. Изучите иероглифическую рукопись (Hieroglyph Manuscript) с Древних Останков.",
    "ancient_remnant",
    "cursed_pyramid",
  ],
  crystal: [
    "Найдите кристаллизованную рукопись в сундуке Аметистового гнезда. Простая рукопись открывает аметистовую атаку. Для выбора из двух заклинаний сначала благословите её на алтаре аметиста.",
    "blessed_crystallized_manuscript",
    "amethyst_crab",
  ],
  disc: [
    "Соберите 8 фрагментов пластинки со Стражей-наблюдателей и Prowler. Добавьте 1 слиток визерита. Присядьте и поставьте пластинку в проигрыватель. Для проигрывателя нужны 8 досок и 1 алмаз.",
    "strange_disc",
    "the_prowler",
    "the_watcher",
  ],
};
const fmt = (v) => String(v).replace(".", ",");
function spellStats(s, l) {
  const rows = [
    ["Мана", s.m + (l - 1) * s.plus],
    ["Откат, с", s.cd],
    [
      s.mode === "CONTINUOUS" ? "Поддержание, с" : "Подготовка, с",
      s.mode === "INSTANT" ? "Мгновенно" : s.time,
    ],
    ...Object.entries(s.metrics).map(([k, a]) => [k, a[l - 1]]),
  ];
  return stat(rows.map(([k, v]) => [k, fmt(v)]));
}
document.addEventListener("change", (e) => {
  if (e.target.id !== "spellLevel") return;
  const s = spells.find((x) => x.id === e.target.dataset.spell);
  const btn = document.querySelector("#makeScroll");
  if (btn) {
    btn.href = "#calc/" + s.id + "/" + e.target.value;
    btn.innerHTML =
      "Рассчитать крафт · ур. " + e.target.value + " " + ic("right");
  }
  document.querySelector("#powers").innerHTML = spellStats(s, +e.target.value);
});
function spellLevels(s) {
  const vals = Array.from({ length: s.l }, (_, i) => i + 1),
    metrics = Object.entries(s.metrics);
  return (
    '<div class="levelbar"><label for="spellLevel">Уровень заклинания</label><select id="spellLevel" data-spell="' +
    s.id +
    '">' +
    vals
      .map((l) => '<option value="' + l + '">' + l + " из " + s.l + "</option>")
      .join("") +
    '</select></div><div id="powers" aria-live="polite">' +
    spellStats(s, 1) +
    "</div>" +
    (s.l > 1
      ? '<details class="scale"><summary>Сравнить все уровни</summary><div><table><thead><tr><th>Ур.</th><th>Мана</th>' +
        metrics.map(([k]) => "<th>" + k + "</th>").join("") +
        "</tr></thead><tbody>" +
        vals
          .map(
            (l) =>
              "<tr><td>" +
              l +
              "</td><td>" +
              (s.m + (l - 1) * s.plus) +
              "</td>" +
              metrics
                .map(([, a]) => "<td>" + fmt(a[l - 1]) + "</td>")
                .join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table></div></details>"
      : "") +
    hint(
      "Без бонусов экипировки и защиты цели. 2 HP = 1 сердце. Урон указан за отдельное попадание или импульс. Дальность измеряется от мага, радиус — от центра области." +
        (s.mode === "CONTINUOUS"
          ? " При поддержании мана списывается повторно."
          : "") +
        (s.metrics["Компонент от HP, %"]
          ? " Процент здоровья считается отдельно. Итог зависит от цели и настроек ограничения урона."
          : "") +
        ([
          "depth_charge",
          "comet_shower",
          "meteor_spew",
          "abyss_fireball",
          "blizzard",
          "sandstorm",
          "dimensional_rift",
        ].includes(s.id)
          ? " Точный урон создаваемых объектов здесь не подтверждён."
          : ""),
    )
  );
}
function inks(s) {
  const tier = Object.keys(rarity).indexOf(s.r);
  const steps = [
    "Медный слиток",
    "Железный слиток",
    "Золотой слиток",
    "Осколок аметиста",
  ];
  return (
    para(
      "Ищите готовые чернила в магических постройках или переработайте ненужные свитки в алхимическом котле с водой. Заберите чернила пузырьком.",
    ) +
    (tier
      ? '<details class="scale"><summary>Сварить с нуля · ' +
        4 ** tier +
        " обычных флаконов</summary><ol>" +
        steps
          .slice(0, tier)
          .map((mat, i) => {
            const count = 4 ** (tier - i - 1);
            return (
              "<li>" +
              Object.values(rarity)[i] +
              " × " +
              4 * count +
              " + " +
              mat.toLowerCase() +
              " × " +
              count +
              " → " +
              Object.values(rarity)[i + 1].toLowerCase() +
              " × " +
              count +
              "</li>"
            );
          })
          .join("") +
        "</ol>" +
        para(
          "Варите партиями по 4 флакона (1000 мВ) и 1 реагенту. Выход за раз — 1 флакон (250 мВ). Если есть промежуточные чернила, начните с их строки.",
        ) +
        "</details>"
      : "") +
    links(["alchemist_cauldron", "ink", "pyromancer_tower"])
  );
}
function spellDetail(s) {
  const [school, focus, how, , material] = schools[s.s];
  const info =
    intro(school + " · " + s.role, s.name, s.en + " · " + s.id) +
    para(s.desc) +
    spellLevels(s) +
    (["loot", "item"].includes(s.special)
      ? ""
      : '<a id="makeScroll" class="calcOpen" href="#calc/' +
        s.id +
        '/1">Рассчитать крафт · ур. 1 ' +
        ic("right") +
        "</a>");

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
  if (s.special === "item") {
    const [text, ...refs] =
      s.id === "thoths_witness"
        ? [
            "В Проклятой пирамиде кистью раскопайте ожерелье пустыни. Отложите его для рецепта Necklace of the Past. Для янтаря переплавьте запасное ожерелье, анкх или запасную книгу пустыни. Сделайте Necklace of the Past и примените к ещё не пробуждённым Древним Останкам. Победите особую версию босса и наденьте трофейное ожерелье Тота вместе с комплектом фараона.",
            "cursed_pyramid",
            "ancient_amber",
            "necklace_of_the_past",
            "pharaoh_helmet",
            "pharaoh_chestplate",
            "pharaoh_leggings",
            "pharaoh_greaves",
          ]
        : s.id === "pilfer"
          ? [
              "Изготовьте Spellstealer и выберите встроенное заклинание оружия.",
              "spellstealer",
            ]
          : s.id === "overcharged"
            ? [
                "Соберите доспехи Excelsius. Выберите вариант нагрудника и визора для своего стиля игры.",
                "excelsius_power_chestplate",
                "excelsius_power_visors",
                "excelsius_greaves",
                "excelsius_leggings",
              ]
            : [
                "Победите Древние Останки в Проклятой пирамиде и экипируйте Desert Spellbook. Подготовьте комплект фараона для особых эффектов.",
                "ancient_remnant",
                "cursed_pyramid",
                "pharaoh_helmet",
                "pharaoh_chestplate",
                "pharaoh_leggings",
                "pharaoh_greaves",
              ];
    return (
      info +
      h("Заклинание экипировки") +
      para(text) +
      hint("Бумага, чернила и кузница свитков не нужны.") +
      links(refs)
    );
  }
  const [unlock, ...refs] = unlocks[s.special] || [
    "Заклинание доступно без рукописи. Можно сразу собирать материалы.",
  ];
  const key =
    s.s === "abyssal"
      ? "cataclysm:crystallized_coral_fragments|cataclysm:crystallized_coral"
      : Object.keys(items).find(
          (k) => k.endsWith(":" + material) && !k.startsWith("#"),
        );
  return (
    info +
    h("1 · Как открыть") +
    para(unlock) +
    links(refs) +
    (s.id === "conjure_amethyst_crab"
      ? hint(
          "Для краба нужна именно благословенная рукопись. Обычная открывает только аметистовую атаку.",
        )
      : "") +
    (s.id === "tectonic_tremble"
      ? para(
          "Другой способ открыть заклинание — взять в инвентарь чудовищный фламберг.",
        ) + links(["monstrous_flamberge"])
      : "") +
    h("2 · Материалы для первого свитка") +
    supplies(
      ["minecraft:paper", "irons_spellbooks:" + s.r + "_ink", key],
      ["Основа", "Минимальная редкость", "Фокус · " + school],
    ) +
    para(how) +
    inks(s) +
    h("3 · Создание в кузнице свитков") +
    para(
      "Для постройки кузницы нужны 3 полированных глубинных сланца и 4 плачущих обсидиана. Положите в неё бумагу, чернила и фокус школы. Выберите «" +
        s.name +
        "» (" +
        s.en +
        ") и заберите свиток. Уровень в таблице выше служит для сравнения. Уровень результата проверьте в кузнице.",
    ) +
    links(["scroll_forge", "start"]) +
    h("4 · Запись в книгу") +
    para(
      "Свиток из руки расходуется за одно применение. Для повторного использования поместите книгу и свиток в начертательный стол. Проверьте допустимую редкость, выберите свободное место и экипируйте книгу. Выберите заклинание в меню магии.",
    ) +
    links([
      "inscription_table",
      {
        common: "copper",
        uncommon: "iron",
        rare: "gold",
        epic: "diamond",
        legendary: "netherite",
      }[s.r] + "_spell_book",
    ]) +
    (s.l > 1
      ? h("5 · Как повысить уровень") +
        para(
          "Положите на волшебную наковальню свиток и один флакон чернил редкости следующего уровня. Сначала проверьте, какой уровень дают более редкие чернила. Предел заклинания — " +
            s.l +
            ".",
        ) +
        links(["arcane_anvil"])
      : "") +
    related(
      records.filter(
        (x) => x.o.b && x.o.b[5].some((y) => y[2].split(" ").includes(s.id)),
      ),
      "Подходит для сборки",
    )
  );
}
const origins = {
  "minecraft:raw_iron": "Добудьте железную руду каменной киркой или лучше.",
  "minecraft:raw_gold":
    "Золотая руда в бесплодных землях. Используйте железную кирку или лучше.",
  "minecraft:raw_copper":
    "Медная руда в карстовых пещерах. Используйте каменную кирку или лучше.",
  "minecraft:sand": "Копайте лопатой на пляжах или в пустыне.",
  "minecraft:sugar_cane":
    "Собирайте у воды, оставляя нижний блок для отрастания.",
  "minecraft:cobbled_deepslate":
    "Добывайте глубинный сланец ниже нуля киркой без Шёлкового касания.",
  "minecraft:coal": "Добывайте угольную руду в горах или пещерах.",
  "cataclysm:khopesh":
    "Возьмите кисть и расчистите подозрительный песок в Проклятой пирамиде.",
  "cataclysm:necklace_of_the_desert":
    "Расчистите кистью подозрительный песок в Проклятой пирамиде. Сохраните одно ожерелье для пробуждения босса.",
  "minecraft:jukebox": "Соедините 8 досок и 1 алмаз на верстаке.",
  "#c:music_discs":
    "Музыкальные пластинки ищите в сундуках подземелий или добейтесь, чтобы скелет застрелил крипера.",
  "cataclysm_spellbooks:mechanical_scrap":
    "В версии 1.1.15 в рецептах и таблицах добычи источник Mechanical Scrap не указан. Проверьте дополнительные рецепты сервера в JEI.",
  "cataclysm_spellbooks:mechanical_weapon_parts":
    "В версии 1.1.15 в рецептах и таблицах добычи источник Mechanical Weapon Parts не указан. Проверьте дополнительные рецепты сервера в JEI.",
  "#aces_spell_utils:technomancy_focus":
    "Магическая шестерня из 4 слитков, 4 красной пыли и магической эссенции.",
  "cataclysm_spellbooks:frozen_knowledge_fragment":
    "Обыщите сундуки ледяной тюрьмы (Frosted Prison).",
  "cataclysm_spellbooks:crystallized_manuscript":
    "Сундуки Аметистового гнезда. Отнесите рукопись к алтарю аметиста.",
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
const gathering = {
  oak_log:
    "Срубите дуб. Бревно даёт 4 доски, из двух досок получатся 4 палки. Для деревянной лопаты нужны доска и две палки.",
  oak_planks:
    "Срубите дуб. Бревно даёт 4 доски, из двух досок получатся 4 палки. Для деревянной лопаты нужны доска и две палки.",
  stick:
    "Срубите дуб. Бревно даёт 4 доски, из двух досок получатся 4 палки. Для деревянной лопаты нужны доска и две палки.",
  wooden_shovel:
    "Срубите дуб. Бревно даёт 4 доски, из двух досок получатся 4 палки. Для деревянной лопаты нужны доска и две палки.",
  planks:
    "Распилите бревно на доски. Три доски дают шесть плит. Из четырёх досок и двух палок получатся три ограды. Подходит любое совместимое дерево.",
  wooden_slabs:
    "Распилите бревно на доски. Три доски дают шесть плит. Из четырёх досок и двух палок получатся три ограды. Подходит любое совместимое дерево.",
  wooden_fences:
    "Распилите бревно на доски. Три доски дают шесть плит. Из четырёх досок и двух палок получатся три ограды. Подходит любое совместимое дерево.",
  wool: "Постригите овцу ножницами или соедините четыре нити.",
  white_wool: "Постригите овцу ножницами или соедините четыре нити.",
  acacia_planks:
    "Акация растёт в саванне, тёмный дуб в тёмном лесу, багровый стебель в багровом лесу Незера. Распилите одно бревно или стебель на четыре доски.",
  dark_oak_planks:
    "Акация растёт в саванне, тёмный дуб в тёмном лесу, багровый стебель в багровом лесу Незера. Распилите одно бревно или стебель на четыре доски.",
  crimson_planks:
    "Акация растёт в саванне, тёмный дуб в тёмном лесу, багровый стебель в багровом лесу Незера. Распилите одно бревно или стебель на четыре доски.",
  amethyst_block:
    "Найдите жеоду под землёй. Зрелая друза даёт осколки при добыче железной киркой. Для целой друзы используйте Шёлковое касание. Четыре осколка дают блок.",
  amethyst_cluster:
    "Найдите жеоду под землёй. Зрелая друза даёт осколки при добыче железной киркой. Для целой друзы используйте Шёлковое касание. Четыре осколка дают блок.",
  amethyst_shard:
    "Найдите жеоду под землёй. Зрелая друза даёт осколки при добыче железной киркой. Для целой друзы используйте Шёлковое касание. Четыре осколка дают блок.",
  anvil: "Верстак · 3 железных блока и 4 железных слитка. Всего 31 слиток.",
  bamboo: "Срубите бамбук в джунглях и посадите нижний сегмент у базы.",
  blackstone:
    "Чернит добывают киркой в Незере, особенно в базальтовых дельтах. Четыре блока дают четыре полированных.",
  polished_blackstone:
    "Чернит добывают киркой в Незере, особенно в базальтовых дельтах. Четыре блока дают четыре полированных.",
  blaze_powder: "Разберите огненный стержень ифрита на два порошка.",
  bone: "Кости выпадают из скелетов. Для черепа скелета нужен взрыв заряженного крипера рядом со скелетом.",
  skeleton_skull:
    "Кости выпадают из скелетов. Для черепа скелета нужен взрыв заряженного крипера рядом со скелетом.",
  book: "Три листа бумаги и кожа дают книгу. Зачаруйте её на столе или купите у библиотекаря. Для книжной полки нужны три книги и шесть досок.",
  bookshelf:
    "Три листа бумаги и кожа дают книгу. Зачаруйте её на столе или купите у библиотекаря. Для книжной полки нужны три книги и шесть досок.",
  enchanted_book:
    "Три листа бумаги и кожа дают книгу. Зачаруйте её на столе или купите у библиотекаря. Для книжной полки нужны три книги и шесть досок.",
  bowl: "Из трёх досок получатся четыре миски.",
  bucket:
    "Сделайте ведро из трёх железных слитков. Наберите воду или лаву из источника.",
  water_bucket:
    "Сделайте ведро из трёх железных слитков. Наберите воду или лаву из источника.",
  lava_bucket:
    "Сделайте ведро из трёх железных слитков. Наберите воду или лаву из источника.",
  water:
    "Сделайте ведро из трёх железных слитков. Наберите воду или лаву из источника.",
  cactus:
    "Ищите в пустынях и бесплодных землях. Для сухого куста нужны ножницы.",
  dead_bush:
    "Ищите в пустынях и бесплодных землях. Для сухого куста нужны ножницы.",
  campfire:
    "Три палки, три бревна и уголь. Для костра душ замените уголь песком или почвой душ.",
  soul_campfire:
    "Три палки, три бревна и уголь. Для костра душ замените уголь песком или почвой душ.",
  carved_pumpkin:
    "Нажмите ножницами по тыкве, затем соберите вырезанную тыкву.",
  cauldron: "Семь железных слитков на верстаке.",
  chain: "Один железный слиток и два железных самородка.",
  chiseled_bookshelf: "Шесть досок и три деревянные плиты.",
  chiseled_sandstone:
    "Обработайте песчаник на камнерезе. Один песчаник получается из четырёх блоков песка.",
  stone:
    "Добывайте камень киркой. Переплавьте булыжник в камень. На камнерезе сделайте кирпичи или резные кирпичи. Для гладких плит сначала ещё раз обожгите камень.",
  cobblestone:
    "Добывайте камень киркой. Переплавьте булыжник в камень. На камнерезе сделайте кирпичи или резные кирпичи. Для гладких плит сначала ещё раз обожгите камень.",
  stone_bricks:
    "Добывайте камень киркой. Переплавьте булыжник в камень. На камнерезе сделайте кирпичи или резные кирпичи. Для гладких плит сначала ещё раз обожгите камень.",
  chiseled_stone_bricks:
    "Добывайте камень киркой. Переплавьте булыжник в камень. На камнерезе сделайте кирпичи или резные кирпичи. Для гладких плит сначала ещё раз обожгите камень.",
  smooth_stone_slab:
    "Добывайте камень киркой. Переплавьте булыжник в камень. На камнерезе сделайте кирпичи или резные кирпичи. Для гладких плит сначала ещё раз обожгите камень.",
  polished_deepslate:
    "Добывайте глубинный сланец ниже Y 0 киркой без Шёлкового касания. Четыре блока колотого сланца дают четыре полированных.",
  chorus_fruit:
    "На внешних островах Энда сломайте стебель хоруса. Обожгите плоды и соедините четыре для пурпура. Колонны нарежьте на камнерезе.",
  purpur_block:
    "На внешних островах Энда сломайте стебель хоруса. Обожгите плоды и соедините четыре для пурпура. Колонны нарежьте на камнерезе.",
  purpur_pillar:
    "На внешних островах Энда сломайте стебель хоруса. Обожгите плоды и соедините четыре для пурпура. Колонны нарежьте на камнерезе.",
  cobweb:
    "Срежьте ножницами. Паутина есть в заброшенных шахтах, трава растёт на равнинах.",
  short_grass:
    "Срежьте ножницами. Паутина есть в заброшенных шахтах, трава растёт на равнинах.",
  tall_grass:
    "Срежьте ножницами. Паутина есть в заброшенных шахтах, трава растёт на равнинах.",
  copper_ingot:
    "Добывайте руду и плавьте необработанный металл. Для меди и железа нужна каменная кирка или лучше, для золота — железная. Девять слитков дают блок. Один слиток железа или золота даёт девять самородков.",
  copper_block:
    "Добывайте руду и плавьте необработанный металл. Для меди и железа нужна каменная кирка или лучше, для золота — железная. Девять слитков дают блок. Один слиток железа или золота даёт девять самородков.",
  iron_ingot:
    "Добывайте руду и плавьте необработанный металл. Для меди и железа нужна каменная кирка или лучше, для золота — железная. Девять слитков дают блок. Один слиток железа или золота даёт девять самородков.",
  iron_block:
    "Добывайте руду и плавьте необработанный металл. Для меди и железа нужна каменная кирка или лучше, для золота — железная. Девять слитков дают блок. Один слиток железа или золота даёт девять самородков.",
  iron_nugget:
    "Добывайте руду и плавьте необработанный металл. Для меди и железа нужна каменная кирка или лучше, для золота — железная. Девять слитков дают блок. Один слиток железа или золота даёт девять самородков.",
  gold_ingot:
    "Добывайте руду и плавьте необработанный металл. Для меди и железа нужна каменная кирка или лучше, для золота — железная. Девять слитков дают блок. Один слиток железа или золота даёт девять самородков.",
  gold_block:
    "Добывайте руду и плавьте необработанный металл. Для меди и железа нужна каменная кирка или лучше, для золота — железная. Девять слитков дают блок. Один слиток железа или золота даёт девять самородков.",
  gold_nugget:
    "Добывайте руду и плавьте необработанный металл. Для меди и железа нужна каменная кирка или лучше, для золота — железная. Девять слитков дают блок. Один слиток железа или золота даёт девять самородков.",
  diamond:
    "Копайте около Y −58 железной киркой или лучше. На блок нужно 9 алмазов.",
  diamond_block:
    "Копайте около Y −58 железной киркой или лучше. На блок нужно 9 алмазов.",
  dragon_breath:
    "В Энде наберите дыхание дракона пустой бутылкой из фиолетового облака. После первой победы сдвиньте яйцо поршнем или уроните на факел.",
  dragon_egg:
    "В Энде наберите дыхание дракона пустой бутылкой из фиолетового облака. После первой победы сдвиньте яйцо поршнем или уроните на факел.",
  elytra:
    "Обыщите внешние острова Энда. Крылья висят в рамке на корабле у города, панцири выпадают с шалкеров.",
  shulker_shell:
    "Обыщите внешние острова Энда. Крылья висят в рамке на корабле у города, панцири выпадают с шалкеров.",
  emerald: "Торгуйте с жителями. Для блока нужны девять изумрудов.",
  emerald_block: "Торгуйте с жителями. Для блока нужны девять изумрудов.",
  end_stone:
    "Добывайте эндерняк на островах Энда. Четыре блока дают четыре кирпичных блока, из которых на камнерезе делают плиты.",
  end_stone_bricks:
    "Добывайте эндерняк на островах Энда. Четыре блока дают четыре кирпичных блока, из которых на камнерезе делают плиты.",
  end_stone_brick_slab:
    "Добывайте эндерняк на островах Энда. Четыре блока дают четыре кирпичных блока, из которых на камнерезе делают плиты.",
  experience_bottle: "Купите пузырёк опыта у жителя-священника уровня мастера.",
  feather:
    "Перо выпадает с кур, шкурка с кроликов, кожа с коров. Четыре кроличьи шкурки дают кожу.",
  leather:
    "Перо выпадает с кур, шкурка с кроликов, кожа с коров. Четыре кроличьи шкурки дают кожу.",
  rabbit_hide:
    "Перо выпадает с кур, шкурка с кроликов, кожа с коров. Четыре кроличьи шкурки дают кожу.",
  leather_boots:
    "Соберите кожу с коров. Для ботинок нужно 4, шлема 5, поножей 7, нагрудника 8.",
  leather_leggings:
    "Соберите кожу с коров. Для ботинок нужно 4, шлема 5, поножей 7, нагрудника 8.",
  leather_helmet:
    "Соберите кожу с коров. Для ботинок нужно 4, шлема 5, поножей 7, нагрудника 8.",
  leather_chestplate:
    "Соберите кожу с коров. Для ботинок нужно 4, шлема 5, поножей 7, нагрудника 8.",
  flint: "Разрушайте гравий без Шёлкового касания до выпадения кремня.",
  glass: "Переплавьте песок в печи.",
  glow_ink_sac: "Выпадает со светящихся спрутов в тёмных подземных водоёмах.",
  gunpowder: "Победите крипера до взрыва.",
  hay_block: "Соедините девять пшениц или соберите тюки в деревне.",
  heart_of_the_sea:
    "Найдите карту в кораблекрушении и раскопайте зарытый клад под красным крестом.",
  honey_bottle: "Используйте бутылку на полном улье. Под ним разожгите костёр.",
  ice: "Добывайте лёд с Шёлковым касанием в холодных биомах. Девять блоков льда дают плотный лёд.",
  packed_ice:
    "Добывайте лёд с Шёлковым касанием в холодных биомах. Девять блоков льда дают плотный лёд.",
  lantern:
    "Окружите обычный факел или факел душ восемью железными самородками.",
  soul_lantern:
    "Окружите обычный факел или факел душ восемью железными самородками.",
  lightning_rod: "Три медных слитка.",
  nautilus_shell:
    "Рыбалка, странствующий торговец или утопленник с раковиной в руке.",
  nether_brick:
    "Добывайте незерак в Незере. Переплавьте его в кирпичи. Четыре кирпича дают блок.",
  nether_bricks:
    "Добывайте незерак в Незере. Переплавьте его в кирпичи. Четыре кирпича дают блок.",
  netherrack:
    "Добывайте незерак в Незере. Переплавьте его в кирпичи. Четыре кирпича дают блок.",
  netherite_scrap:
    "Копайте древние обломки в Незере около Y 15 алмазной киркой. Переплавьте в лом. Четыре куска лома и четыре золотых слитка дают слиток незерита. Блок требует девять слитков.",
  netherite_ingot:
    "Копайте древние обломки в Незере около Y 15 алмазной киркой. Переплавьте в лом. Четыре куска лома и четыре золотых слитка дают слиток незерита. Блок требует девять слитков.",
  netherite_block:
    "Копайте древние обломки в Незере около Y 15 алмазной киркой. Переплавьте в лом. Четыре куска лома и четыре золотых слитка дают слиток незерита. Блок требует девять слитков.",
  netherite_boots:
    "На кузнечном столе соедините шаблон незеритового улучшения из бастиона, соответствующий алмазный предмет и незеритовый слиток.",
  netherite_helmet:
    "На кузнечном столе соедините шаблон незеритового улучшения из бастиона, соответствующий алмазный предмет и незеритовый слиток.",
  netherite_leggings:
    "На кузнечном столе соедините шаблон незеритового улучшения из бастиона, соответствующий алмазный предмет и незеритовый слиток.",
  netherite_chestplate:
    "На кузнечном столе соедините шаблон незеритового улучшения из бастиона, соответствующий алмазный предмет и незеритовый слиток.",
  netherite_sword:
    "На кузнечном столе соедините шаблон незеритового улучшения из бастиона, соответствующий алмазный предмет и незеритовый слиток.",
  obsidian:
    "Залейте источник лавы водой. Добывайте алмазной или незеритовой киркой.",
  paper: "Из трёх стеблей сахарного тростника получаются три листа бумаги.",
  phantom_membrane:
    "Охотьтесь на фантомов ночью после трёх игровых суток без сна.",
  potato:
    "Собирайте зрелую картошку в деревнях или на своей грядке. Ядовитая иногда выпадает вместе с обычной.",
  poisonous_potato:
    "Собирайте зрелую картошку в деревнях или на своей грядке. Ядовитая иногда выпадает вместе с обычной.",
  prismarine_bricks:
    "Победите стражей у океанского монумента. Девять осколков дают призмариновые кирпичи. Кристаллы также выпадают из морских фонарей.",
  prismarine_shard:
    "Победите стражей у океанского монумента. Девять осколков дают призмариновые кирпичи. Кристаллы также выпадают из морских фонарей.",
  prismarine_crystals:
    "Победите стражей у океанского монумента. Девять осколков дают призмариновые кирпичи. Кристаллы также выпадают из морских фонарей.",
  pufferfish: "Рыбалка или охота на иглобрюха в тёплом океане.",
  quartz_bricks:
    "Добывайте кварц в Незере. Из четырёх кварцев сделайте блок, затем обработайте на камнерезе.",
  red_terracotta:
    "В бесплодных землях добудьте красную керамику или окрасьте восемь блоков керамики красным красителем.",
  redstone:
    "Добывайте красную руду под землёй железной киркой. Девять единиц пыли дают блок.",
  redstone_block:
    "Добывайте красную руду под землёй железной киркой. Девять единиц пыли дают блок.",
  rotten_flesh: "Выпадает с зомби и утопленников.",
  shield:
    "Для щита нужны 6 досок и слиток железа. Для кузнечного стола — 4 доски и 2 слитка железа.",
  smithing_table:
    "Для щита нужны 6 досок и слиток железа. Для кузнечного стола — 4 доски и 2 слитка железа.",
  slime_ball:
    "Убивайте маленьких слизней ночью на болотах или в слизневых чанках ниже Y 40.",
  snow_block: "Четыре снежка, полученных лопатой со снега.",
  soul_sand: "Соберите песок душ в долине песка душ в Незере.",
  spectral_arrow: "Одна стрела и четыре светопыли дают две призрачные стрелы.",
  spore_blossom: "Сорвите розовый цветок с потолка пышной пещеры.",
  spyglass: "Два медных слитка и осколок аметиста.",
  string: "Выпадает с пауков. Также можно срезать паутину мечом.",
  sweet_berries: "Соберите ягоды с кустов в тайге.",
  totem_of_undying: "Победите заклинателя в рейде или лесном особняке.",
  wind_charge:
    "Разберите стержень вихря из камер испытаний на четыре заряда ветра.",
  yellow_dye:
    "Одуванчик даёт жёлтый краситель, костная мука — белый. Для бирюзового соедините синий и зелёный.",
  cyan_dye:
    "Одуванчик даёт жёлтый краситель, костная мука — белый. Для бирюзового соедините синий и зелёный.",
  white_dye:
    "Одуванчик даёт жёлтый краситель, костная мука — белый. Для бирюзового соедините синий и зелёный.",
  void_stone: "Ищите в разрушенной цитадели на внешних островах Энда.",
  bloody_vellum: "Поместите кожу хоглина в алхимический котёл с 1000 мВ крови.",
  ice_spider_egg: "Ищите в логове ледяных пауков среди кладок.",
  ice_venom_vial:
    "В алхимическом котле соедините ледяной клык с 250 мВ воды. Наберите результат в пузырёк.",
  potion:
    "Используйте алхимический котёл и стеклянный пузырёк. Для разных эликсиров нужны разные основы.",
  captured_grottol: "Добудьте Гроттола киркой с Шёлковым касанием.",
  clawed_log: "Ищите деревья со следами когтей в джунглях рядом с Элокосой.",
  trapped_thunder_bottle: "Используйте пустую бутылку во время грозы.",
  auric_ore:
    "Откройте руководство по рудам ниже для точных высот, биомов и нужного инструмента.",
  demoniteore:
    "Откройте руководство по рудам ниже для точных высот, биомов и нужного инструмента.",
  fire_embers_ore:
    "Откройте руководство по рудам ниже для точных высот, биомов и нужного инструмента.",
  rose_quartz_ore:
    "Откройте руководство по рудам ниже для точных высот, биомов и нужного инструмента.",
  deepslatediamondore:
    "Откройте руководство по рудам ниже для точных высот, биомов и нужного инструмента.",
  rubyore:
    "Откройте руководство по рудам ниже для точных высот, биомов и нужного инструмента.",
  sapphire_ore:
    "Откройте руководство по рудам ниже для точных высот, биомов и нужного инструмента.",
  sapphire_ruby_ore:
    "Откройте руководство по рудам ниже для точных высот, биомов и нужного инструмента.",
  dead_king_phylactery_shard:
    "Проверьте хранилище Мёртвого короля в катакомбах.",
  ancient_knowledge_fragment: "Ищите в катакомбах и цитадели Незера.",
};
const variant = (k) => tags[k]?.[0] || k.split("|")[0];
function sprite(k) {
  if (!k) return "";
  const i = ICONS[variant(k)];
  return i == null
    ? ""
    : '<span class="sprite" aria-hidden="true" style="--ix:' +
        (i % 32) +
        ";--iy:" +
        Math.floor(i / 32) +
        '"></span>';
}
function options(k) {
  return [
    ...new Set(k.split("|").flatMap((t) => (tags[t]?.length ? tags[t] : [t]))),
  ];
}
function materialKey(k) {
  const choices = options(k);
  if (choices.length === 1 && !k.startsWith("#minecraft:")) k = choices[0];
  return byKey.has("craft/" + k)
    ? "craft/" + k
    : "material/" + k.replaceAll("#", "tag-").replaceAll("|", "~");
}
const materialKeys = new Set(
  [
    "cataclysm:crystallized_coral_fragments|cataclysm:crystallized_coral",
    ...Object.keys(items),
    ...recipes.flatMap((r) => r[2].flat()),
    ...Object.values(tags).flat(),
    ...recipes.flatMap((r) => r[2].flat().flatMap((k) => k.split("|"))),
  ].filter(Boolean),
);
for (const k of materialKeys) {
  const key = materialKey(k);
  if (!byKey.has(key))
    byKey.set(key, {
      key,
      name: k.split("|").map(lab).join(" / "),
      o: {
        resource:
          k.startsWith("#minecraft:") || options(k).length > 1 ? k : variant(k),
      },
    });
}
function supplies(a, labels = [], brew = null) {
  const keys = [...new Set(a.filter(Boolean))];
  return (
    '<div class="supplies">' +
    keys
      .map((k) => {
        const count = a.filter((v) => v === k).length;
        return (
          '<a href="#' +
          materialKey(k) +
          '" class="supply">' +
          sprite(k) +
          "<span>" +
          (labels[a.indexOf(k)]
            ? "<small>" + esc(labels[a.indexOf(k)]) + "</small>"
            : "") +
          esc(k.split("|").map(lab).join(" / ")) +
          "</span><b>" +
          (brew && a.indexOf(k) === 0 ? brew[0] + " мВ" : "× " + count) +
          "</b>" +
          ic("right") +
          "</a>"
        );
      })
      .join("") +
    "</div>"
  );
}
function recipe([k, t, a, count]) {
  const brew = Array.isArray(count),
    labels = t.includes("smithing")
      ? ["Шаблон", "Основа", "Добавка"]
      : t === "weapon_fusion"
        ? ["Основа", "Добавка"]
        : brew
          ? ["Жидкость", "Реагент"]
          : [];
  return (
    h(stations[t] + " · выход " + (brew ? count[1] + " мВ" : count + " шт.")) +
    supplies(a.flat(), labels, brew ? count : null) +
    (t === "smithing_reroll"
      ? hint("Заменяет руну готового оружия.")
      : t === "weapon_fusion"
        ? link(find("mechanical_fusion_anvil"))
        : brew
          ? link(find("alchemist_cauldron"))
          : "")
  );
}
function resourceDetail(k) {
  const opts = options(k),
    choice = opts.length > 1,
    where = origins[k] || gathering[k.split(":")[1]],
    src = records.filter((x) =>
      x.sec === "places"
        ? x.o.ch.includes(k)
        : x.sec === "mobs"
          ? x.o.d.some(([v]) => v === k)
          : false,
    );
  return (
    intro(
      choice ? "Варианты" : "Материал",
      choice ? "Подойдёт один из предметов" : lab(k),
      choice ? "" : k,
    ) +
    (choice
      ? '<div class="links">' +
        opts
          .map(
            (v) =>
              '<a class="usage" href="#' +
              materialKey(v) +
              '">' +
              sprite(v) +
              esc(lab(v)) +
              ic("right") +
              "</a>",
          )
          .join("") +
        "</div>"
      : "") +
    (where ? h("Как получить") + para(where) : "") +
    (k.startsWith("oreandmore:") ? link(find("ore")) : "") +
    (k.endsWith("_ink") ? link(find("ink")) : "") +
    related(src, "Где добыть") +
    related(uses(k), "Где используется")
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
      "Cataclysm: Spellbooks 1.1.15",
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
      "Параметры 111 основных и 59 дополнительных заклинаний рассчитаны по формулам модов для базовой силы 100%. Если отдельное значение не определено, оно пропущено. Ace’s Spell Utils обеспечивает вспомогательные механики предметов и проверок. Ограничения сервера, настройки и наборы данных могут изменить результат.",
    ) +
    para(
      "Иконки предметов взяты из ресурсов Minecraft и соответствующих модов. Для части объёмных блоков показана текстура материала. Иллюстрации локаций созданы специально для вики и не воспроизводят точную геометрию построек. Закладки и этапы хранятся только в браузере на этом устройстве.",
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
  const body = o.calc
    ? calculator(o)
    : o.resource
      ? resourceDetail(o.resource)
      : x.key === "about/info"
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
    (depth > 1 || history.state?.nested ? "Назад" : sections[sec][0]) +
    '</button><button title="Скопировать ссылку" aria-label="Скопировать ссылку" data-copy>' +
    ic("share") +
    "</button>" +
    (x.sec ? bookmark(x) : "") +
    '<button aria-label="Закрыть" data-close>' +
    ic("close") +
    "</button></div>" +
    (n ? art(n, "", true) : "") +
    '<div class="article">' +
    sprite(o.k || o.resource) +
    body +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  document.title = x.name + " — MineWiki";
}
function route() {
  const k = location.hash.slice(1) || "places",
    x =
      k === "about/info"
        ? { key: k, name: "О вики" }
        : calcRoute(k) || byKey.get(k);
  if (x) {
    if (!sec)
      section(
        x.sec || (x.o?.calc ? "spells" : x.o?.resource ? "craft" : "places"),
      );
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
    (depth > (all ? 0 : 1) || history.state?.nested) &&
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
    if (calcRoute(k) || byKey.has(k) || k === "about/info") {
      e.preventDefault();
      if (k === current?.key) return;
      depth++;
      history.pushState(
        { article: k, depth, fromSite: true, nested: modal.open },
        "",
        el.hash,
      );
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
