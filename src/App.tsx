import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StoreProvider } from "./lib/store";
import Landing from "./pages/Landing";
import WorkerLayout from "./pages/worker/WorkerLayout";
import WorkerHome from "./pages/worker/WorkerHome";
import WorkerInvites from "./pages/worker/WorkerInvites";
import WorkerTime from "./pages/worker/WorkerTime";
import WorkerMessages from "./pages/worker/WorkerMessages";
import WorkerProfile from "./pages/worker/WorkerProfile";
import WorkerOnboarding from "./pages/worker/WorkerOnboarding";
import PortalLayout from "./pages/portal/PortalLayout";
import PortalDashboard from "./pages/portal/PortalDashboard";
import PortalSubmitJob from "./pages/portal/PortalSubmitJob";
import { PortalJobDetail, PortalJobsList } from "./pages/portal/PortalJobs";
import PortalInvoices from "./pages/portal/PortalInvoices";
import PortalDocuments from "./pages/portal/PortalDocuments";
import PortalMessages from "./pages/portal/PortalMessages";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import { AdminJobDispatch, AdminJobsList } from "./pages/admin/AdminJobs";
import { AdminWorkerDetail, AdminWorkersList } from "./pages/admin/AdminWorkers";
import { AdminClientsList, AdminClientDetail } from "./pages/admin/AdminClients";
import AdminI9 from "./pages/admin/AdminI9";
import AdminPayroll from "./pages/admin/AdminPayroll";
import AdminAR from "./pages/admin/AdminAR";
import AdminMessages from "./pages/admin/AdminMessages";
import ForemanApproval from "./pages/foreman/ForemanApproval";

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route path="/worker/onboarding" element={<WorkerOnboarding />} />

          <Route path="/worker" element={<WorkerLayout />}>
            <Route index element={<WorkerHome />} />
            <Route path="invites" element={<WorkerInvites />} />
            <Route path="time" element={<WorkerTime />} />
            <Route path="messages" element={<WorkerMessages />} />
            <Route path="profile" element={<WorkerProfile />} />
          </Route>

          <Route path="/portal" element={<PortalLayout />}>
            <Route index element={<PortalDashboard />} />
            <Route path="jobs/new" element={<PortalSubmitJob />} />
            <Route path="jobs" element={<PortalJobsList />} />
            <Route path="jobs/:id" element={<PortalJobDetail />} />
            <Route path="invoices" element={<PortalInvoices />} />
            <Route path="documents" element={<PortalDocuments />} />
            <Route path="messages" element={<PortalMessages />} />
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="jobs" element={<AdminJobsList />} />
            <Route path="jobs/:id" element={<AdminJobDispatch />} />
            <Route path="workers" element={<AdminWorkersList />} />
            <Route path="workers/:id" element={<AdminWorkerDetail />} />
            <Route path="clients" element={<AdminClientsList />} />
            <Route path="clients/:id" element={<AdminClientDetail />} />
            <Route path="i9" element={<AdminI9 />} />
            <Route path="payroll" element={<AdminPayroll />} />
            <Route path="ar" element={<AdminAR />} />
            <Route path="messages" element={<AdminMessages />} />
          </Route>

          <Route path="/foreman/:jobId" element={<ForemanApproval />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
