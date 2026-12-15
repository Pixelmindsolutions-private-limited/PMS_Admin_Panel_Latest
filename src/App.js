// App.js
import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

import Login from "./components/views/Login";
import StaffLogin from "./components/views/StaffLogin";
import DashboardLayout from "./components/views/DashboardLayout";
import Dashboard from "./components/views/Dashboard";
import Staff from "./components/Employee/Staff";
import AddStaff from "./components/Employee/AddStaff";
import Projects from "./components/Projects/Projects";
import AddProject from "./components/Projects/AddProject";
import AssignedWorks from "./components/Tasks/AssignedWorks";
import AddWorksheet from "./components/Tasks/AddWorksheet";
import EditStaff from "./components/Employee/EditStaff";
import EditProject from "./components/Projects/EditProject";
import EditWorksheet from "./components/Tasks/EditWorksheet";
import AddAttendance from "./components/Attendance/AddAttendance";
import AllStaffAttendance from "./components/Attendance/ShowAttendance";
import CreateInvoice from "./components/Invoice/CreateInvoice";
import ShowInvoices from "./components/Invoice/ShowInvoices";
import CreatePayslip from "./components/Payslips/CreatePayslip";
import ShowPayslips from "./components/Payslips/ShowPayslips";
import StaffDetails from "./components/Employee/SingleStaff";
import ProjectDetails from "./components/Projects/SingleProject";
import AdvancedInvoice from "./components/Invoice/AdvaceInvoiceGenerator";
import WorkSessionLive from "./components/WorkSession/WorkSessionLive";
import WorkSessionHistory from "./components/WorkSession/WorkSessionHistory";
import AddClient from "./components/clients/AddClient";
import EditClient from "./components/clients/EditClient";
import AllClients from "./components/clients/AllClients";
import SingleClient from "./components/clients/SingleClient";
import AddInstallment from "./components/Installments/AddInstallments";
import AddEmployeeAccess from "./components/views/EmployeeAccess/AddEmployeeAccess";
import EmployeeAccessList from "./components/views/EmployeeAccess/AccessEmployee";
import SingleEmployeeAccess from "./components/views/EmployeeAccess/SingleEmployeeAccess";
import DigitalMarketingPlans from "./components/views/DigitalMarketingPlans";
import CompanyInfo from "./components/views/CampanyInfo";
import SingleStaffAttendance from "./components/Attendance/SingleStaffAttendance";
import EditInvoice from "./components/Invoice/EditInvoice";
import EmployeeSalaryReport from "./components/WorkSession/EmployeeSalaryReport";
import AddGroup from "./components/group&chats/AddGroup";
import AllGroupList from "./components/group&chats/AllGroupList";
import Chat from "./components/group&chats/Chat";
import PermissionGate from "./components/PermissionGate";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!sessionStorage.getItem("loginDetails"),
  );

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("loginDetails");
    setIsLoggedIn(false);
  };

  const protect = (component, item, actions, element) => (
    <PermissionGate component={component} item={item} actions={actions}>
      {element}
    </PermissionGate>
  );
  const adminOnly = (element) => (
    <PermissionGate adminOnly>{element}</PermissionGate>
  );

  return (
    <Routes>
      <Route
        path="/"
        element={
          isLoggedIn ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/staff-login"
        element={<StaffLogin onLogin={handleLogin} />}
      />

      <Route
        path="/"
        element={
          <DashboardLayout isLoggedIn={isLoggedIn} onLogout={handleLogout} />
        }
      >
        <Route
          path="dashboard"
          element={protect("dashboard", "Dashboard Page", ["view"], <Dashboard />)}
        />

        <Route path="staff" element={protect("staffManagement", "All Staff", ["view", "add", "edit", "delete", "export"], <Staff />)} />
        <Route path="staff/:id" element={protect("staffManagement", "All Staff", ["view"], <StaffDetails />)} />
        <Route path="staff/edit/:id" element={protect("staffManagement", "All Staff", ["edit"], <EditStaff />)} />
        <Route path="add-staff" element={protect("staffManagement", "All Staff", ["add"], <AddStaff />)} />

        <Route path="add-client" element={protect("clients", "All Clients", ["add"], <AddClient />)} />
        <Route path="edit-client/:id" element={protect("clients", "All Clients", ["edit"], <EditClient />)} />
        <Route path="allclients" element={protect("clients", "All Clients", ["view", "add", "edit", "delete", "export"], <AllClients />)} />
        <Route path="client/:id" element={protect("clients", "All Clients", ["view"], <SingleClient />)} />

        <Route
          path="add-installment"
          element={protect("installments", "All Installments", ["view", "add", "edit", "delete", "export"], <AddInstallment />)}
        />

        <Route path="add-project" element={protect("projects", "All Projects", ["add"], <AddProject />)} />
        <Route path="projects/:id" element={protect("projects", "All Projects", ["view"], <ProjectDetails />)} />
        <Route path="edit-project/:id" element={protect("projects", "All Projects", ["edit"], <EditProject />)} />
        <Route path="projects" element={protect("projects", "All Projects", ["view", "add", "edit", "delete", "export"], <Projects />)} />

        <Route path="assigned-works" element={protect("assignedWorks", "All Worksheets", ["view", "add", "edit", "delete", "export"], <AssignedWorks />)} />
        <Route path="add-worksheet" element={protect("assignedWorks", "All Worksheets", ["add"], <AddWorksheet />)} />
        <Route path="edit-worksheet/:id" element={protect("assignedWorks", "All Worksheets", ["edit"], <EditWorksheet />)} />

        <Route path="add-attendance" element={protect("attendance", "Attendance", ["add"], <AddAttendance />)} />
        <Route path="attendance" element={protect("attendance", "Attendance", ["view", "add", "edit", "delete", "export"], <AllStaffAttendance />)} />
        <Route path="attendance/:staffId" element={protect("attendance", "Attendance", ["view"], <SingleStaffAttendance />)} />

        {/* <Route path="work-session-live" element={<WorkSessionLive />} /> */}
        <Route
          path="work-session-live/:employeeId"
          element={protect("workSession", "All Work Sessions", ["view"], <WorkSessionLive />)}
        />
        <Route path="work-session-history" element={protect("workSession", "All Work Sessions", ["view", "add", "edit", "delete", "export"], <WorkSessionHistory />)} />
        <Route path="work-session-reports" element={protect("workSession", "Weekly Work Session Report", ["view", "export"], <EmployeeSalaryReport />)} />

        <Route path="create-invoice" element={protect("invoice", "Invoices", ["add"], <CreateInvoice />)} />
        <Route path="invoices" element={protect("invoice", "Invoices", ["view", "add", "edit", "delete", "export", "download"], <ShowInvoices />)} />
        <Route path="/edit-invoice/:id" element={protect("invoice", "Invoices", ["edit"], <EditInvoice />)} />
        <Route path="invoices1" element={protect("invoice", "Invoices", ["add"], <AdvancedInvoice />)} />

        <Route path="create-payslip" element={adminOnly(<CreatePayslip />)} />
        <Route path="payslips" element={adminOnly(<ShowPayslips />)} />

        <Route path="add-employee-access" element={adminOnly(<AddEmployeeAccess />)} />
        <Route path="employee-access" element={adminOnly(<EmployeeAccessList />)} />
        <Route
          path="employee-access/:staffId"
          element={adminOnly(<SingleEmployeeAccess />)}
        />

        <Route path="marketing-plans" element={adminOnly(<DigitalMarketingPlans />)} />
        <Route path="company-info" element={adminOnly(<CompanyInfo />)} />

        {/* All Groups & Chats */}
        
        <Route path="/add-group" element={adminOnly(<AddGroup />)} />
        <Route path="/edit-group/:id" element={adminOnly(<AddGroup />)} />
        <Route path="/groups" element={adminOnly(<AllGroupList />)} />
        <Route path="/chat" element={adminOnly(<Chat />)} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
