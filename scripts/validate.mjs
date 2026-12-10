// データのスキーマバリデーション(npm run validate)
// キャラ・理想ステータス・回し方の部品について、必須フィールド欠落 / 出典未記入 / 列挙値・日付形式 / 手順文のトークンの誤りを見る
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../src/data/characters");

// src/data/theme.ts・src/lib/rotation/tokens.ts と揃えること
const ATTRS = ["炎", "氷", "電気", "物理", "エーテル", "霜烈", "玄墨", "風", "凛刃", "燎源"];
const ROLES = ["強攻", "撃破", "異常", "支援", "防護", "命破", "鋭御"];
const RARITIES = ["S", "A", "Z"];

const errors = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);

const files = readdirSync(DIR).filter((f) => f.endsWith(".json"));
if (files.length === 0) err("(characters)", "キャラJSONが1件もありません");

const seenIds = new Set();

for (const file of files) {
  let c;
  try {
    c = JSON.parse(readFileSync(join(DIR, file), "utf8"));
  } catch (e) {
    err(file, `JSONとして読めません: ${e.message}`);
    continue;
  }

  if (!/^[a-z0-9-]+$/.test(c.id ?? "")) err(file, `id は英小文字/数字/ハイフンのみ: "${c.id}"`);
  if (c.id && seenIds.has(c.id)) err(file, `id が重複しています: "${c.id}"`);
  seenIds.add(c.id);
  if (c.id && file !== `${c.id}.json`) err(file, `ファイル名と id が不一致 ("${c.id}")`);

  for (const key of ["name", "faction"]) {
    if (typeof c[key] !== "string" || c[key].trim() === "") err(file, `${key} が未記入です`);
  }
  if (!RARITIES.includes(c.rarity)) err(file, `rarity が不正: "${c.rarity}" (S/A)`);
  if (!ATTRS.includes(c.attr)) err(file, `attr が不正: "${c.attr}"`);
  if (!ROLES.includes(c.role)) err(file, `role が不正: "${c.role}"`);
  if (!/^#[0-9a-fA-F]{6}$/.test(c.color ?? "")) err(file, `color は #rrggbb 形式: "${c.color}"`);

  if (c.image != null) {
    if (typeof c.image !== "string" || !c.image.startsWith("/")) {
      err(file, `image は "/chars/xxx.jpg" 形式: "${c.image}"`);
    } else if (!existsSync(join(DIR, "../../../public", c.image))) {
      err(file, `image ファイルが存在しません: public${c.image}`);
    }
  }
  if (c.metaVerified != null && typeof c.metaVerified !== "boolean") {
    err(file, "metaVerified は true/false で指定");
  }
  if (c.note != null && typeof c.note !== "string") err(file, "note は文字列で指定");
}

// index.ts への登録漏れチェック
const indexSrc = readFileSync(join(DIR, "index.ts"), "utf8");
for (const file of files) {
  if (!indexSrc.includes(`./${file}`)) err(file, "characters/index.ts にimportされていません");
}

// ───────── 理想ステータス・相性(src/data/builds) ─────────
const BUILD_DIR = join(DIR, "../builds");
const charIds = new Set(files.map((f) => f.replace(/\.json$/, "")));
const buildFiles = existsSync(BUILD_DIR) ? readdirSync(BUILD_DIR).filter((f) => f.endsWith(".json")) : [];
const buildIndex = existsSync(join(BUILD_DIR, "index.ts")) ? readFileSync(join(BUILD_DIR, "index.ts"), "utf8") : "";
for (const file of buildFiles) {
  const at = `builds/${file}`;
  let b;
  try {
    b = JSON.parse(readFileSync(join(BUILD_DIR, file), "utf8"));
  } catch (e) {
    err(at, `JSONとして読めません: ${e.message}`);
    continue;
  }
  if (file !== `${b.id}.json`) err(at, `ファイル名と id が不一致 ("${b.id}")`);
  if (!charIds.has(b.id)) err(at, `キャラが存在しません: "${b.id}"`);
  if (!buildIndex.includes(`./${file}`)) err(at, "builds/index.ts にimportされていません");
  if (!Array.isArray(b.sources) || b.sources.length === 0) err(at, "sources(出典)がありません");
  for (const s of b.sources ?? []) {
    if (!Array.isArray(s) || !s[0] || !/^https:\/\//.test(s[1] ?? "")) err(at, `sources は [名前, https://…]: ${JSON.stringify(s)}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.sourceDate ?? "")) err(at, `sourceDate は "YYYY-MM-DD" 形式: "${b.sourceDate}"`);
  if (typeof b.verified !== "boolean") err(at, "verified は true/false で指定");
  if (!b.core?.stat) err(at, "core.stat が未記入です");
  if (b.core?.target && !["必須", "目標"].includes(b.core.level)) err(at, `core.level は 必須/目標: "${b.core.level}"`);
  const tt = b.targetTiers;
  if (tt) {
    if (!tt.head || !Array.isArray(tt.cols) || tt.cols.length === 0) err(at, "targetTiers は head と cols が必要です");
    for (const r of tt.rows ?? []) {
      if (!r[0] || !Array.isArray(r[1]) || r[1].length !== tt.cols.length) err(at, `targetTiers.rows の値の数が cols と合いません: ${JSON.stringify(r)}`);
    }
    if (tt.pick !== undefined && !(tt.pick >= 0 && tt.pick < tt.cols.length)) err(at, `targetTiers.pick が範囲外: ${tt.pick}`);
    if (!(b.sources ?? []).some((s) => s[0].startsWith("Game8"))) err(at, "targetTiers(Game8)があるのに Game8 の出典がありません");
  }
  for (const p of b.partners ?? []) {
    if (p.id && !charIds.has(p.id)) err(at, `partners に存在しないキャラid: "${p.id}"`);
    if (!["GameWith", "Game8"].includes(p.site)) err(at, `partners.site が不正: "${p.site}"`);
  }
  for (const s of b.ability?.any?.spec ?? []) if (!ROLES.includes(s)) err(at, `ability.any.spec が不正: "${s}"`);
  for (const r of b.rules ?? []) {
    if (!["buff", "good", "bad"].includes(r.kind)) err(at, `rules.kind が不正: "${r.kind}"`);
    for (const s of r.match?.spec ?? []) if (!ROLES.includes(s)) err(at, `rules.match.spec が不正: "${s}"`);
    for (const a of r.match?.attr ?? []) if (!ATTRS.includes(a)) err(at, `rules.match.attr が不正: "${a}"`);
    if (!r.text) err(at, "rules.text が未記入です");
  }
}
for (const id of charIds) {
  if (buildFiles.length && !buildFiles.includes(`${id}.json`)) err(`builds/${id}.json`, "理想ステータス・相性のデータがありません");
}


// ───────── 回し方の部品(src/data/rotation) ─────────
// 手順文のトークン: src/lib/rotation/tokens.ts の TOKEN_RE と揃えること
const TOKEN_RE = /^(?:\[(A長|A|EX長|EX|E長|E|Q|D長|D|CC|連携|交代)\]|\{(→)?(main|stun|support|sub|self)\})$/;
const ANY_TOKEN_RE = /\[[^\]\s]*\]|\{[^}\s]*\}/g;
const ROLE_KEYS = ["main", "stun", "support", "sub"];
const ROT_DIR = join(DIR, "../rotation");
const rotIndex = readFileSync(join(ROT_DIR, "index.ts"), "utf8");
const rotFiles = readdirSync(ROT_DIR).filter((f) => f.endsWith(".json"));
for (const file of rotFiles) {
  const at = `rotation/${file}`;
  let p;
  try {
    p = JSON.parse(readFileSync(join(ROT_DIR, file), "utf8"));
  } catch (e) {
    err(at, `JSONとして読めません: ${e.message}`);
    continue;
  }
  if (file !== `${p.id}.json`) err(at, `ファイル名と id が不一致 ("${p.id}")`);
  if (!rotIndex.includes(`./${file}`)) err(at, "rotation/index.ts にimportされていません");
  if (p.generic) {
    if (!p.id.startsWith("_generic-")) err(at, "汎用部品の id は _generic- で始める");
  } else {
    if (!charIds.has(p.id)) err(at, `キャラが存在しません: "${p.id}"`);
    if (!Array.isArray(p.sources) || p.sources.length === 0) err(at, "sources(出典)がありません");
  }
  for (const s of p.sources ?? []) {
    if (!Array.isArray(s) || !s[0] || !/^https:\/\//.test(s[1] ?? "")) err(at, `sources は [名前, https://…]: ${JSON.stringify(s)}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.sourceDate ?? "")) err(at, `sourceDate は "YYYY-MM-DD" 形式: "${p.sourceDate}"`);
  if (typeof p.verified !== "boolean") err(at, "verified は true/false で指定");
  if (!ROLE_KEYS.includes(p.defaultRole)) err(at, `defaultRole が不正: "${p.defaultRole}" (${ROLE_KEYS.join("/")})`);
  const b = p.blocks ?? {};
  if (!p.blocks) err(at, "blocks がありません");
  if (b.field?.fightWith != null && !ROLE_KEYS.includes(b.field.fightWith)) err(at, `blocks.field.fightWith が不正: "${b.field.fightWith}"`);
  const texts = [];
  const add = (where, t) => typeof t === "string" && t && texts.push([where, t]);
  for (const key of ["opener", "field", "insert", "offfield", "break"]) {
    const x = b[key];
    if (!x) continue;
    if (!Array.isArray(x.steps)) err(at, `blocks.${key}.steps が配列ではありません`);
    (x.steps ?? []).forEach((t) => add(`blocks.${key}`, t));
    add(`blocks.${key}.short`, x.short);
    add(`blocks.${key}.exitText`, x.exitText);
    add(`blocks.${key}.note`, x.note);
  }
  add("blocks.insert.trigger", b.insert?.trigger);
  add("blocks.break.chainNote", b.break?.chainNote);
  (b.react ?? []).forEach((r, i) => {
    if (!r.when) err(at, `blocks.react[${i}].when が未記入です`);
    add(`blocks.react[${i}].when`, r.when);
    (r.steps ?? []).forEach((t) => add(`blocks.react[${i}]`, t));
  });
  add("summary", p.summary);
  (p.resources ?? []).forEach((r, i) => { add(`resources[${i}]`, r?.[0]); add(`resources[${i}]`, r?.[1]); });
  for (const [key, x] of [...["opener", "field", "insert", "offfield", "break"].map((k) => [k, b[k]]), ...(b.react ?? []).map((r, i) => [`react[${i}]`, r])]) {
    (x?.combos ?? []).forEach((c, i) => {
      const where = `blocks.${key}.combos[${i}]`;
      if (!c.name) err(at, `${where}: name が未記入です`);
      if (!Array.isArray(c.steps) || c.steps.length === 0) err(at, `${where}: steps が空です`);
      (c.steps ?? []).forEach((t) => add(where, t));
      add(where, c.note);
    });
  }
  (p.solo ?? []).forEach((t) => add("solo", t));
  (p.moves ?? []).forEach((m) => { add("moves", m[1]); add("moves", m[2]); });
  add("parry.text", p.parry?.text);
  add("parry.note", p.parry?.note);
  for (const [where, t] of texts) {
    for (const tok of t.match(ANY_TOKEN_RE) ?? []) {
      if (!TOKEN_RE.test(tok)) err(at, `${where}: 不明なトークン ${tok}「${t}」`);
    }
  }
}

if (errors.length > 0) {
  console.error(`✗ バリデーション失敗 (${errors.length}件)\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ ${files.length}キャラ分のJSONと${buildFiles.length}件のビルドデータ、${rotFiles.length}件の回し方部品をチェック、問題なし`);
