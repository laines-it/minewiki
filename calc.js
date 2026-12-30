// Iron's Spells 3.16.4: keep the game's order of floating point operations.
function scrollPlan(s, level, brew) {
  const raw = [0.3, 0.25, 0.2, 0.15, 0.1],
    min = Object.keys(rarity).indexOf(s.r);
  const weights = raw.slice(min),
    sum = weights.reduce((a, b) => a + b, 0);
  let cumulative = 0;
  const ends = weights.map(
    (w) => (cumulative += min ? (w / sum) * (1 - sum) + w : w),
  );
  const rank = (l) =>
    s.l === 1 ? min : l === s.l ? 4 : min + ends.findIndex((x) => l / s.l <= x);
  const candidates = ends
    .map((_, i) => {
      const start = i ? Math.floor(ends[i - 1] * s.l) + 1 : 1;
      const inks = [min + i];
      for (let l = start + 1; l <= level; l++) inks.push(rank(l));
      return { start, inks, cost: inks.reduce((a, t) => a + 4 ** t, 0) };
    })
    .filter((x) => x.start <= level);
  return candidates.sort(
    (a, b) =>
      (brew ? a.cost - b.cost : 0) || b.start - a.start || a.cost - b.cost,
  )[0];
}
function calcRoute(key) {
  const [, id, l, flags = ""] = key.split("/");
  if (!key.startsWith("calc/")) return;
  const s = spells.find((x) => x.id === id);
  if (
    !s ||
    !Number.isInteger(+l) ||
    +l < 1 ||
    +l > s.l ||
    !/^[gku]*$/.test(flags)
  )
    return;
  return {
    key,
    name: "Калькулятор · " + s.name + " · " + l,
    o: { calc: true, s, l: +l, flags },
  };
}
function calculator({ s, l, flags }) {
  const brew = !flags.includes("g"),
    tools = !flags.includes("k"),
    learn = !flags.includes("u");
  const option = (value, text, selected) =>
    '<option value="' +
    value +
    '" ' +
    (selected ? "selected" : "") +
    ">" +
    esc(text) +
    "</option>";
  const check = (flag, label, on) =>
    '<label><input type="checkbox" data-flag="' +
    flag +
    '" ' +
    (on ? "checked" : "") +
    "> " +
    label +
    "</label>";
  let head =
    '<div class="over">Мастерская · 1 свиток</div><h2>Калькулятор заклинаний</h2><div class="calcbox"><div>Заклинание<button type="button" id="pickSpell" aria-expanded="false" aria-controls="pickerPanel" value="' +
    s.id +
    '">' +
    esc(s.name) +
    ic("down") +
    '</button></div><label>Уровень<select id="pickLevel">' +
    Array.from({ length: s.l }, (_, i) =>
      option(i + 1, i + 1, l === i + 1),
    ).join("") +
    '</select></label></div><div id="pickerPanel" hidden><input type="search" id="spellQuery" placeholder="Название, школа или роль" aria-label="Поиск заклинания"><div id="spellChoices"></div></div><div class="chosenSpell">' +
    spellBrief(s) +
    "</div>";
  if (["item", "loot"].includes(s.special))
    return (
      head +
      note(
        s.special === "item"
          ? "Заклинание встроено в экипировку. Отдельный свиток нельзя изготовить."
          : "Это трофейный свиток. Начальный уровень зависит от добычи, рецепт кузницы отсутствует.",
      ) +
      links([s.id])
    );
  const { start, inks } = scrollPlan(s, l, brew);
  const ink = (t) => "irons_spellbooks:" + Object.keys(rarity)[t] + "_ink";
  const M = (k) => "minecraft:" + k,
    I = (k) => "irons_spellbooks:" + k,
    C = (k) => "cataclysm_spellbooks:" + k;
  const focus = {
    fire: M("blaze_rod"),
    holy: I("divine_pearl"),
    blood: I("blood_vial"),
    ice: I("frozen_bone"),
    ender: M("ender_pearl"),
    nature: M("poisonous_potato"),
    evocation: M("emerald"),
    lightning: I("lightning_bottle"),
    eldritch: M("echo_shard"),
    abyssal: "cataclysm:crystallized_coral_fragments",
    technomancy: C("arcane_cog"),
  }[s.s];
  const unlock =
    learn &&
    {
      learn: I("eldritch_manuscript"),
      frozen: C("frozen_tablet"),
      burning: C("burning_manuscript"),
      sea: C("abyssal_manuscript"),
      end: C("oracle_shulker_shell_script"),
      desert: C("hieroglyph_manuscript"),
      encoded: C("encoded_print"),
      disc: C("strange_disc"),
      crystal: C(
        s.id === "amethyst_puncture"
          ? "crystallized_manuscript"
          : "blessed_crystallized_manuscript",
      ),
    }[s.special];
  const stations = [I("scroll_forge")];
  if (start < l) stations.push(I("arcane_anvil"));
  if ((brew && inks.some(Boolean)) || s.s === "blood")
    stations.push(I("alchemist_cauldron"));
  if (unlock === C("strange_disc")) stations.push(M("jukebox"));
  head +=
    '<div class="calcflags">' +
    check("g", "Варить из обычных чернил", brew) +
    check("k", "Изготовить станки", tools) +
    (s.special ? check("u", "Включить изучение", learn) : "") +
    "</div>";
  const totals = new Map(),
    rest = {},
    steps = [],
    vanilla = {
      paper: [3, "sugar_cane", 3],
      polished_deepslate: [4, "cobbled_deepslate", 4],
      cauldron: [1, "iron_ingot", 7],
      amethyst_block: [1, "amethyst_shard", 4],
      iron_block: [1, "iron_ingot", 9],
      anvil: [1, "iron_block", 3, "iron_ingot", 4],
      jukebox: [1, "oak_planks", 8, "diamond", 1],
      oak_planks: [4, "oak_log", 1],
      glass_bottle: [3, "glass", 3],
      glass: [1, "sand", 1],
      gold_ingot: [1, "raw_gold", 1],
      iron_ingot: [1, "raw_iron", 1],
      copper_ingot: [1, "raw_copper", 1],
    };
  const namesOf = {
    sugar_cane: "Тростник растёт у воды на берегах рек.",
    cobbled_deepslate: "Копайте ниже Y 0 киркой без Шёлкового касания.",
    sand: "Берега рек, пляжи и пустыни.",
    raw_copper:
      "Медная руда в карстовых пещерах. Нужна каменная кирка или лучше.",
    raw_iron:
      "Железная руда в горах и пещерах. Нужна каменная кирка или лучше.",
    raw_gold:
      "Золотая руда в бесплодных землях или под землёй. Нужна железная кирка или лучше.",
    coal: "Каменный уголь в горах и пещерах.",
    arcane_essence: "Маги и сундуки магических построек.",
    cinder_essence: "Древнее поле битвы в Незере.",
    frozen_bone: "Зимогоры в снежных биомах.",
    crystallized_coral_fragments: "Коралловые големы в Затонувшем городе.",
    ancient_knowledge_fragment: "Сундуки катакомб и цитадели Незера.",
    burning_knowledge_fragment:
      "Огненные ревенанты и берсерки на Пылающей арене.",
    strange_disc_fragment: "The Watcher и The Prowler на Древней фабрике.",
    witherite_ingot: "Древняя фабрика, босс Предвестник.",
    ignitium_ingot: "Игнис на Пылающей арене.",
    cursium_ingot: "Маледиктус в Ледяной тюрьме.",
    abyssal_manuscript: "Левиафан в Затонувшем городе.",
    oracle_shulker_shell_script: "Страж Энда в Разрушенной цитадели.",
    encoded_print: "Незеритовый монстр в Кузнице душ.",
    hieroglyph_manuscript: "Древние Останки в Проклятой пирамиде.",
  };
  let smelt = 0;
  const add = (k, n) => totals.set(k, (totals.get(k) || 0) + n);
  function need(k, n) {
    const id = k.split(":")[1],
      used = Math.min(rest[k] || 0, n);
    rest[k] = (rest[k] || 0) - used;
    n -= used;
    if (!n) return;
    let out = 1,
      inputs = [],
      verb = "Верстак";
    if (k.startsWith("minecraft:") && vanilla[id]) {
      const [count, ...pairs] = vanilla[id];
      out = count;
      for (let j = 0; j < pairs.length; j += 2)
        inputs.push([M(pairs[j]), pairs[j + 1]]);
      if (id.endsWith("_ingot") || id === "glass") {
        verb = "Печь";
        smelt += n;
      }
    } else if (id === "blood_vial" || id === "lightning_bottle") {
      inputs = [[M("glass_bottle"), 1]];
      verb =
        id === "blood_vial"
          ? "Алхимический котёл · Налейте воду, поместите внутрь моба и наберите кровь"
          : schools[s.s][2];
    } else if (brew && id.endsWith("_ink") && k !== ink(0)) {
      const t = Object.keys(rarity).indexOf(id.slice(0, -4));
      inputs = [
        [ink(t - 1), 4],
        [
          M(
            ["", "copper_ingot", "iron_ingot", "gold_ingot", "amethyst_shard"][
              t
            ],
          ),
          1,
        ],
      ];
      verb = "Алхимический котёл";
    } else {
      const r = recipes.find(
        (x) =>
          x[0] === k &&
          ["crafting_shaped", "crafting_shapeless", "amethyst_bless"].includes(
            x[1],
          ) &&
          !x[2].flat().some((y) => y.endsWith("_block") && x[3] === 9),
      );
      if (
        !r ||
        r[2].flat().includes(k) ||
        k.startsWith("cataclysm:") ||
        id.endsWith("_ink")
      ) {
        add(k, n);
        return;
      }
      out = r[3];
      if (r[1] === "amethyst_bless") verb = "Алтарь аметиста в гнезде";
      const parts = {};
      for (const cell of r[2].flat().filter(Boolean)) {
        const part =
          {
            "#c:ingots/iron": M("iron_ingot"),
            "#c:ingots/gold": M("gold_ingot"),
            "#c:gems/diamond": M("diamond"),
            "#c:gems/amethyst": M("amethyst_shard"),
            "#irons_spellbooks:arcane_ingot_base": M("iron_ingot"),
          }[cell] || cell;
        parts[part] = (parts[part] || 0) + 1;
      }
      inputs = Object.entries(parts);
    }
    const runs = Math.ceil(n / out);
    rest[k] += runs * out - n;
    for (const [key, q] of inputs) need(key, q * runs);
    if (verb === "Печь") return;
    steps.push(
      verb +
        " · " +
        inputs.map(([key, q]) => lab(key) + " × " + q * runs).join(" + ") +
        " → " +
        lab(k) +
        " × " +
        runs * out +
        (runs > 1 && verb === "Алхимический котёл"
          ? " (" + runs + " варок по 4 флакона и 1 реагенту)"
          : ""),
    );
  }
  if (tools) for (const k of stations) need(k, 1);
  if (unlock) {
    need(unlock, 1);
    steps.push(
      unlock === C("strange_disc")
        ? "Присядьте и поставьте пластинку в проигрыватель."
        : "Изучите «" + s.name + "» с помощью предмета «" + lab(unlock) + "».",
    );
  }
  need(M("paper"), 1);
  need(focus, 1);
  const counts = Array(5).fill(0);
  for (const t of inks) counts[t]++;
  for (let t = 0; t < 5; t++) if (counts[t]) need(ink(t), counts[t]);
  if (smelt) {
    add(M("coal"), Math.ceil(smelt / 8));
    steps.unshift(
      "Печь · " +
        ["raw_copper", "raw_gold", "raw_iron", "sand"]
          .filter((k) => totals.has(M(k)))
          .map(
            (k) =>
              lab(M(k)) +
              " → " +
              lab(
                M(
                  {
                    raw_copper: "copper_ingot",
                    raw_gold: "gold_ingot",
                    raw_iron: "iron_ingot",
                    sand: "glass",
                  }[k],
                ),
              ) +
              " × " +
              totals.get(M(k)),
          )
          .join(", ") +
        ". Плавьте без пауз, 1 уголь на 8 предметов.",
    );
  }
  steps.push(
    "Кузница свитков · Бумага × 1 + " +
      lab(focus) +
      " × 1 + " +
      lab(ink(inks[0])) +
      " × 1 → «" +
      s.name +
      "», уровень " +
      start +
      ".",
  );
  inks
    .slice(1)
    .forEach((t, i) =>
      steps.push(
        "Волшебная наковальня · Свиток уровня " +
          (start + i) +
          " + " +
          lab(ink(t)) +
          " × 1 → уровень " +
          (start + i + 1) +
          ".",
      ),
    );
  const source = (k) =>
    namesOf[k.split(":")[1]] ||
    (k.endsWith("_ink")
      ? "Магические постройки и переработка свитков в котле."
      : origins[k] || gathering[k.split(":")[1]] || schools[s.s][2]);
  const row = ([k, n]) =>
    '<a class="supply" href="#' +
    materialKey(k) +
    '">' +
    sprite(k) +
    "<span>" +
    esc(lab(k)) +
    "<small>" +
    esc(source(k)) +
    "</small></span><b>× " +
    n +
    "</b>" +
    ic("right") +
    "</a>";
  const leftover = Object.entries(rest)
    .filter(([, n]) => n)
    .map(([k, n]) => lab(k) + " × " + n);
  return (
    head +
    stat([
      ["Кузница", "Ур. " + start],
      ["Улучшений", l - start],
      ["Флаконов для свитка", inks.length],
    ]) +
    para(
      counts
        .map((n, t) => (n ? lab(ink(t)) + " × " + n : ""))
        .filter(Boolean)
        .join(" · "),
    ) +
    h("Всего собрать") +
    '<div class="supplies calcrows">' +
    [...totals].map(row).join("") +
    "</div>" +
    hint(
      "Расчёт на один свиток уровня " +
        l +
        ". Верстак и печь уже есть. " +
        (tools ? "Станки учтены по одному." : "Используем готовые станки.") +
        " Книга и запись в неё не входят в расчёт." +
        (s.s === "technomancy" ? " Для шестерни выбрано железо." : "") +
        (brew
          ? " Выбран путь с наименьшим расходом обычных чернил."
          : " Готовые чернила берём без варки."),
    ) +
    h("Порядок действий") +
    links(stations.map((k) => "craft/" + k).filter((k) => find(k))) +
    '<ol class="plan">' +
    steps.map((x) => "<li>" + esc(x) + "</li>").join("") +
    "</ol>" +
    (leftover.length
      ? hint("Останется после крафта · " + leftover.join(", "))
      : "") +
    links([s.id, "ink", "start"])
  );
}
document.addEventListener("change", (e) => {
  if (!e.target.matches("#pickSpell,#pickLevel,[data-flag]")) return;
  const id = document.querySelector("#pickSpell").value;
  const level =
    e.target.id === "pickSpell"
      ? 1
      : document.querySelector("#pickLevel").value;
  const flags = [...document.querySelectorAll("[data-flag]:not(:checked)")]
    .map((x) => x.dataset.flag)
    .join("");
  const key = "calc/" + id + "/" + level + (flags ? "/" + flags : "");
  history.replaceState({ ...history.state, article: key }, "", "#" + key);
  show(calcRoute(key));
  document
    .getElementById(e.target.id || "pickLevel")
    ?.focus({ preventScroll: true });
});
const roleColors = {
  Мобильность: "#68e0ea",
  "Дальний бой": "#ffbe74",
  Усиление: "#ffe580",
  Контроль: "#c5a1ff",
  Призыв: "#f6a7df",
  "Ближний бой": "#ff9084",
  Утилита: "#c4cdd4",
  "По площади": "#ff9787",
  Защита: "#88bcff",
  Лечение: "#77ecaa",
};
function spellBrief(x) {
  return (
    '<span class="spellmeta"><span>Школа · ' +
    esc(schools[x.s][0]) +
    '</span><b style="--role:' +
    roleColors[x.role] +
    '">' +
    esc(x.role) +
    '</b></span><span class="spelltext">' +
    esc(x.desc) +
    "</span>"
  );
}
function pickerRows() {
  const field = document.querySelector("#spellQuery"),
    q = field.value.trim().toLowerCase().replaceAll("ё", "е");
  const rows = spells
    .filter((x) =>
      [x.name, x.en, x.role, schools[x.s][0]]
        .join(" ")
        .toLowerCase()
        .replaceAll("ё", "е")
        .includes(q),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  document.querySelector("#spellChoices").innerHTML =
    rows
      .map(
        (x) =>
          '<button type="button" data-choice="' +
          x.id +
          '" aria-pressed="' +
          (x.id === document.querySelector("#pickSpell").value) +
          '"><strong>' +
          esc(x.name) +
          "</strong>" +
          spellBrief(x) +
          "</button>",
      )
      .join("") || "<p>Нет совпадений</p>";
  document.querySelector("#spellChoices").scrollTop = 0;
}
document.addEventListener("input", (e) => {
  if (e.target.id === "spellQuery") pickerRows();
});
document.addEventListener("click", (e) => {
  const trigger = e.target.closest("#pickSpell"),
    choice = e.target.closest("[data-choice]");
  if (trigger) {
    const panel = document.querySelector("#pickerPanel");
    panel.hidden = !panel.hidden;
    trigger.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) {
      pickerRows();
      document.querySelector("#spellQuery").focus();
    }
  } else if (choice) {
    const button = document.querySelector("#pickSpell");
    if (button.value === choice.dataset.choice) {
      button.click();
      button.focus();
      return;
    }
    button.value = choice.dataset.choice;
    button.dispatchEvent(new Event("change", { bubbles: true }));
  }
});
document.addEventListener("keydown", (e) => {
  const panel = document.querySelector("#pickerPanel:not([hidden])");
  if (!panel) return;
  const btn = document.querySelector("#pickSpell");
  if (e.key === "Escape") {
    e.preventDefault();
    btn.click();
    btn.focus();
    return;
  }
  if (!panel.contains(e.target)) return;
  const current = e.target.closest("[data-choice]");
  if (e.key === "ArrowDown") {
    e.preventDefault();
    (current
      ? current.nextElementSibling
      : panel.querySelector("button")
    )?.focus();
  }
  if (e.key === "ArrowUp") {
    e.preventDefault();
    (
      current?.previousElementSibling || document.querySelector("#spellQuery")
    ).focus();
  }
  if (e.key === "Enter" && !current) {
    e.preventDefault();
    panel.querySelector("button")?.click();
  }
});
