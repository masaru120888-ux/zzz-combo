import { useSyncExternalStore } from "react";
import { PAD_LAYOUTS, type PadLayout } from "../data/buttons";

// 回し方のボタン表記(PS/Xbox/PC/汎用)。この端末の localStorage に保存し、同じ画面の全パネルで共有する
const KEY = "zzz-combo-pad-v1";
const listeners = new Set<() => void>();

function read(): PadLayout {
  try {
    const v = localStorage.getItem(KEY);
    return PAD_LAYOUTS.some((l) => l.id === v) ? (v as PadLayout) : "ps";
  } catch {
    return "ps";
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
