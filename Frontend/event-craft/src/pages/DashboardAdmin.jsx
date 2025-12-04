import React from "react";
import Navbar from "../components/Navbar";
export default function DashboardAdmin() {
  return (
      <div className="p-8">
        <Navbar/>
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      <p className="mt-4">Admin-specific functionality goes here.</p>
    </div>
  );
}
