import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthProvider";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.get("/auth/me");
        if (!mounted) return;
        setProfile(res.data);
      } catch (err) {
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {loading ? (
        <p>Loading profile...</p>
      ) : (
        <div className="mt-4">
          <p><strong>ID:</strong> {profile?.user_id}</p>
          <p><strong>Name / Email:</strong> {profile?.email}</p>
          <p><strong>Role:</strong> {profile?.role}</p>
        </div>
      )}

      <div className="mt-6">
        <button onClick={() => logout()} className="rounded px-4 py-2 bg-red-500 text-white">Logout</button>
      </div>
    </div>
  );
}
