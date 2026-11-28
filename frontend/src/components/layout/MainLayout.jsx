import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Toast from "../ui/Toast";
import { useAuth } from "../../context/AuthContext";
export default function MainLayout() {
  const { toast } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <Navbar onToggleSidebar={() => setOpen((v) => !v)} />
      <div className="app-body">
        <Sidebar isOpen={open} onClose={() => setOpen(false)} />
        <main className="app-main">
          <Outlet />
        </main>
      </div>
      <Toast toast={toast} />
    </div>
  );
}
