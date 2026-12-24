import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { checkAuth } from "./features/authSlice";

// Layout
import AppLayout from "./components/AppLayout";

// Public pages (बिना login के accessible)

// Protected pages (login के बाद ही accessible)

// Public info pages - अगर ये files नहीं हैं तो temporary बना लें
// each page is downloaded only when it is first opened
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgetPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Coaches = lazy(() => import('./pages/Coaches'));
const Schedule = lazy(() => import('./pages/Schedule'));
const Training = lazy(() => import('./pages/Training'));
const Facilities = lazy(() => import('./pages/Facilities'));
const Achievements = lazy(() => import('./pages/Achievement'));
const AdminPanel = lazy(() => import('./pages/Admin/AdminPanel'));
const Settings = lazy(() => import('./pages/Settings'));
const Profile = lazy(() => import('./pages/Profile'));

const About = () => (
  <div className="min-h-screen bg-black text-white p-8">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold mb-6">About Himalayan Sports Academy</h1>
      <p className="text-gray-300">About page content coming soon...</p>
    </div>
  </div>
);



const Contact = () => (
  <div className="min-h-screen bg-black text-white p-8">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold mb-6">Contact Us</h1>
      <p className="text-gray-300">Contact page content coming soon...</p>
    </div>
  </div>
);

const FAQ = () => (
  <div className="min-h-screen bg-black text-white p-8">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold mb-6">Frequently Asked Questions</h1>
      <p className="text-gray-300">FAQ page content coming soon...</p>
    </div>
  </div>
);

// Protected pages - temporary placeholders










function App() {
  const dispatch = useDispatch();
  const { user, isAuthenticated, checkingAuth } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  // wait for the session check, or a refresh would bounce users to /login
  const spinner = <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>;
  if (checkingAuth) return spinner;

  return (
    <Suspense fallback={spinner}>
      <Routes>
        <Route path="/" element={<AppLayout><Home /></AppLayout>} />
        <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <AppLayout><Login /></AppLayout>} />
        <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard" /> : <AppLayout><Signup /></AppLayout>} />
        <Route path="/forgot-password" element={<AppLayout><ForgotPassword /></AppLayout>} />
        <Route path="/reset-password/:token" element={<AppLayout><ResetPassword /></AppLayout>} />
        <Route path="/about" element={<AppLayout><About /></AppLayout>} />
        <Route path="/facilities" element={<AppLayout><Facilities /></AppLayout>} />
        <Route path="/contact" element={<AppLayout><Contact /></AppLayout>} />
        <Route path="/faq" element={<AppLayout><FAQ /></AppLayout>} />
        <Route path="/dashboard" element={isAuthenticated ? <AppLayout><Dashboard /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/profile" element={isAuthenticated ? <AppLayout><Profile /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/training" element={isAuthenticated ? <AppLayout><Training /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/coaches" element={isAuthenticated ? <AppLayout><Coaches /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/schedule" element={isAuthenticated ? <AppLayout><Schedule /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/achievements" element={isAuthenticated ? <AppLayout><Achievements /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/settings" element={isAuthenticated ? <AppLayout><Settings /></AppLayout> : <Navigate to="/login" />} />
        <Route path="/admin" element={
          !isAuthenticated ? <Navigate to="/login" /> :
          user?.role !== "admin" ? <Navigate to="/dashboard" /> :
          <AdminPanel />
        } />
      </Routes>
    </Suspense>
  );
}

export default App;
