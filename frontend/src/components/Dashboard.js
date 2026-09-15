import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './Navbar';
import RecipesPage from './RecipesPage';
import CalendarPage from './CalendarPage';
import InventoryPage from './InventoryPage';
import GroceryPage from './GroceryPage';
import { useFamily } from '../context/FamilyContext';
import NoFamilyPage from './NoFamilyPage';

const Dashboard = () => {
  const { currentFamily, loading } = useFamily();

  // Show loading state while checking family status
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // If user has no families, show the no family page
  if (!currentFamily) {
    return <NoFamilyPage />;
  }

  // If user has a family, show the dashboard with navbar
  return (
    <div className="dashboard">
      <Navbar />
      <main className="dashboard-content">
        <Routes>
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/grocery" element={<GroceryPage />} />
          <Route path="/" element={<Navigate to="/recipes" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default Dashboard; 