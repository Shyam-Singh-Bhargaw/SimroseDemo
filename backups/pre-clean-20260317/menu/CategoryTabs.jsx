import React from 'react';

export default function CategoryTabs({ categories = [], current, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto py-2">
      {categories.map(cat => (
        <button key={cat} onClick={() => onSelect(cat)} className={`px-3 py-1 rounded ${current===cat? 'bg-teal-600 text-white' : 'bg-gray-100'}`}>
          {cat}
        </button>
      ))}
    </div>
  );
}
