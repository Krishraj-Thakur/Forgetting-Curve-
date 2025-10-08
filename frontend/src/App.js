import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './components/HomePage';
import './App.css';
import { Container, Typography } from "@mui/material";
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import RequireAuth from './components/auth/RequireAuth';
import TopicList from './components/Topic/TopicList';
import TopicDetail from './components/Topic/TopicDetail';
import { AuthProvider } from './context/AuthContext';
import { BrowserRouter as Router } from 'react-router-dom';


function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={
            <RequireAuth>
              <TopicList />
            </RequireAuth>
          } />
          <Route path="/topics/:id" element={
            <RequireAuth>
              <TopicDetail />
            </RequireAuth>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
}



export default App;
