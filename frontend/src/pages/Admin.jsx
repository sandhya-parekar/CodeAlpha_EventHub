import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useFetch, { date } from '../services/useFetch';
import api, { message } from '../services/api';
import { LoadingSpinner, ErrorBox, ConfirmationModal } from '../components';

const Table = ({ rows }) => rows.length ? <div className="scroll"><table>
  <thead><tr><th>Name</th><th>Email</th><th>Event</th><th>Booked</th><th>Status</th></tr></thead>
  <tbody>{rows.map(r => <tr key={r._id}><td>{r.user?.name}</td><td>{r.user?.email}</td><td>{r.event?.title}</td><td>{date(r.registrationDate)}</td><td>{r.status}</td></tr>)}</tbody>
</table></div> : <p>No registrations yet.</p>;

export function AdminDashboard() {
  const stats = useFetch('/admin/dashboard'), regs = useFetch('/admin/registrations');
  if (stats.loading || regs.loading) return <LoadingSpinner />;
  return <>
    <h1>Admin dashboard</h1><ErrorBox text={stats.error || regs.error} />
    <div className="grid why">{Object.entries(stats.data || {}).map(([k, v]) => <article key={k}><h2>{v}</h2><p>Total {k}</p></article>)}</div>
    <p><Link className="btn" to="/admin/events">Manage events</Link></p>
    <h2>All registrations</h2><Table rows={regs.data || []} />
  </>;
}
export function ManageEvents() {
  const { data = [], loading, error, reload } = useFetch('/events');
  const [target, setTarget] = useState(null), [view, setView] = useState(null), [fail, setFail] = useState('');
  const remove = async () => {
    try { await api.delete(`/events/${target._id}`); setView(null); reload(); } catch (e) { setFail(message(e)); }
    setTarget(null);
  };
  const show = async event => {
    try { setView({ event, rows: (await api.get(`/admin/events/${event._id}/registrations`)).data }); } catch (e) { setFail(message(e)); }
  };
  if (loading) return <LoadingSpinner />;
  return <>
    <h1>Manage events</h1><ErrorBox text={error || fail} />
    <Link className="btn" to="/admin/events/new">Add event</Link>
    {data.map(e => <div className="row" key={e._id}>
      <div><h3>{e.title}</h3><p>{date(e.date)}. {e.availableSeats} of {e.totalSeats} seats free.</p></div>
      <div><button className="btn ghost" onClick={() => show(e)}>Registrations</button> <Link className="btn ghost" to={`/admin/events/${e._id}/edit`}>Edit</Link> <button className="btn danger" onClick={() => setTarget(e)}>Delete</button></div>
    </div>)}
    {view && <><h2>Registrations for {view.event.title}</h2><Table rows={view.rows} /></>}
    {target && <ConfirmationModal text={`Delete ${target.title} and all its registrations?`} confirmLabel="Delete event" onConfirm={remove} onClose={() => setTarget(null)} />}
  </>;
}
const fields = [['title', 'Title'], ['category', 'Category'], ['date', 'Date', 'date'], ['time', 'Time', 'time'], ['location', 'Location'],
  ['totalSeats', 'Total capacity', 'number'], ['registrationDeadline', 'Registration deadline', 'datetime-local'], ['image', 'Image URL (optional)'], ['description', 'Description']];
const local = d => new Date(new Date(d) - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
function EventForm({ id }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(id ? null : {}), [error, setError] = useState('');
  useEffect(() => {
    if (id) api.get(`/events/${id}`).then(({ data }) => setForm({ ...data, date: data.date.slice(0, 10), registrationDeadline: local(data.registrationDeadline) })).catch(e => setError(message(e)));
  }, [id]);
  if (!form) return error ? <ErrorBox text={error} /> : <LoadingSpinner />;
  const submit = async e => {
    e.preventDefault(); setError('');
    const body = { ...form, totalSeats: Number(form.totalSeats), registrationDeadline: new Date(form.registrationDeadline).toISOString() };
    try { await (id ? api.put(`/events/${id}`, body) : api.post('/events', body)); navigate('/admin/events'); }
    catch (err) { setError(message(err)); }
  };
  return <form className="panel" onSubmit={submit}>
    <h1>{id ? 'Edit event' : 'Add event'}</h1>
    {fields.map(([name, label, type = 'text']) => {
      const props = { value: form[name] ?? '', required: name !== 'image', onChange: e => setForm({ ...form, [name]: e.target.value }) };
      return <label key={name}>{label}{name === 'description' ? <textarea rows="4" {...props} /> : <input type={type} min={type === 'number' ? 1 : undefined} {...props} />}</label>;
    })}
    <ErrorBox text={error} />
    <button className="btn">{id ? 'Save changes' : 'Add event'}</button>
  </form>;
}
export const AddEvent = () => <EventForm key="new" />;
export const EditEvent = () => { const { id } = useParams(); return <EventForm key={id} id={id} />; };
