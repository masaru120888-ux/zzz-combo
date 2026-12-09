import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { findCharacter } from "../data/characters";
import { ATTR_COLOR } from "../data/theme";
import { CharacterGuidePanel } from "../components/CharacterGuidePanel";
import { findBuild } from "../data/builds";
import { CoreStatBanner, IdealStats } from "../components/BuildPanel";
import { SynergyPanel } from "../components/SynergyPanel";

export function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const chara = id ? findCharacter(id) : undefined;

  // 相性の一覧から別キャラへ移った時は先頭から表示する
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    document.title = chara
      ? `${chara.name} | ZZZ COMBO ARCHIVE`
      : "ZZZ COMBO ARCHIVE";
    return () => {
      document.title = "ZZZ COMBO ARCHIVE";
    };
  }, [chara]);

  if (!chara) {
    return (
      <div className="page">
        <div className="notfound">
          <p>キャラが見つかりません</p>
          <Link to="/" className="back-link">◀ 一覧に戻る</Link>
        </div>
      </div>
    );
  }

  const attrColor = ATTR_COLOR[chara.attr];
  const build = findBuild(chara.id);
  return (
    <div className="page">
      <Link to="/" className="back-link">◀ 一覧に戻る</Link>
      <header
        className="detail-header"
        style={
          {
            "--chara-color": chara.color || attrColor,
            "--chara-tint": `${chara.color || attrColor}33`,
          } as React.CSSProperties
        }
      >
        {chara.image && (
          <div className="portrait">
            <img src={chara.image} alt="" />
          </div>
        )}
        <div className="faction">{chara.faction}</div>
        <h1 className="name">{chara.name}</h1>
        <div className="tags">
          <span className={`badge rarity-${chara.rarity}`}>{chara.rarity}</span>
          <span className="badge attr" style={{ background: attrColor }}>
            {chara.attr}
          </span>
          <span className="badge">{chara.role}</span>
        </div>
        {chara.metaVerified === false && chara.note && (
          <div className="meta-note">⚠ {chara.note}</div>
        )}
      </header>

      {build && <CoreStatBanner build={build} />}
      <CharacterGuidePanel chara={chara} />
      {build && (
        <>
          <IdealStats build={build} />
          <SynergyPanel chara={chara} build={build} />
        </>
      )}
    </div>
  );
}
