import { useSyncExternalStore } from "react";
import { DEFAULT_PAD_LAYOUT, PAD_LAYOUTS, type PadLayout } from "../data/buttons";

// 回し方のボタン表記(アイコン/PS/Xbox/PC)。この端末の localStorage に保存し、同じ画面の全パネルで共有する
const KEY = "zzz-combo-pad-v1";
const listeners = new Set<() => void>();

function read(): PadLayout {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "label") return "icon"; // 旧「汎用」(文字だけ)はアイコン表示に移した
    return PAD_LAYOUTS.some((l) => l.id === v) ? (v as PadLayout) : DEFAULT_PAD_LAYOUT;
  } catch {
    return DEFAULT_PAD_LAYOUT;
  }
}

let current: PadLayout = read();

export function setPadLayout(layout: PadLayout) {
  current = layout;
  try {
    localStorage.setItem(KEY, layout);
  } catch {
    /* 保存できなくても表示は切り替える */
  }
  listeners.forEach((l) => l());
}

export function usePadLayout(): PadLayout {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
}
