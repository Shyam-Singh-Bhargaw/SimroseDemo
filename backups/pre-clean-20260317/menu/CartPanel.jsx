import React from 'react';
import { useCart } from '../../context/CartContext';

export default function CartPanel() {
  const { items, clearCart } = useCart();
  return (
    <aside className="p-4 border rounded">
      <h3 className="font-semibold">Cart</h3>
      <ul className="space-y-2 mt-2">
        {items.length === 0 ? <li className="text-sm text-gray-500">Cart is empty</li> : items.map((it, idx) => (
          <li key={idx} className="flex justify-between text-sm">
            <span>{it.name}</span>
            <span>₹{it.price}</span>
          </li>
        ))}
      </ul>
      {items.length > 0 && (
        <div className="mt-3">
          <button onClick={clearCart} className="px-3 py-1 bg-red-500 text-white rounded">Clear</button>
        </div>
      )}
    </aside>
  );
}
