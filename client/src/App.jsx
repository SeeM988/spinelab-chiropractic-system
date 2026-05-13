import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/AdminLayout.jsx";
import CustomerLayout from "./components/CustomerLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicLayout from "./components/PublicLayout.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Home from "./pages/Home.jsx";
import Dashboard from "./pages/admin/Dashboard.jsx";
import ManageAppointments from "./pages/admin/ManageAppointments.jsx";
import ManageAvailability from "./pages/admin/ManageAvailability.jsx";
import ManageCustomers from "./pages/admin/ManageCustomers.jsx";
import ManageServices from "./pages/admin/ManageServices.jsx";
import BookAppointment from "./pages/customer/BookAppointment.jsx";
import MyAppointments from "./pages/customer/MyAppointments.jsx";
import Profile from "./pages/customer/Profile.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/admin/login" element={<AuthPage admin />} />
      </Route>

      <Route element={<ProtectedRoute role="customer" />}>
        <Route element={<CustomerLayout />}>
          <Route path="/book" element={<BookAppointment />} />
          <Route path="/appointments" element={<MyAppointments />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/appointments" element={<ManageAppointments />} />
          <Route path="/admin/customers" element={<ManageCustomers />} />
          <Route path="/admin/services" element={<ManageServices />} />
          <Route path="/admin/availability" element={<ManageAvailability />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
