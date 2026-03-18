import React, { useEffect, useState } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";

export default function RevenueDashboard() {
  const [metrics, setMetrics] = useState({ total: 125000, room: 90000, fb: 35000, pending: 5000 });

  useEffect(() => {
    (async () => {
      try {
        // try fetch — fall back to mock
        const { data: roomsBookings } = await supabase.from('bookings').select('room_total')
        if (roomsBookings) {
          const total = roomsBookings.reduce((s: number, b: any) => s + Number(b.room_total || 0), 0)
          setMetrics(m => ({ ...m, total }))
        }
      } catch {
        // ignore
      }
    })()
  }, [])

  return (
    <DashboardLayout>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 }}>
        <div style={{ padding: 20, background: '#1E2130', borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: '#94A3B8' }}>Total Revenue MTD</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>₹{metrics.total}</div>
        </div>
        <div style={{ padding: 20, background: '#1E2130', borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: '#94A3B8' }}>Room Revenue</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>₹{metrics.room}</div>
        </div>
        <div style={{ padding: 20, background: '#1E2130', borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: '#94A3B8' }}>F&B Revenue</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>₹{metrics.fb}</div>
        </div>
        <div style={{ padding: 20, background: '#1E2130', borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: '#94A3B8' }}>Pending</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>₹{metrics.pending}</div>
        </div>
      </div>

      <div style={{ background: '#1E2130', padding: 16, borderRadius: 12 }}>Charts and reports (mock)</div>
    </DashboardLayout>
  )
}
