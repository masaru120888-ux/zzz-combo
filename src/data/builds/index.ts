import type { CharacterBuild } from "../types";
import b_alice from "./alice.json";
import b_anby from "./anby.json";
import b_anby0 from "./anby0.json";
import b_anton from "./anton.json";
import b_aria from "./aria.json";
import b_astra from "./astra.json";
import b_banyue from "./banyue.json";
import b_ben from "./ben.json";
import b_billy from "./billy.json";
import b_burnice from "./burnice.json";
import b_caesar from "./caesar.json";
import b_cecia from "./cecia.json";
import b_chinatsu from "./chinatsu.json";
import b_corin from "./corin.json";
import b_dialyn from "./dialyn.json";
import b_ellen from "./ellen.json";
import b_evelyn from "./evelyn.json";
import b_grace from "./grace.json";
import b_harumasa from "./harumasa.json";
import b_hugo from "./hugo.json";
import b_jane from "./jane.json";
import b_jufufu from "./jufufu.json";
import b_koleda from "./koleda.json";
import b_lighter from "./lighter.json";
import b_lucia from "./lucia.json";
import b_lucy from "./lucy.json";
import b_lycaon from "./lycaon.json";
import b_manato from "./manato.json";
import b_miyabi from "./miyabi.json";
import b_nangongyu from "./nangongyu.json";
import b_nekomata from "./nekomata.json";
import b_nicole from "./nicole.json";
import b_norma from "./norma.json";
import b_orphie from "./orphie.json";
import b_panyinhu from "./panyinhu.json";
import b_piper from "./piper.json";
import b_promeia from "./promeia.json";
import b_pulchra from "./pulchra.json";
import b_pyrois from "./pyrois.json";
import b_qingyi from "./qingyi.json";
import b_rina from "./rina.json";
import b_robin from "./robin.json";
import b_roxy from "./roxy.json";
import b_seed from "./seed.json";
import b_seth from "./seth.json";
import b_soldier11 from "./soldier11.json";
import b_soukaku from "./soukaku.json";
import b_spbilly from "./spbilly.json";
import b_sunbringer from "./sunbringer.json";
import b_trigger from "./trigger.json";
import b_verlina from "./verlina.json";
import b_vivian from "./vivian.json";
import b_yanagi from "./yanagi.json";
import b_yeshunguang from "./yeshunguang.json";
import b_yidhari from "./yidhari.json";
import b_yixuan from "./yixuan.json";
import b_yuzuha from "./yuzuha.json";
import b_zao from "./zao.json";
import b_zhuyuan from "./zhuyuan.json";

// 理想ステータス・相性のデータ(1キャラ1ファイル)。scripts/scrape/make_builds.py が生成する
export const BUILDS = [
  b_alice,
  b_anby,
  b_anby0,
  b_anton,
  b_aria,
  b_astra,
  b_banyue,
  b_ben,
  b_billy,
  b_burnice,
  b_caesar,
  b_cecia,
  b_chinatsu,
  b_corin,
  b_dialyn,
  b_ellen,
  b_evelyn,
  b_grace,
  b_harumasa,
  b_hugo,
  b_jane,
  b_jufufu,
  b_koleda,
  b_lighter,
  b_lucia,
  b_lucy,
  b_lycaon,
  b_manato,
  b_miyabi,
  b_nangongyu,
  b_nekomata,
  b_nicole,
  b_norma,
  b_orphie,
  b_panyinhu,
  b_piper,
  b_promeia,
  b_pulchra,
  b_pyrois,
  b_qingyi,
  b_rina,
  b_robin,
  b_roxy,
  b_seed,
  b_seth,
  b_soldier11,
  b_soukaku,
  b_spbilly,
  b_sunbringer,
  b_trigger,
  b_verlina,
  b_vivian,
  b_yanagi,
  b_yeshunguang,
  b_yidhari,
  b_yixuan,
  b_yuzuha,
  b_zao,
  b_zhuyuan,
] as unknown as CharacterBuild[];

const BY_ID = new Map(BUILDS.map((b) => [b.id, b]));

export function findBuild(id: string): CharacterBuild | undefined {
  return BY_ID.get(id);
}
