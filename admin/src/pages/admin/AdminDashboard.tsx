import React, { useEffect, useState } from 'react'
import DashboardLayout from '@/layouts/DashboardLayout'
import { supabase } from '@/lib/supabase'

export default function AdminDashboard() {
  const [properties, setProperties] = useState<any[]>([])

  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase.from('properties').select('*')
        if (data) setProperties(data)
      } catch {
        setProperties([
          { id: 1, name: 'Beach Resort', address: 'Goa' },
          { id: 2, name: 'Jungle Villa', address: 'Kerala' },
        ])
      }
    })()
  }, [])

  return (
    <DashboardLayout>
      <div>
        <h3 style={{ marginTop: 0, marginBottom: 16, fontSize: 18 }}>Cross-property overview</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          {properties.map(p => (
            <div key={p.id} style={{ background: '#1E2130', padding: 16, borderRadius: 12 }}>
              <div style={{ fontWeight: 700 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: '#94A3B8' }}>{p.address}</div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
