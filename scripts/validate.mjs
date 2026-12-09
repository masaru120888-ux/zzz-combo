// キャラJSONのスキーマバリデーション(npm run validate)
// 検出対象:source未記入 / 不正なbtn値 / 必須フィールド欠落 / 列挙値・日付形式の誤り
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../src/data/characters");

// src/data/buttons.ts・theme.ts と揃えること
const BUTTON_IDS = ["normal", "special", "ex", "dodge", "counter", "assist", "parry", "chain", "ult"];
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

  if (!Array.isArray(c.combos)) {
    err(file, "combos が配列ではありません");
    continue;
  }

  c.combos.forEach((combo, i) => {
    const at = `combos[${i}] (${combo?.name ?? "?"})`;
    for (const key of ["group", "name", "desc"]) {
      if (typeof combo[key] !== "string" || combo[key].trim() === "") err(file, `${at}: ${key} が未記入です`);
    }
    if (typeof combo.source !== "string" || combo.source.trim() === "") {
      err(file, `${at}: source(出典URL)が未記入です`);
    } else if (!/^https?:\/\//.test(combo.source)) {
      err(file, `${at}: source がURLではありません: "${combo.source}"`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(combo.sourceDate ?? "")) {
      err(file, `${at}: sourceDate は "YYYY-MM-DD" 形式: "${combo.sourceDate}"`);
    }
    if (typeof combo.verified !== "boolean") err(file, `${at}: verified は true/false で指定`);
    if (!Array.isArray(combo.steps) || combo.steps.length === 0) {
      err(file, `${at}: steps が空です`);
      return;
    }
    combo.steps.forEach((step, j) => {
      if (!BUTTON_IDS.includes(step.btn)) {
        err(file, `${at}: steps[${j}].btn が不正: "${step.btn}" (有効: ${BUTTON_IDS.join("/")})`);
      }
      if (step.count != null && (!Number.isInteger(step.count) || step.count < 2)) {
        err(file, `${at}: steps[${j}].count は2以上の整数: ${step.count}`);
      }
      if (step.hold != null && typeof step.hold !== "boolean") {
        err(file, `${at}: steps[${j}].hold は true/false で指定`);
      }
    });
  });
}

// index.ts への登録漏れチェック
const indexSrc = readFileSync(join(DIR, "index.ts"), "utf8");
for (const file of files) {
  if (!indexSrc.includes(`./${file}`)) err(file, "characters/index.ts にimportされていません");
}

if (errors.length > 0) {
  console.error(`✗ バリデーション失敗 (${errors.length}件)\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ ${files.length}キャラ分のJSONをチェック、問題なし`);
