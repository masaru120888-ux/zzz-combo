// 表示用の部品を1行の文字列にする(練習モードの読み上げ・テスト用)
import { padLabel, type PadLayout } from "../../data/buttons";
import { ROLE_LABEL } from "./tokens";
import type { Rich } from "./types";

export function richToText(rich: Rich, layout: PadLayout): string {
  return rich
    .map((s) => {
      switch (s.t) {
        case "text":
        case "sep":
          return s.text;
        case "btn":
          return padLabel(s, layout) + (s.hold ? "長押し" : "");
        case "name":
          return s.name;
        case "nobody":
          return "未編成";
        case "role":
          return `〈${s.role === "self" ? "このキャラ" : ROLE_LABEL[s.role]}〉`;
      }
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}
