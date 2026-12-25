import { HashRouter, Navigate, Route, Routes } from "react-router";
import { Layout } from "@/components/Layout";
import { EventsPage } from "@/pages/EventsPage";

// Hash addresses (/#/event/359) because GitHub Pages can't route paths to the app
export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<EventsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
