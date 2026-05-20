import { Routes, Route, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { StaffRoute, CustomerRoute, ManagerRoute, AdminRoute, PublicRoute } from '@/components/shared/Guards'
import { NotFound, Unauthorized } from '@/pages/common/NotFound'

// Public
import Landing from '@/pages/public/Landing'
import Login from '@/pages/public/Login'
import Register from '@/pages/public/Register'
import ForgotPassword from '@/pages/public/ForgotPassword'

// Staff
import StaffDashboard from '@/pages/staff/StaffDashboard'
import Applications from '@/pages/staff/Applications'
import StaffCustomers from '@/pages/staff/StaffCustomers'
import StaffAccounts from '@/pages/staff/StaffAccounts'
import StaffSendMoney from '@/pages/staff/StaffSendMoney'
import StaffTransactions from '@/pages/staff/StaffTransactions'
import KYCReview from '@/pages/staff/KYCReview'
import StaffLoans from '@/pages/staff/StaffLoans'
import StaffNotifications from '@/pages/staff/StaffNotifications'
import AuditLogs from '@/pages/staff/AuditLogs'
import BankSettings from '@/pages/staff/BankSettings'
import StaffAdmin from '@/pages/staff/StaffAdmin'

// Customer
import CustomerDashboard from '@/pages/customer/CustomerDashboard'
import CustomerAccounts from '@/pages/customer/CustomerAccounts'
import CustomerTransfer from '@/pages/customer/CustomerTransfer'
import CustomerTransactions from '@/pages/customer/CustomerTransactions'
import Portfolio from '@/pages/customer/Portfolio'
import CustomerLoans from '@/pages/customer/CustomerLoans'
import CustomerKYC from '@/pages/customer/CustomerKYC'
import CustomerNotifications from '@/pages/customer/CustomerNotifications'
import Statements from '@/pages/customer/Statements'
import CustomerProfile from '@/pages/customer/CustomerProfile'

export default function AppRouter() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route index element={<Navigate to="/home" replace />} />

      {/* Public pages */}
      <Route path="/home"            element={<PublicRoute><Landing /></PublicRoute>} />
      <Route path="/login"           element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register"        element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/unauthorized"    element={<Unauthorized />} />

      {/* ── Staff Portal ── */}
      <Route element={<StaffRoute><AppShell /></StaffRoute>}>
        <Route path="/staff/dashboard"    element={<StaffDashboard />} />
        <Route path="/staff/applications" element={<ManagerRoute><Applications /></ManagerRoute>} />
        <Route path="/staff/customers"    element={<StaffCustomers />} />
        <Route path="/staff/accounts"     element={<StaffAccounts />} />
        <Route path="/staff/send-money"   element={<StaffSendMoney />} />
        <Route path="/staff/transactions" element={<StaffTransactions />} />
        <Route path="/staff/kyc"          element={<ManagerRoute><KYCReview /></ManagerRoute>} />
        <Route path="/staff/loans"        element={<ManagerRoute><StaffLoans /></ManagerRoute>} />
        <Route path="/staff/notifications"element={<StaffNotifications />} />
        <Route path="/staff/audit-logs"   element={<ManagerRoute><AuditLogs /></ManagerRoute>} />
        <Route path="/staff/settings"     element={<AdminRoute><BankSettings /></AdminRoute>} />
        <Route path="/staff/admin"        element={<AdminRoute><StaffAdmin /></AdminRoute>} />
      </Route>

      {/* ── Customer Portal ── */}
      <Route element={<CustomerRoute><AppShell /></CustomerRoute>}>
        <Route path="/customer/dashboard"     element={<CustomerDashboard />} />
        <Route path="/customer/accounts"      element={<CustomerAccounts />} />
        <Route path="/customer/transfer"      element={<CustomerTransfer />} />
        <Route path="/customer/transactions"  element={<CustomerTransactions />} />
        <Route path="/customer/portfolio"     element={<Portfolio />} />
        <Route path="/customer/loans"         element={<CustomerLoans />} />
        <Route path="/customer/kyc"           element={<CustomerKYC />} />
        <Route path="/customer/notifications" element={<CustomerNotifications />} />
        <Route path="/customer/statements"    element={<Statements />} />
        <Route path="/customer/profile"       element={<CustomerProfile />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
