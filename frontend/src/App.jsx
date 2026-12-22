import React, { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import CartDrawer from './components/CartDrawer';
import CompareModal from './components/CompareModal';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ToastContainer from './components/ToastContainer';
import AuthPage from './pages/AuthPage';
import BuyCarsPage from './pages/BuyCarsPage';
import CalculatorPage from './pages/CalculatorPage';
import DashboardPage from './pages/DashboardPage';
import HomePage from './pages/HomePage';
import SellCarPage from './pages/SellCarPage';
import ServicesPage from './pages/ServicesPage';
import StorePage from './pages/StorePage';
import VehicleDetailsPage from './pages/VehicleDetailsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/buy-cars" element={<BuyCarsPage />} />
          <Route path="/cars" element={<BuyCarsPage />} />
          <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
          <Route path="/sell-car" element={<SellCarPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/store" element={<StorePage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <CompareModal />
      <ToastContainer />
    </div>
  );
}
