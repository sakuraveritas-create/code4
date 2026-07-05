import { Outlet } from "react-router-dom";
import Header from "@/components/Header";
import CollaborationProvider from "@/components/CollaborationProvider";

export function Layout() {
  return (
    <CollaborationProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <Outlet />
        </main>
      </div>
    </CollaborationProvider>
  );
}
