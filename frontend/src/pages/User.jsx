import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import useFetch, { date, isOver } from '../services/useFetch';
import api, { message } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, ErrorBox, ConfirmationModal } from '../components';

function AuthForm({ mode }) {
  const { user, signIn } = useAuth(), location = useLocation();
  const [form, setForm] = useState({}), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const signup = mode === 'register';
  if (user) return <Navigate to={location.state?.from || '/dashboard'} replace />;
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try { await signIn(mode, form); } catch (err) { setError(message(err)); setBusy(false); }
  };
  const field = (name, label, type, extra) => <label>{label}<input type={type} required {...extra} onChange={e => setForm({ ...form, [name]: e.target.value })} /></label>;
  return <form className="panel" onSubmit={submit}>
    <h1>{signup ? 'Create your account' : 'Log in'}</h1>
    {signup && field('name', 'Name', 'text')}
    {field('email', 'Email', 'email')}
    {field('password', 'Password', 'password', signup ? { minLength: 8 } : {})}
    <ErrorBox text={error} />
    <button className="btn" disabled={busy}>{signup ? 'Sign up' : 'Log in'}</button>
    <p>{signup ? <Link to="/login" state={location.state}>I already have an account</Link> : <Link to="/register" state={location.state}>Create an account</Link>}</p>
  </form>;
}
export const Register = () => <AuthForm key="register" mode="register" />;
export const Login = () => <AuthForm key="login" mode="login" />;

export function Dashboard() {
  const { user } = useAuth(), { data = [], loading, error } = useFetch('/registrations/my');
  if (loading) return <LoadingSpinner />;
  const active = data.filter(r => r.status === 'registered' && r.event);
  return <>
    <h1>Hello, {user.name}</h1><ErrorBox text={error} />
    <div className="grid why">
      <article><h2>{active.filter(r => !isOver(r.event)).length}</h2><p>Upcoming events</p></article>
      <article><h2>{data.filter(r => r.status === 'cancelled').length}</h2><p>Cancelled bookings</p></article>
    </div>
    <p><Link className="btn" to="/events">Find events</Link> <Link className="btn ghost" to="/my-registrations">My registrations</Link></p>
  </>;
}
export function MyRegistrations() {
  const { data = [], loading, error, reload } = useFetch('/registrations/my');
  const [target, setTarget] = useState(null), [note, setNote] = useState({});
  const cancel = async () => {
    const r = target; setTarget(null);
    try {
      await api.delete(`/registrations/${r._id}`);
      const seats = (await api.get(`/events/${r.event._id}`)).data.availableSeats;
      setNote({ ok: `Registration for ${r.event.title} cancelled. ${seats} seats are now available.` });
    } catch (err) { setNote({ error: message(err) }); }
    reload();
  };
  if (loading) return <LoadingSpinner />;
  return <>
    <h1>My registrations</h1>
    <ErrorBox text={error || note.error} />
    {note.ok && <p className="success" role="status">{note.ok}</p>}
    {!error && !data.length && <p>You have no registrations yet. <Link to="/events">Browse events</Link></p>}
    {data.filter(r => r.event).map(r => <div className="row" key={r._id}>
      <div><h3><Link to={`/events/${r.event._id}`}>{r.event.title}</Link></h3>
        <p>{date(r.event.date)}, {r.event.time}, {r.event.location}</p>
        <p>Status: <strong>{r.status}</strong>. Booked on {date(r.registrationDate)}. {r.event.availableSeats} seats left.</p></div>
      {r.status === 'registered' && !isOver(r.event) && <button className="btn danger" onClick={() => setTarget(r)}>Cancel registration</button>}
    </div>)}
    {target && <ConfirmationModal text={`Cancel your seat for ${target.event.title}?`} confirmLabel="Cancel registration" onConfirm={cancel} onClose={() => setTarget(null)} />}
  </>;
}
export function Profile() {
  const { user } = useAuth();
  return <div className="panel"><h1>Your profile</h1>
    <dl><dt>Name</dt><dd>{user.name}</dd><dt>Email</dt><dd>{user.email}</dd><dt>Role</dt><dd>{user.role}</dd><dt>Member since</dt><dd>{date(user.createdAt)}</dd></dl>
  </div>;
}
