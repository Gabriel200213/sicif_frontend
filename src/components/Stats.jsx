import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { UsuarioService } from '../services/api';

const Stats = () => {
  const [stats, setStats] = useState({ totalUsuarios: 0, usuariosActivos: 0, sucursales: 0 });
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const usuarios = await UsuarioService.getAll();
        const totalUsuarios = usuarios.length;
        const usuariosActivos = usuarios.filter(u => u.id_estado === 1).length;
        const sucursales = new Set(usuarios.map(u => u.id_sucursal)).size;
        setStats({ totalUsuarios, usuariosActivos, sucursales });
      } catch (err) {
        setError(err.message || 'Error al cargar estadísticas');
      }
    };
    fetchStats();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="dashboard-container">
      <motion.div
        className="dashboard-main"
        initial={{ marginLeft: '50px' }}
        animate={{ marginLeft: '50px' }}
      >
        <motion.div
          className="dashboard-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="dashboard-title">Estadísticas</h2>
          <p className="dashboard-subtitle">Resumen de datos del sistema</p>
          {error && <p className="error-message">{error}</p>}
          <div className="card-grid">
            <motion.div className="card" variants={cardVariants}>
              <h3 className="card-title">Total Usuarios</h3>
              <p className="card-content">{stats.totalUsuarios}</p>
            </motion.div>
            <motion.div className="card" variants={cardVariants}>
              <h3 className="card-title">Usuarios Activos</h3>
              <p className="card-content">{stats.usuariosActivos}</p>
            </motion.div>
            <motion.div className="card" variants={cardVariants}>
              <h3 className="card-title">Sucursales</h3>
              <p className="card-content">{stats.sucursales}</p>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Stats;