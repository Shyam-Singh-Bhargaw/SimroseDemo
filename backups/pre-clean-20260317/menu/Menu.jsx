import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import DishCard from '../../components/menu/DishCard';
import CategoryTabs from '../../components/menu/CategoryTabs';
import CartPanel from '../../components/menu/CartPanel';
import { useCart } from '../../context/CartContext';

export default function Menu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [current, setCurrent] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    let mounted = true;
    api.get('/api/menu').then(res => {
      if (!mounted) return;
      const data = res.data || [];
      setItems(data);
      const cats = Array.from(new Set(data.map(d => d.category || 'General')));
      setCategories(cats);
      setCurrent(cats[0] || null);
    }).catch(() => {
      // fallback demo
      const demo = [
        { id: 1, name: 'Veg Platter', description: 'Assorted veg', price: 350, category: 'Meals' },
        { id: 2, name: 'Pasta', description: 'Creamy', price: 280, category: 'Pasta' }
      ];
      setItems(demo);
      setCategories(['Meals','Pasta']);
      setCurrent('Meals');
    });
    return () => { mounted = false; };
  }, []);

  const visible = current ? items.filter(i => (i.category || 'General') === current) : items;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CategoryTabs categories={categories} current={current} onSelect={setCurrent} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {visible.map(d => <DishCard key={d.id} dish={d} onAdd={addToCart} />)}
          </div>
        </div>
        <div>
          <CartPanel />
        </div>
      </div>
    </div>
  );
}
