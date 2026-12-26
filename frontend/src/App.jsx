import { Routes, Route, Link } from 'react-router-dom';
import { Navbar, Footer, ProtectedRoute, AdminRoute } from './components';
import { Home, AllEvents, EventDetails } from './pages/Public';
import { Register, Login, Dashboard, MyRegistrations, Profile } from './pages/User';
import { AdminDashboard, ManageEvents, AddEvent, EditEvent } from './pages/Admin';
const user = el => <ProtectedRoute>{el}</ProtectedRoute>;
const admin = el => <AdminRoute>{el}</AdminRoute>;
export default function App() {
  return <><Navbar /><main><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/events" element={<AllEvents />} />
    <Route path="/events/:id" element={<EventDetails />} />
    <Route path="/register" element={<Register />} />
    <Route path="/login" element={<Login />} />
    <Route path="/dashboard" element={user(<Dashboard />)} />
    <Route path="/my-registrations" element={user(<MyRegistrations />)} />
    <Route path="/profile" element={user(<Profile />)} />
    <Route path="/admin" element={admin(<AdminDashboard />)} />
    <Route path="/admin/events" element={admin(<ManageEvents />)} />
    <Route path="/admin/events/new" element={admin(<AddEvent />)} />
    <Route path="/admin/events/:id/edit" element={admin(<EditEvent />)} />
    <Route path="*" element={<p>Page not found. <Link to="/">Go home</Link></p>} />
  </Routes></main><Footer /></>;
}
