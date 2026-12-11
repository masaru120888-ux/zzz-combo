import { BrowserRouter, Link, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { ListPage } from "./pages/ListPage";
import { DetailPage } from "./pages/DetailPage";
import { TeamsPage } from "./pages/TeamsPage";
import { TeamEditPage } from "./pages/TeamEditPage";
import { TeamDetailPage } from "./pages/TeamDetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <header className="app-header">
        <div className="hazard" />
        <div className="header-row">
          <h1>
            <Link to="/">
              ZZZ COMBO <span>ARCHIVE</span>
            </Link>
          </h1>
          <nav className="header-nav">
            <NavLink to="/" end>キャラ</NavLink>
            <NavLink to="/teams">編成</NavLink>
          </nav>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<ListPage />} />
        <Route path="/chara/:id" element={<DetailPage />} />
        <Route path="/teams" element={<TeamsPage />} />
        <Route path="/teams/new" element={<TeamEditPage />} />
        <Route path="/teams/:id" element={<TeamDetailPage />} />
        <Route path="/teams/:id/edit" element={<TeamEditPage />} />
        {/* 練習モードは廃止(2026-12-11)。古いURLは編成詳細へ */}
        <Route path="/teams/:id/practice" element={<Navigate to=".." relative="path" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
