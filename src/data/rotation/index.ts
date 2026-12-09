import type { RotationParts } from "../types";
import sunbringer from "./sunbringer.json";
import robin from "./robin.json";
import roxy from "./roxy.json";
import norma from "./norma.json";
import miyabi from "./miyabi.json";
import grace from "./grace.json";
import soukaku from "./soukaku.json";
import ellen from "./ellen.json";
import lycaon from "./lycaon.json";
import yixuan from "./yixuan.json";
import jufufu from "./jufufu.json";
import panyinhu from "./panyinhu.json";
import evelyn from "./evelyn.json";
import astra from "./astra.json";
import vivian from "./vivian.json";
import yuzuha from "./yuzuha.json";
import lighter from "./lighter.json";
import hugo from "./hugo.json";
import trigger from "./trigger.json";
import zhuyuan from "./zhuyuan.json";
import qingyi from "./qingyi.json";
import seth from "./seth.json";
import jane from "./jane.json";
import harumasa from "./harumasa.json";
import alice from "./alice.json";
import anby from "./anby.json";
import anby0 from "./anby0.json";
import anton from "./anton.json";
import aria from "./aria.json";
import banyue from "./banyue.json";
import ben from "./ben.json";
import billy from "./billy.json";
import burnice from "./burnice.json";
import caesar from "./caesar.json";
import cecia from "./cecia.json";
import chinatsu from "./chinatsu.json";
import corin from "./corin.json";
import dialyn from "./dialyn.json";
import koleda from "./koleda.json";
import lucia from "./lucia.json";
import lucy from "./lucy.json";
import manato from "./manato.json";
import nangongyu from "./nangongyu.json";
import nekomata from "./nekomata.json";
import nicole from "./nicole.json";
import orphie from "./orphie.json";
import piper from "./piper.json";
import promeia from "./promeia.json";
import pulchra from "./pulchra.json";
import pyrois from "./pyrois.json";
import rina from "./rina.json";
import seed from "./seed.json";
import soldier11 from "./soldier11.json";
import spbilly from "./spbilly.json";
import verlina from "./verlina.json";
import yanagi from "./yanagi.json";
import yeshunguang from "./yeshunguang.json";
import yidhari from "./yidhari.json";
import zao from "./zao.json";
import genericAttack from "./_generic-attack.json";
import genericStun from "./_generic-stun.json";
import genericSupport from "./_generic-support.json";

// 回し方の部品。1キャラ = 1ファイル(id は src/data/characters と同じ)。
// 追加時はimportしてこの配列に足す。出典(sources)と sourceDate は必須、未検証は verified: false。
// JSONの配列はタプル型([名前, URL] など)に推論されないため unknown を経由する(形はテストでチェック)
export const ROTATION_PARTS = [
  sunbringer,
  robin,
  roxy,
  norma,
  miyabi,
  grace,
  soukaku,
  ellen,
  lycaon,
  yixuan,
  jufufu,
  panyinhu,
  evelyn,
  astra,
  vivian,
  yuzuha,
  lighter,
  hugo,
  trigger,
  zhuyuan,
  qingyi,
  seth,
  jane,
  harumasa,
  alice,
  anby,
  anby0,
  anton,
  aria,
  banyue,
  ben,
  billy,
  burnice,
  caesar,
  cecia,
  chinatsu,
  corin,
  dialyn,
  koleda,
  lucia,
  lucy,
  manato,
  nangongyu,
  nekomata,
  nicole,
  orphie,
  piper,
  promeia,
  pulchra,
  pyrois,
  rina,
  seed,
  soldier11,
  spbilly,
  verlina,
  yanagi,
  yeshunguang,
  yidhari,
  zao,
] as unknown as RotationParts[];

// 部品が未登録のキャラの代わりに使う汎用部品
export const GENERIC_PARTS = {
  attack: genericAttack as unknown as RotationParts,
  stun: genericStun as unknown as RotationParts,
  support: genericSupport as unknown as RotationParts,
};

export function findRotationParts(id: string): RotationParts | undefined {
  return ROTATION_PARTS.find((p) => p.id === id);
}
