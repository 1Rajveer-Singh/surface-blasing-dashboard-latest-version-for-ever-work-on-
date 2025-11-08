import React, { Suspense, lazy, Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorFallback from '../components/common/ErrorFallback';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';

// Simple Error Boundary Component
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} resetErrorBoundary={() => this.setState({ hasError: false, error: null })} />;
    }

    return this.props.children;
  }
}

// Lazy load components for better performance
const Homepage = lazy(() => import('../Pages/Homepage'));
const LoginForm = lazy(() => import('../components/auth/LoginForm'));
const RegistrationForm = lazy(() => import('../components/auth/RegistrationForm'));
const ForgotPassword = lazy(() => import('../Login/Forget'));
const AuthDemo = lazy(() => import('../components/auth/AuthDemo'));

// Dashboard Components
const DashboardOverview = lazy(() => import('../pages/dashboard/DashboardOverviewPage'));

// Individual KPI Page Wrappers
const AverageBlastingCost = lazy(() => import('../pages/dashboard/AverageBlastingCostPage'));
const BlastCostPerTonPage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.BlastCostPerTonPage })));
const BurdenSpacingPage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.BurdenSpacingPage })));
const FlyrockAnalysisPage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.FlyrockAnalysisPage })));
const GroundAirVibrationPage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.GroundAirVibrationPage })));
const ProductionPerHolePage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.ProductionPerHolePage })));
const ProductionPerMeterPage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.ProductionPerMeterPage })));
const SpecificChargePage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.SpecificChargePage })));
const SpecificDrillingPage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.SpecificDrillingPage })));
const TotalBlastingCostPage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.TotalBlastingCostPage })));
const ExplosiveConsumptionPage = lazy(() => import('../pages/dashboard/KPIPages').then(module => ({ default: module.ExplosiveConsumptionPage })));

// Advanced Components
const Advanced3DViewer = lazy(() => import('../Prototype build/Advanced3DGeologicalViewer'));
const CollegeModule = lazy(() => import('../Prototype build/College'));
const MiningSimulation = lazy(() => import('../components/3D/MiningSimulation'));

const AppRouter = () => {
  return (
    <Router>
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public Routes - Authentication */}
            <Route path="/auth" element={<AuthLayout />}>
              <Route index element={<AuthDemo />} />
              <Route path="login" element={<LoginForm />} />
              <Route path="register" element={<RegistrationForm />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
            </Route>

            {/* Protected Routes - Main Application */}
            <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
              {/* Homepage/Landing */}
              <Route index element={<Homepage />} />
              
              {/* Dashboard Routes */}
              <Route path="dashboard">
                {/* Main Dashboard Overview */}
                <Route index element={<DashboardOverview />} />
                
                {/* Individual KPI Routes */}
                <Route path="surface-blasting">
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="average-cost" element={<AverageBlastingCost />} />
                  <Route path="cost-per-ton" element={<BlastCostPerTonPage />} />
                  <Route path="burden-spacing" element={<BurdenSpacingPage />} />
                  <Route path="flyrock" element={<FlyrockAnalysisPage />} />
                  <Route path="vibration" element={<GroundAirVibrationPage />} />
                  <Route path="production-hole" element={<ProductionPerHolePage />} />
                  <Route path="production-meter" element={<ProductionPerMeterPage />} />
                  <Route path="specific-charge" element={<SpecificChargePage />} />
                  <Route path="specific-drilling" element={<SpecificDrillingPage />} />
                  <Route path="total-cost" element={<TotalBlastingCostPage />} />
                  <Route path="explosive-consumption" element={<ExplosiveConsumptionPage />} />
                </Route>
              </Route>

              {/* Advanced Features */}
              <Route path="advanced">
                <Route path="3d-viewer" element={<Advanced3DViewer />} />
                <Route path="college" element={<CollegeModule />} />
                <Route path="mining-simulation" element={<MiningSimulation />} />
              </Route>

              {/* Profile and Settings */}
              <Route path="profile" element={<div>Profile Component (To be created)</div>} />
              <Route path="settings" element={<div>Settings Component (To be created)</div>} />
            </Route>

            {/* Fallback for unmatched routes */}
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Router>
  );
};

export default AppRouter;