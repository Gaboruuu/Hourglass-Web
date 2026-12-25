import { HashRouter, Navigate, Route, Routes } from "react-router";
import { DevelopmentNotice } from "@/components/DevelopmentNotice";
import { Layout } from "@/components/Layout";
import { EventPage } from "@/pages/EventPage";
import { EventsPage } from "@/pages/EventsPage";
import { EventsProvider } from "@/state/EventsProvider";

// Hash addresses (/#/event/359) because GitHub Pages can't route paths to the app
export function App() {
  return (
    <EventsProvider>
      <DevelopmentNotice />
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<EventsPage />} />
            <Route path="event/:id" element={<EventPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </EventsProvider>
  );
}
