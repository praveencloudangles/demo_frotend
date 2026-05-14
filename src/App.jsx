import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import { useAuth } from './auth/AuthContext.jsx';

import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminDoctors from './pages/admin/Doctors.jsx';
import AdminPatients from './pages/admin/Patients.jsx';
import AdminAppointments from './pages/admin/Appointments.jsx';
import AdminBills from './pages/admin/Bills.jsx';

import DoctorDashboard from './pages/doctor/Dashboard.jsx';
import DoctorAppointments from './pages/doctor/Appointments.jsx';
import DoctorPrescriptions from './pages/doctor/Prescriptions.jsx';

import RecepDashboard from './pages/receptionist/Dashboard.jsx';
import RecepPatients from './pages/receptionist/Patients.jsx';
import RecepAppointments from './pages/receptionist/Appointments.jsx';
import RecepBills from './pages/receptionist/Bills.jsx';

import PatientDashboard from './pages/patient/Dashboard.jsx';
import PatientAppointments from './pages/patient/Appointments.jsx';
import PatientPrescriptions from './pages/patient/Prescriptions.jsx';
import PatientBills from './pages/patient/Bills.jsx';
import PatientReports from './pages/patient/Reports.jsx';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<HomeRedirect />} />

        <Route element={<ProtectedRoute roles={['admin']}><Outlet /></ProtectedRoute>}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/patients" element={<AdminPatients />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
          <Route path="/admin/bills" element={<AdminBills />} />
        </Route>

        <Route element={<ProtectedRoute roles={['doctor']}><Outlet /></ProtectedRoute>}>
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/prescriptions" element={<DoctorPrescriptions />} />
        </Route>

        <Route element={<ProtectedRoute roles={['receptionist']}><Outlet /></ProtectedRoute>}>
          <Route path="/receptionist" element={<RecepDashboard />} />
          <Route path="/receptionist/patients" element={<RecepPatients />} />
          <Route path="/receptionist/appointments" element={<RecepAppointments />} />
          <Route path="/receptionist/bills" element={<RecepBills />} />
        </Route>

        <Route element={<ProtectedRoute roles={['patient']}><Outlet /></ProtectedRoute>}>
          <Route path="/patient" element={<PatientDashboard />} />
          <Route path="/patient/appointments" element={<PatientAppointments />} />
          <Route path="/patient/prescriptions" element={<PatientPrescriptions />} />
          <Route path="/patient/bills" element={<PatientBills />} />
          <Route path="/patient/reports" element={<PatientReports />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
