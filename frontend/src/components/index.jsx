import { useState } from 'react';
import { Link, NavLink, Navigate, useLocation } from 'react-router-dom';
import { CalendarDays, MapPin, Search, Ticket, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { date } from '../services/useFetch';

export function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  return <header className="nav">
    <Link to="/" className="brand"><Ticket /> CodeAlpha EventHub</Link>
    <button className="menu" aria-label="Menu" onClick={() => setOpen(!open)}><Menu /></button>
    <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
      <NavLink to="/events">Events</NavLink>
      {user ? <>
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/my-registrations">My registrations</NavLink>
        <NavLink to="/profile">Profile</NavLink>
        {user.role === 'admin' && <NavLink to="/admin" end>Admin</NavLink>}
        <button className="link" onClick={() => { logout(); window.location.assign('/'); }}>Log out</button>
      </> : <><NavLink to="/login">Log in</NavLink><NavLink to="/register">Sign up</NavLink></>}
    </nav>
  </header>;
}
export const Footer = () => <footer>© {new Date().getFullYear()} CodeAlpha EventHub. Built for the CodeAlpha Backend Internship.</footer>;
export const LoadingSpinner = () => <div className="spinner" role="status" aria-label="Loading" />;
export const ErrorBox = ({ text }) => text ? <p className="error" role="alert">{text}</p> : null;
export function EventCard({ event }) {
  return <Link to={`/events/${event._id}`} className="card">
    <EventImage event={event} />
    <div>
      <h3>{event.title}</h3>
      <p><CalendarDays size={16} /> {date(event.date)}, {event.time}</p>
      <p><MapPin size={16} /> {event.location}</p>
      <p><strong>{event.availableSeats ? `${event.availableSeats} seats left` : 'Fully booked'}</strong> in {event.category}</p>
    </div>
  </Link>;
}
export function EventImage({ event }) {
  const [broken, setBroken] = useState(false);
  return event.image && !broken
    ? <img src={event.image} alt={event.title} onError={() => setBroken(true)} />
    : <div className="noimg">{event.category}</div>;
}
export const SearchBar = ({ value, onChange }) => <label className="search"><Search size={18} />
  <input placeholder="Search events by name" aria-label="Search events by name" value={value} onChange={e => onChange(e.target.value)} /></label>;
export function ConfirmationModal({ text, confirmLabel, onConfirm, onClose }) {
  return <div className="overlay" onClick={onClose}><div className="modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
    <p>{text}</p>
    <button className="btn danger" autoFocus onClick={onConfirm}>{confirmLabel}</button> <button className="btn ghost" onClick={onClose}>Keep it</button>
  </div></div>;
}
export function ProtectedRoute({ children }) {
  const { user, ready } = useAuth(), location = useLocation();
  if (!ready) return <LoadingSpinner />;
  return user ? children : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}
export function AdminRoute({ children }) {
  const { user } = useAuth();
  return <ProtectedRoute>{user?.role === 'admin' ? children : <Navigate to="/" replace />}</ProtectedRoute>;
}
