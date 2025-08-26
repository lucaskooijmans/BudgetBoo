import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import HouseholdBookList from './components/HouseholdBooks/HouseholdBookList';
import ArchivedBooks from './components/ArchivedBooks/ArchivedBooks';
import BookDetail from './components/BookDetail/BookDetail';
import './App.css';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Layout>
      <Routes>
        {/* Public routes */}
        <Route 
          path="/login" 
          element={user ? <Navigate to="/" /> : <LoginForm />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to="/" /> : <RegisterForm />} 
        />
        
        {/* Protected routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <HouseholdBookList />
          </ProtectedRoute>
        } />
        
        <Route path="/archived" element={
          <ProtectedRoute>
            <ArchivedBooks />
          </ProtectedRoute>
        } />
        
        <Route path="/books/:bookId" element={
          <ProtectedRoute>
            <BookDetail />
          </ProtectedRoute>
        } />
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
