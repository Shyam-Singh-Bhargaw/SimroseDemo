import React, { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'

const NewBooking: React.FC = () => {
  const { property } = useAuth()
  const [guestName, setGuestName] = useState('')
  const [phone, setPhone] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [rooms, setRooms] = useState<any[]>([])
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null)
  const [rate, setRate] = useState<number>(0)

  useEffect(() => {
    if (!property?.id) return
    ;(async () => {
      const { data } = await supabase.from('rooms').select('*').eq('property_id', property.id).eq('is_available', true).limit(50)
      setRooms(data ?? [])
    })()
  }, [property])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!property?.id || !selectedRoom) return
    const payload = {
      property_id: property.id,
      room_id: selectedRoom,
      guest_name: guestName,
      guest_phone: phone,
      check_in: checkIn,
      check_out: checkOut,
      room_rate: rate,
      status: 'confirmed'
    }
    const { error } = await supabase.from('bookings').insert([payload])
    if (error) {
      alert('Failed to create booking: ' + error.message)
    } else {
      alert('Booking created')
    }
  }

  return (
    <div className="max-w-3xl">
      <h3 className="text-xl font-semibold mb-4">New Booking</h3>
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-4 rounded shadow">
        <div>
          <label className="block text-sm">Guest Name</label>
          <input value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block text-sm">Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm">Check-In</label>
            <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full p-2 border rounded" />
          </div>
          <div>
            <label className="block text-sm">Check-Out</label>
            <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full p-2 border rounded" />
          </div>
        </div>

        <div>
          <label className="block text-sm">Available Rooms</label>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {rooms.map((r) => (
              <button type="button" key={r.id} onClick={() => { setSelectedRoom(r.id); setRate(Number(r.base_price)) }} className={`p-3 border rounded ${selectedRoom === r.id ? 'ring-2 ring-indigo-400' : ''}`}>
                <div className="font-semibold">{r.room_number}</div>
                <div className="text-xs">{r.room_type}</div>
                <div className="text-sm">₹{r.base_price}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm">Room Rate</label>
          <input type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full p-2 border rounded" />
        </div>

        <div className="flex justify-end">
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Confirm Booking</button>
        </div>
      </form>
    </div>
  )
}

export default NewBooking
