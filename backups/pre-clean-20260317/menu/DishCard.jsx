import React from 'react';

export default function DishCard({ dish, onAdd }) {
  return (
    <div className="border rounded p-3">
      <h3 className="font-semibold">{dish.name}</h3>
      <p className="text-sm text-gray-600">{dish.description}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="font-medium">₹{dish.price}</span>
        <button onClick={() => onAdd(dish)} className="px-3 py-1 bg-teal-600 text-white rounded">Add</button>
      </div>
    </div>
  );
}
