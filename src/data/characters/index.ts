import type { Character } from "../types";
import billy from "./billy.json";
import piper from "./piper.json";
import ellen from "./ellen.json";
import trigger from "./trigger.json";
import vivian from "./vivian.json";
import nekomata from "./nekomata.json";
import ben from "./ben.json";
import banyue from "./banyue.json";
import soldier11 from "./soldier11.json";
import astra from "./astra.json";
import soukaku from "./soukaku.json";
import zhuyuan from "./zhuyuan.json";
import promeia from "./promeia.json";
import caesar from "./caesar.json";
import yanagi from "./yanagi.json";
import lucy from "./lucy.json";
import nicole from "./nicole.json";
import lighter from "./lighter.json";
import yixuan from "./yixuan.json";
import jane from "./jane.json";
import anton from "./anton.json";
import grace from "./grace.json";
import jufufu from "./jufufu.json";
import rina from "./rina.json";
import qingyi from "./qingyi.json";
import harumasa from "./harumasa.json";
import seth from "./seth.json";
import lycaon from "./lycaon.json";
import anby0 from "./anby0.json";
import miyabi from "./miyabi.json";
import hugo from "./hugo.json";
import nangongyu from "./nangongyu.json";
import burnice from "./burnice.json";
import norma from "./norma.json";
import panyinhu from "./panyinhu.json";
import koleda from "./koleda.json";
import cecia from "./cecia.json";
import orphie from "./orphie.json";
import pulchra from "./pulchra.json";
import manato from "./manato.json";
import zao from "./zao.json";
import corin from "./corin.json";
import seed from "./seed.json";
import dialyn from "./dialyn.json";
import aria from "./aria.json";
import yeshunguang from "./yeshunguang.json";
import yuzuha from "./yuzuha.json";
import anby from "./anby.json";
import yidhari from "./yidhari.json";
import chinatsu from "./chinatsu.json";
import verlina from "./verlina.json";
import pyrois from "./pyrois.json";
import spbilly from "./spbilly.json";
import evelyn from "./evelyn.json";
import lucia from "./lucia.json";
import alice from "./alice.json";
import sunbringer from "./sunbringer.json";
import robin from "./robin.json";
import roxy from "./roxy.json";

// 1キャラ = 1ファイル。追加時はimportしてこの配列に足す。
export const CHARACTERS: Character[] = [
  billy,
  piper,
  ellen,
  trigger,
  vivian,
  nekomata,
  ben,
  banyue,
  soldier11,
  astra,
  soukaku,
  zhuyuan,
  promeia,
  caesar,
  yanagi,
  lucy,
  nicole,
  lighter,
  yixuan,
  jane,
  anton,
  grace,
  jufufu,
  rina,
  qingyi,
  harumasa,
  seth,
  lycaon,
  anby0,
  miyabi,
  hugo,
  nangongyu,
  burnice,
  norma,
  panyinhu,
  koleda,
  cecia,
  orphie,
  pulchra,
  manato,
  zao,
  corin,
  seed,
  dialyn,
  aria,
  yeshunguang,
  yuzuha,
  anby,
  yidhari,
  chinatsu,
  verlina,
  pyrois,
  spbilly,
  evelyn,
  lucia,
  alice,
  sunbringer,
  robin,
  roxy,
] as Character[];

export function findCharacter(id: string): Character | undefined {
  return CHARACTERS.find((c) => c.id === id);
}
