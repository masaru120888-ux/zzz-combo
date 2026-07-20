import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { ListPage } from "./pages/ListPage";
import { DetailPage } from "./pages/DetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <header className="app-header">
        <div className="hazard" />
        <h1>
          <Link to="/">
            ZZZ COMBO <span>ARCHIVE</span>
          </Link>
        </h1>
      </header>
      <Routes>
        <Route path="/" element={<ListPage />} />
        <Route path="/chara/:id" element={<DetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
