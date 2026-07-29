import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/Navbar';
import EventDetails from './pages/EventDetails';
import BookEvent from './pages/BookEvent';
import PaymentCallback from './pages/PaymentCallback';
import ProtectedRoute from './components/ProtectedRoute';
import MyBookings from './pages/MyBookings';
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageEvents from './pages/admin/ManageEvents';
import ManageCategories from './pages/admin/ManageCategories';
import ManagePayments from './pages/admin/ManagePayments';
import AIAnalytics from './pages/admin/AIAnalytics';
import CreateEventBanner from './components/CreateEventBanner';
import CreateEvent from './pages/CreateEvent';
import MyEvents from './pages/MyEvents';
import MyEventBookings from './pages/MyEventBookings';
import CheckIn from './pages/CheckIn';
import { useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ManageCustomers from './pages/admin/ManageCustomers';

function App() {

  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');


  return (
    <>
      <Navbar />
      <CreateEventBanner />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
<Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route
          path="/create-event"
          element={
            <ProtectedRoute>
              <CreateEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/book/:id"
          element={
            <ProtectedRoute>
              <BookEvent />
            </ProtectedRoute>
          }
        />
        <Route path="/payment/callback" element={<PaymentCallback />} />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-events"
          element={
            <ProtectedRoute>
              <MyEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-events/:id"
          element={
            <ProtectedRoute>
              <MyEventBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-events/:id/check-in"
          element={
            <ProtectedRoute>
              <CheckIn />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="events" element={<ManageEvents />} />
          <Route path="categories" element={<ManageCategories />} />
          <Route path="payments" element={<ManagePayments />} />
          <Route path="analytics" element={<AIAnalytics />} />
          <Route path="customers" element={<ManageCustomers />} />
        </Route>
      </Routes>
      {!isAdminRoute && <Footer />}
    </>
  );
}

export default App;