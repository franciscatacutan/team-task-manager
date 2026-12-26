import DemoBanner from "@/demo/DemoBanner";
import RouteContent from "../routes/RouteContent";
import { Outlet } from "react-router";
import TopBar from "./TopBar";

export default function AppLayout() {
  return (
    <div className="flex h-screen w-screen flex-col bg-muted/15">
      {import.meta.env.MODE === "demo" && <DemoBanner />}
      <TopBar />

      <main className="flex-1 min-h-0 overflow-auto">
        <RouteContent>
          <Outlet />
        </RouteContent>
      </main>
    </div>
  );
}
