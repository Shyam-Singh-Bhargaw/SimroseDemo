import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Navbar({ onCartClick }) {
  const [scrolled, setScrolled] = useState(false);
  const { cartCount } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all ${scrolled ? 'bg-white/90 backdrop-blur-md shadow' : 'bg-transparent'}`} style={{ backdropFilter: scrolled ? 'blur(12px)' : 'none' }}>
      <div className="container mx-auto flex items-center justify-between py-3 px-4">
        <Link to="/" className="text-xl font-serif text-teal-700">Simrose</Link>
        <nav className="flex items-center gap-4">
          <NavLink to="/" className="text-teal-600">Home</NavLink>
          <NavLink to="/hotels" className="text-teal-600">Hotels & Restaurant</NavLink>
          <NavLink to="/rooms" className="text-teal-600">Rooms</NavLink>
          <NavLink to="/facilities" className="text-teal-600">Facilities</NavLink>
          <NavLink to="/gallery" className="text-teal-600">Gallery</NavLink>
          <NavLink to="/menu" className="text-teal-600">Menu</NavLink>
          <Link to="/book" className="px-4 py-2 bg-[#E8673A] text-white rounded">Book Now</Link>
          <Link to="/login" className="text-teal-600">Login</Link>
          <button onClick={onCartClick} className="relative p-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.4 7H20"/></svg>
            {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1">{cartCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}
