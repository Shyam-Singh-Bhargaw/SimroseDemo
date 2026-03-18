import React, { useEffect, useState } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";

export default function RestaurantDashboard() {
  const [orders, setOrders] = useState<any[]>([ { id: 1, name: 'Order #1', status: 'new' }, { id: 2, name: 'Order #2', status: 'in_kitchen' } ]);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase.from('food_orders').select('*').limit(50)
        if (data) setOrders(data as any[])
      } catch {
        // ignore — show mock
      }
    })()
  }, [])

  return (
    <DashboardLayout>
      <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        <div style={{ flex: 1, background: '#1E2130', padding: 16, borderRadius: 12 }}>
          <h3 style={{ marginTop: 0 }}>New Orders</h3>
          {orders.filter(o => o.status === 'new').map(o => (
            <div key={o.id} style={{ padding: 12, background: '#252840', borderRadius: 8, marginBottom: 8 }}>{o.name}</div>
          ))}
        </div>
        <div style={{ flex: 1, background: '#1E2130', padding: 16, borderRadius: 12 }}>
          <h3 style={{ marginTop: 0 }}>In Kitchen</h3>
          {orders.filter(o => o.status === 'in_kitchen').map(o => (
            <div key={o.id} style={{ padding: 12, background: '#252840', borderRadius: 8, marginBottom: 8 }}>{o.name}</div>
          ))}
        </div>
        <div style={{ flex: 1, background: '#1E2130', padding: 16, borderRadius: 12 }}>
          <h3 style={{ marginTop: 0 }}>Delivered</h3>
          {orders.filter(o => o.status === 'delivered').map(o => (
            <div key={o.id} style={{ padding: 12, background: '#252840', borderRadius: 8, marginBottom: 8 }}>{o.name}</div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
