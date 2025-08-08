import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthService } from '../services/api';

const Sidebar = React.memo(({ isSidebarOpen, setIsSidebarOpen, user }) => {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  const handleLogout = useCallback(async () => {
    try {
      await AuthService.logout();
      localStorage.clear();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  }, [navigate]);

  const handleNavigation = useCallback(
    (path) => {
      navigate(path);
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    },
    [navigate, setIsSidebarOpen]
  );

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, [setIsSidebarOpen]);

  const handleItemClick = useCallback(
    (path, onClick) => {
      if (window.innerWidth < 768) {
        if (!isSidebarOpen) {
          toggleSidebar();
        } else {
          if (path) handleNavigation(path);
          else onClick();
        }
      } else {
        if (path) handleNavigation(path);
        else onClick();
      }
    },
    [isSidebarOpen, toggleSidebar, handleNavigation]
  );

  const sidebarVariants = {
    collapsed: { width: 50, transition: { duration: 0.7, ease: [0.4, 0, 0.2, 1] } },
    expanded: {
      width: 'var(--sidebar-width)',
      transition: { duration: 0.7, ease: [0.4, 0, 0.2, 1] }
    },
  };

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.4 } },
  };

  const tooltipVariants = {
    hidden: { opacity: 0, x: 10, scale: 0.9 },
    visible: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.3, ease: 'easeOut' } },
  };

  const textVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
  };

  const navItems = [
    { icon: 'fas fa-home', text: 'Inicio', path: '/dashboard' },
    { icon: 'fas fa-user', text: 'Perfil', path: '/profile' },
    { icon: 'fas fa-users', text: 'Usuarios', path: '/usuarios' },
    { icon: 'fas fa-chart-line', text: 'Estadísticas', path: '/stats' },
    ...(user && user.id_rol === 1 ? [{ icon: 'fas fa-cog', text: 'Admin', path: '/admin' }] : []),
    { icon: 'fas fa-sign-out-alt', text: 'Cerrar Sesión', path: null, onClick: handleLogout },
  ];

  return (
    <>
      {isSidebarOpen && window.innerWidth < 768 && (
        <motion.div
          className="sidebar-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onClick={toggleSidebar}
        />
      )}
      <motion.div
        className={`sidebar ${!isSidebarOpen && !isHovered ? 'sidebar-hidden' : ''}`}
        variants={sidebarVariants}
        initial="collapsed"
        animate={isSidebarOpen || isHovered ? 'expanded' : 'collapsed'}
        onMouseEnter={() => window.innerWidth >= 768 && setIsHovered(true)}
        onMouseLeave={() => window.innerWidth >= 768 && setIsHovered(false)}
      >
        <div className="sidebar-content">
          <motion.h2
            className="sidebar-title"
            onClick={() => window.innerWidth < 768 && !isSidebarOpen && toggleSidebar()}
          >
            <motion.img
              src="src/assets/image/logo2.png"
              alt="SICIF  "
              className="sidebar-logo"
              variants={textVariants}
            />
            <motion.span className="sidebar-title-text" variants={textVariants}>
              SICIF
            </motion.span>
          </motion.h2>
          <nav className="sidebar-nav">
            {navItems.map((item, index) => (
              <div key={index} className="sidebar-item-wrapper">
                <motion.button
                  className={`sidebar-item ${item.text === 'Cerrar Sesión' ? 'logout' : ''}`}
                  onClick={() => handleItemClick(item.path, item.onClick)}
                >
                  <motion.i className={item.icon} variants={textVariants} />
                  <motion.span className="sidebar-item-text" variants={textVariants}>
                    {item.text}
                  </motion.span>
                </motion.button>
                {window.innerWidth >= 768 && !isSidebarOpen && !isHovered && (
                  <motion.div
                    className="sidebar-tooltip"
                    variants={tooltipVariants}
                    initial="hidden"
                    whileHover="visible"
                  >
                    {item.text}
                  </motion.div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </motion.div>
    </>
  );
});

export default Sidebar;