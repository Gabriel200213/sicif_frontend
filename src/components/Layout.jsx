import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { AuthService } from '../services/api';

const Layout = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const fetchUser = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser) {
        setUser(storedUser);
      } else {
        const response = await AuthService.getMe();
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
      }
    } catch (err) {
      localStorage.clear();
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <div className="dashboard-container">
      <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} user={user} />
      <div
        className="dashboard-main"
        style={{
          marginLeft: isSidebarOpen
            ? window.innerWidth < 400
              ? '240px'
              : window.innerWidth < 768
              ? '260px'
              : window.innerWidth < 1024
              ? '280px'
              : '300px'
            : '50px',
          transition: 'margin-left 0.3s ease-out',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default Layout;