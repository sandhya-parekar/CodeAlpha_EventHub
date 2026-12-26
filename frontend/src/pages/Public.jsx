import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Zap, CalendarCheck } from 'lucide-react';
import useFetch, { date, isOver } from '../services/useFetch';
import api, { message } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { EventCard, EventImage, SearchBar, LoadingSpinner, ErrorBox } from '../components';

const Grid = ({ events }) => events.length ? <div className="grid">{events.map(e => <EventCard key={e._id} event={e} />)}</div>
  : <p>No events found. Try another search or category.</p>;

export function Home() {
  const { data = [], loading, error } = useFetch('/events');
  const categories = [...new Set(data.map(e => e.category))];
  return <>
    <section className="hero">
      <h1>Discover Events. Register. Experience.</h1>
      <p>Find talks, workshops and festivals, and book your seat in a minute.</p>
      <Link className="btn" to="/events">Explore events</Link>
    </section>
    <h2>Featured events</h2>
    {loading ? <LoadingSpinner /> : error ? <ErrorBox text={error} /> : <Grid events={data.filter(e => !isOver(e)).slice(0, 3)} />}
    <h2>Popular categories</h2>
    <div className="chips">{categories.map(c => <Link key={c} to={`/events?category=${encodeURIComponent(c)}`}>{c}</Link>)}</div>
    <h2>Why choose CodeAlpha EventHub?</h2>
    <div className="grid why">
      <article><Zap /><h3>Quick booking</h3><p>Register in one click once you have an account.</p></article>
      <article><ShieldCheck /><h3>Your account is protected</h3><p>Passwords are hashed and your bookings are private.</p></article>
      <article><CalendarCheck /><h3>Plans can change</h3><p>Cancel any upcoming booking and the seat is released.</p></article>
    </div>
  </>;
}
export function AllEvents() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '', category = params.get('category') || '';
  const set = (key, value) => { const p = new URLSearchParams(params); value ? p.set(key, value) : p.delete(key); setParams(p, { replace: true }); };
  const all = useFetch('/events');
  const { data = [], loading, error } = useFetch(`/events?${new URLSearchParams({ search, category })}`);
  return <>
    <h1>All events</h1>
    <div className="filters">
      <SearchBar value={search} onChange={v => set('search', v)} />
      <select aria-label="Category" value={category} onChange={e => set('category', e.target.value)}>
        <option value="">All categories</option>
        {[...new Set((all.data || []).map(e => e.category))].map(c => <option key={c}>{c}</option>)}
      </select>
    </div>
    {loading ? <LoadingSpinner /> : error ? <ErrorBox text={error} /> : <Grid events={data} />}
  </>;
}
export function EventDetails() {
  const { id } = useParams(), { user } = useAuth(), navigate = useNavigate();
  const event = useFetch(`/events/${id}`);
  const mine = useFetch(user ? '/registrations/my' : `/events/${id}`);
  const [status, setStatus] = useState({});
  if (event.loading) return <LoadingSpinner />;
  if (event.error) return <ErrorBox text={event.error} />;
  const e = event.data;
  const booked = user && Array.isArray(mine.data) && mine.data.find(r => r.event?._id === id && r.status === 'registered');
  const closed = isOver(e) ? 'Event completed' : new Date(e.registrationDeadline) < new Date() ? 'Registration closed' : !e.availableSeats ? 'Fully booked' : '';
  const register = async () => {
    if (!user) return navigate('/login', { state: { from: `/events/${id}` } });
    setStatus({ busy: true });
    try {
      const res = await api.post('/registrations', { eventId: id });
      setStatus({ ok: `You are registered. Confirmation ID: ${res.data._id}` });
      event.reload(); mine.reload();
    } catch (err) { setStatus({ error: message(err) }); event.reload(); }
  };
  return <article className="detail">
    <EventImage event={e} />
    <h1>{e.title}</h1>
    <p>{e.description}</p>
    <dl>
      <dt>Category</dt><dd>{e.category}</dd>
      <dt>Date and time</dt><dd>{date(e.date)}, {e.time}</dd>
      <dt>Location</dt><dd>{e.location}</dd>
      <dt>Available seats</dt><dd>{e.availableSeats} of {e.totalSeats}</dd>
      <dt>Register by</dt><dd>{new Date(e.registrationDeadline).toLocaleString('en-IN')}</dd>
    </dl>
    <ErrorBox text={status.error} />
    {status.ok && <p className="success" role="status">{status.ok}</p>}
    {booked ? <p>You have a seat. <Link to="/my-registrations">View your registration</Link></p>
      : <button className="btn" disabled={!!closed || status.busy} onClick={register}>{closed || (status.busy ? 'Registering…' : 'Register for this event')}</button>}
  </article>;
}
