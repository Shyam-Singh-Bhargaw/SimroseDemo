import React, { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'

const CheckInOut: React.FC = () => {
  const { property } = useAuth()
  const [arrivals, setArrivals] = useState<any[]>([])
  const [departures, setDepartures] = useState<any[]>([])

  useEffect(() => {
    if (!property?.id) return
    const fetch = async () => {
      const today = new Date().toISOString().slice(0, 10)
      const { data: a } = await supabase.from('bookings').select('*').eq('property_id', property.id).eq('check_in', today)
      const { data: d } = await supabase.from('bookings').select('*').eq('property_id', property.id).eq('check_out', today)
      setArrivals(a ?? [])
      setDepartures(d ?? [])
    }
    fetch()
  }, [property])

  const handleCheckIn = async (bookingId: string) => {
    await supabase.from('bookings').update({ status: 'checked_in', actual_check_in: new Date().toISOString() }).eq('id', bookingId)
    alert('Checked in')
  }

  const handleCheckOut = async (bookingId: string) => {
    await supabase.from('bookings').update({ status: 'checked_out', actual_check_out: new Date().toISOString() }).eq('id', bookingId)
    alert('Checked out')
  }

  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="bg-white p-4 rounded shadow">
        <h4 className="font-semibold mb-2">Today's Arrivals</h4>
        <ul className="space-y-2">
          {arrivals.map(a => (
            <li key={a.id} className="flex justify-between items-center border-b pb-2">
              <div>
                <div className="font-medium">{a.guest_name}</div>
                <div className="text-sm text-gray-500">Room: {a.room_id}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleCheckIn(a.id)} className="px-3 py-1 bg-green-600 text-white rounded">Check-In</button>
                <button className="px-3 py-1 bg-gray-200 rounded">Details</button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h4 className="font-semibold mb-2">Today's Departures</h4>
        <ul className="space-y-2">
          {departures.map(d => (
            <li key={d.id} className="flex justify-between items-center border-b pb-2">
              <div>
                <div className="font-medium">{d.guest_name}</div>
                <div className="text-sm text-gray-500">Room: {d.room_id}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleCheckOut(d.id)} className="px-3 py-1 bg-blue-600 text-white rounded">Check-Out</button>
                <button className="px-3 py-1 bg-gray-200 rounded">Add Charges</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default CheckInOut
