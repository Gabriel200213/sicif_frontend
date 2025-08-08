import React from 'react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem('user')) || {};

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: 'easeOut' } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, delay: i * 0.1, ease: 'easeOut' },
    }),
  };

  const cardVariants = {
    hidden: { opacity: 0, rotateX: 90 },
    visible: (i) => ({
      opacity: 1,
      rotateX: 0,
      transition: { duration: 0.5, delay: i * 0.2, ease: 'easeOut' },
    }),
    hover: { scale: 1.05, rotateX: 5, boxShadow: '0 0 12px var(--primary)', transition: { duration: 0.2 } },
  };

  return (
    <motion.div
      className="dashboard-content"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h1 className="dashboard-title" variants={itemVariants} custom={1}>
        ¡Bienvenid{user.sexo === 'F' ? 'a' : 'o'}, {user.nombre || 'Usuario'} (
        {user.id_rol === 1 ? 'Superusuario' : 'Usuario'})!
      </motion.h1>
      <motion.p className="dashboard-subtitle" variants={itemVariants} custom={2}>
        Estás en el panel de control de SICIF. Tu rol es{' '}
        <span className="font-semibold">{user.id_rol === 1 ? 'Superusuario' : 'Usuario'}</span>.
      </motion.p>
      <div className="card-grid">
        {[
          { title: 'Resumen', content: 'Aquí puedes ver un resumen de tus actividades recientes.' },
          { title: 'Estadísticas', content: 'Consulta tus estadísticas y métricas clave.' },
          { title: 'Configuración', content: 'Ajusta tus preferencias y configuraciones.' },
        ].map((card, index) => (
          <motion.div
            key={index}
            className="card"
            variants={cardVariants}
            custom={index}
            whileHover="hover"
          >
            <h3 className="card-title">{card.title}</h3>
            <p className="card-content">{card.content}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default Dashboard;