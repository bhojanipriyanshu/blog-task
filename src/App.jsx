import { Routes, Route } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { AuthProvider } from './context/AuthProvider.jsx'
import { ThemeProvider } from './context/ThemeProvider.jsx'
import PrivateRoute from './routes/PrivateRoute.jsx'
import RoleGuard from './routes/RoleGuard.jsx'
import Header from './components/Header/Header.jsx'
import ToastProvider from './components/Toast/ToastProvider.jsx'

const Home = lazy(() => import('./pages/Home/Home.jsx'))
const Login = lazy(() => import('./pages/Login/Login.jsx'))
const Register = lazy(() => import('./pages/Register/Register.jsx'))
const NotFound = lazy(() => import('./pages/NotFound/NotFound.jsx'))
const BlogDetail = lazy(() => import('./pages/BlogDetail/BlogDetail.jsx'))
const CreateBlog = lazy(() => import('./pages/CreateBlog/CreateBlog.jsx'))
const EditBlog = lazy(() => import('./pages/EditBlog/EditBlog.jsx'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword/ForgotPassword.jsx'))
const ResetPassword = lazy(() => import('./pages/ResetPassword/ResetPassword.jsx'))
const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard.jsx'))

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
            <Header />
            <main className="container mx-auto px-4 py-6 flex-1">
              <Suspense fallback={<div>Loading...</div>}>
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
              </Suspense>
            </main>
          </div>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
