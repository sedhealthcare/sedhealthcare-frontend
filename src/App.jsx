import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Doctors from "./pages/Doctors";
import BookAppointment from "./pages/BookAppointment";
import Appointments from "./pages/Appointments";
import LabTests from "./pages/LabTests";
import Pharmacy from "./pages/Pharmacy";
import Account from "./pages/Account";
import Payment from "./pages/Payment";
import NotFound from "./pages/NotFound";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminDoctors from "./pages/admin/AdminDoctors";
import AdminAppointments from "./pages/admin/AdminAppointments";
import AdminLabTests from "./pages/admin/AdminLabTests";
import AdminPharmacy from "./pages/admin/AdminPharmacy";

import { PharmaAuthProvider } from "./context/PharmaAuthContext";
import PharmaRoute from "./components/pharma/PharmaRoute";
import PharmaLayout from "./components/pharma/PharmaLayout";
import PharmaLogin from "./pages/pharma/PharmaLogin";
import PharmaDashboard from "./pages/pharma/PharmaDashboard";
import PharmaBatches from "./pages/pharma/PharmaBatches";
import PharmaBatchDetail from "./pages/pharma/PharmaBatchDetail";
import PharmaDeviations from "./pages/pharma/PharmaDeviations";
import PharmaLab from "./pages/pharma/PharmaLab";
import PharmaEquipment from "./pages/pharma/PharmaEquipment";
import PharmaProducts from "./pages/pharma/PharmaProducts";
import PharmaStability from "./pages/pharma/PharmaStability";
import PharmaPackaging from "./pages/pharma/PharmaPackaging";
import PharmaClinical from "./pages/pharma/PharmaClinical";
import PharmaRegulatory from "./pages/pharma/PharmaRegulatory";
import PharmaImport from "./pages/pharma/PharmaImport";
import PharmaAudit from "./pages/pharma/PharmaAudit";
import PharmaUsers from "./pages/pharma/PharmaUsers";
import PharmaMasterData from "./pages/pharma/PharmaMasterData";
import PharmaAdminConsole from "./pages/pharma/PharmaAdminConsole";

const Routed = () => {
  const loc = useLocation();
  const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;
  const A = ({ children }) => <AdminRoute>{children}</AdminRoute>;
  const isAdmin = loc.pathname.startsWith("/admin");
  const isPharma = loc.pathname.startsWith("/pharma");

  const showPharmaLink = loc.pathname === "/login" || loc.pathname === "/";

  return (
    <>
      {!isAdmin && !isPharma && <Navbar />}
      {showPharmaLink && (
        <a href="/pharma/login" data-testid="pharma-portal-link"
          className="fixed bottom-4 right-4 z-[70] px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium shadow-lg">
          Pharma Quality Portal →
        </a>
      )}
      <AnimatePresence mode="wait">
        <Routes location={loc} key={loc.pathname}>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route path="/" element={<P><Dashboard /></P>} />
          <Route path="/dashboard" element={<P><Dashboard /></P>} />
          <Route path="/doctors" element={<P><Doctors /></P>} />
          <Route path="/book/:id" element={<P><BookAppointment /></P>} />
          <Route path="/appointments" element={<P><Appointments /></P>} />
          <Route path="/lab-tests" element={<P><LabTests /></P>} />
          <Route path="/pharmacy" element={<P><Pharmacy /></P>} />
          <Route path="/account" element={<P><Account /></P>} />
          <Route path="/payment" element={<P><Payment /></P>} />

          <Route path="/admin" element={<A><AdminLayout /></A>}>
            <Route index element={<AdminDashboard />} />
            <Route path="doctors" element={<AdminDoctors />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="lab-tests" element={<AdminLabTests />} />
            <Route path="pharmacy" element={<AdminPharmacy />} />
          </Route>

          {/* ---- Pharma Quality module ---- */}
          <Route path="/pharma/login" element={<PharmaLogin />} />
          <Route path="/pharma" element={<PharmaRoute><PharmaLayout /></PharmaRoute>}>
            <Route index element={<PharmaDashboard />} />
            <Route path="batches" element={<PharmaBatches />} />
            <Route path="batches/:id" element={<PharmaBatchDetail />} />
            <Route path="deviations" element={<PharmaDeviations />} />
            <Route path="lab" element={<PharmaLab />} />
            <Route path="equipment" element={<PharmaEquipment />} />
            <Route path="products" element={<PharmaProducts />} />
            <Route path="stability" element={<PharmaStability />} />
            <Route path="packaging" element={<PharmaPackaging />} />
            <Route path="clinical" element={<PharmaClinical />} />
            <Route path="regulatory" element={<PharmaRegulatory />} />
            <Route path="import" element={<PharmaImport />} />
            <Route path="audit" element={<PharmaAudit />} />
            <Route path="master-data" element={<PharmaMasterData />} />
            <Route path="admin" element={<PharmaAdminConsole />} />
            <Route path="users" element={<PharmaUsers />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PharmaAuthProvider>
          <NotificationProvider>
            <Routed />
          </NotificationProvider>
        </PharmaAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
