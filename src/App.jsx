import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider.jsx'
import PrivateRoute from './routes/PrivateRoute.jsx'
import RoleGuard from './routes/RoleGuard.jsx'
import Header from './components/Header/Header.jsx'
import ToastProvider from './components/Toast/ToastProvider.jsx'

import Home from './pages/Home/Home.jsx'
import Login from './pages/Login/Login.jsx'
import Register from './pages/Register/Register.jsx'
import NotFound from './pages/NotFound/NotFound.jsx'
import BlogDetail from './pages/BlogDetail/BlogDetail.jsx'
import CreateBlog from './pages/CreateBlog/CreateBlog.jsx'
import EditBlog from './pages/EditBlog/EditBlog.jsx'
import ForgotPassword from './pages/ForgotPassword/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword/ResetPassword.jsx'
import AdminDashboard from './pages/Admin/AdminDashboard.jsx'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="container mx-auto px-4 py-6 flex-1">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/blogs/:id" element={<BlogDetail />} />

              <Route element={<PrivateRoute />}>
                <Route path="/" element={<Home />} />
                <Route path="/create" element={<CreateBlog />} />
                <Route path="/edit/:id" element={<EditBlog />} />
              </Route>
              <Route element={<RoleGuard roles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </AuthProvider>
  )
}
