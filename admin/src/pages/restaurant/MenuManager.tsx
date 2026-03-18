import React, { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'

const MenuManager: React.FC = () => {
  const { property } = useAuth()
  const [categories, setCategories] = useState<any[]>([])
  const [items, setItems] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  useEffect(() => {
    if (!property?.id) return
    const fetch = async () => {
      const { data: cats } = await supabase.from('menu_categories').select('*').eq('property_id', property.id).order('sort_order')
      setCategories(cats ?? [])
      if (cats && cats.length) {
        setSelectedCategory(cats[0].id)
      }
    }
    fetch()
  }, [property])

  useEffect(() => {
    if (!selectedCategory) return
    ;(async () => {
      const { data } = await supabase.from('menu_items').select('*').eq('category_id', selectedCategory).order('sort_order')
      setItems(data ?? [])
    })()
  }, [selectedCategory])

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="col-span-1 bg-white p-4 rounded shadow">
        <h4 className="font-semibold mb-2">Categories</h4>
        <ul className="space-y-2">
          {categories.map(c => (
            <li key={c.id} className={`p-2 rounded hover:bg-gray-100 cursor-pointer ${selectedCategory === c.id ? 'bg-gray-100' : ''}`} onClick={() => setSelectedCategory(c.id)}>
              {c.emoji} {c.name} ({c._count?.menu_items ?? 0})
            </li>
          ))}
        </ul>
      </div>

      <div className="col-span-2 bg-white p-4 rounded shadow">
        <h4 className="font-semibold mb-2">Items</h4>
        <div className="grid grid-cols-3 gap-3">
          {items.map(it => (
            <div key={it.id} className="border p-2 rounded">
              <div className="font-medium">{it.name}</div>
              <div className="text-sm">₹{it.total_price}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MenuManager
