import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import DashboardLayout from "@/layouts/DashboardLayout";

export default function ReceptionDashboard() {
  const [stats, setStats] = useState({ occupied: 8, available: 12, arriving: 4, departing: 2 });

  useEffect(() => {
    // try to fetch real data, fall back to mock
    (async () => {
      try {
        const { count: occupied } = await supabase.from("bookings").select("*", { count: "exact" }).eq("status", "checked_in");
        if (typeof occupied === "number") setStats(s => ({ ...s, occupied }));
      } catch {
        // network / env not configured — keep mock
      }
    })();
  }, []);

  return (
    <DashboardLayout>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <div style={{ padding: 20, background: "#1E2130", borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: "#94A3B8" }}>Occupied</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{stats.occupied}</div>
        </div>
        <div style={{ padding: 20, background: "#1E2130", borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: "#94A3B8" }}>Available</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{stats.available}</div>
        </div>
        <div style={{ padding: 20, background: "#1E2130", borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: "#94A3B8" }}>Arriving Today</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{stats.arriving}</div>
        </div>
        <div style={{ padding: 20, background: "#1E2130", borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: "#94A3B8" }}>Departing</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{stats.departing}</div>
        </div>
      </div>

      <div style={{ background: "#1E2130", borderRadius: 12, padding: 20 }}>
        <h3 style={{ margin: 0, marginBottom: 12, fontSize: 16 }}>Room Status</h3>
        <div style={{ display: "flex", gap: 8 }}>
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} style={{ width: 40, height: 40, borderRadius: 8, background: i < stats.occupied ? "#EF4444" : "#22C55E" }} />
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
