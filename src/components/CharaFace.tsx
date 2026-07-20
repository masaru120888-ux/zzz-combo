import type { Character } from "../data/types";
import { ATTR_COLOR } from "../data/theme";

// 顔アイコン。画像が無いキャラは属性色のイニシャル表示にフォールバック
export function CharaFace({ chara, size = "md" }: { chara: Character; size?: "sm" | "md" | "lg" }) {
  const color = chara.color || ATTR_COLOR[chara.attr];
  if (!chara.image) {
    return (
      <div className={`face face-${size} face-empty`} style={{ borderColor: color }}>
        <span style={{ color }}>{chara.name.slice(0, 1)}</span>
      </div>
    );
  }
  return (
    <div className={`face face-${size}`} style={{ borderColor: color }}>
      <img src={chara.image} alt={chara.name} loading="lazy" />
    </div>
  );
}
