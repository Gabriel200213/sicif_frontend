import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UsuarioService, SucursalService } from '../services/api';

const Usuarios = () => {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState([]);
  const [allUsuarios, setAllUsuarios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5 } },
  };

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const [usuariosResponse, sucursalesResponse] = await Promise.all([
          UsuarioService.getAll(),
          SucursalService.getAll(),
        ]);
        
        const usuariosData = Array.isArray(usuariosResponse) ? usuariosResponse : usuariosResponse.data || [];
        const sucursalesData = Array.isArray(sucursalesResponse) ? sucursalesResponse : sucursalesResponse.data || [];

        const sucursalesMap = sucursalesData.reduce((map, sucursal) => {
          map[sucursal.id_sucursal] = sucursal;
          return map;
        }, {});

        const usuariosConSucursal = usuariosData.map(usuario => ({
          ...usuario,
          sucursal: sucursalesMap[usuario.id_sucursal],
        }));

        setAllUsuarios(usuariosConSucursal);
        setUsuarios(usuariosConSucursal);
      } catch (err) {
        console.error('Error al cargar usuarios:', err.message, err.response?.data);
        setError('Error al cargar los usuarios. Por favor, intente de nuevo.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsuarios();
  }, []);

  useEffect(() => {
    const filtered = allUsuarios.filter(usuario => {
      const fullName = `${usuario.nombre} ${usuario.ap_paterno} ${usuario.ap_materno}`.toLowerCase();
      return fullName.includes(searchTerm.toLowerCase());
    });
    setUsuarios(filtered);
  }, [searchTerm, allUsuarios]);

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      try {
        await UsuarioService.delete(id);
        setAllUsuarios(allUsuarios.filter((user) => user.id_usuario !== id));
        setUsuarios(usuarios.filter((user) => user.id_usuario !== id));
      } catch (err) {
        console.error('Error al eliminar usuario:', err.message, err.response?.data);
        setError('Error al eliminar el usuario. Por favor, intente de nuevo.');
      }
    }
  };

  if (isLoading) {
    return <p className="loading-message">Cargando usuarios...</p>;
  }

  if (error) {
    return (
      <div className="dashboard-content">
        <h2 className="dashboard-title">Error</h2>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  return (
    <motion.div
      className="dashboard-content"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <style>
        {`
          /* Estilos para la tabla, adaptándose a la pantalla */
          .responsive-table-container table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 0 0.5rem;
          }
          .responsive-table-container th,
          .responsive-table-container td {
            padding: 0.8rem 1.2rem;
            text-align: left;
            /* Permite que el texto se ajuste en pantallas pequeñas */
            white-space: normal;
            box-sizing: border-box;
          }
          .responsive-table-container thead {
            color: var(--text-muted);
          }
          .responsive-table-container tbody tr {
            background-color: var(--dark-bg);
            border-radius: 12px;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }
          /* Estilos para los botones de acción en pantallas grandes */
          .table-actions button {
            padding: 0.5rem;
            width: 2rem;
          }
          /* Ajustes específicos para pantallas muy pequeñas (móviles) */
          @media (max-width: 768px) {
            .responsive-table-container th,
            .responsive-table-container td {
              padding: 0.05rem 0.1rem; /* Padding ultra-ultra-reducido */
              font-size: 0.5rem; /* Menor tamaño de fuente */
            }
            .responsive-table-container th {
              font-size: 0.4rem; /* Menor tamaño de fuente para encabezados */
            }
            .responsive-table-container .table-actions {
              display: flex;
              gap: 0.05rem; /* Menor espacio entre botones */
              justify-content: center;
              flex-wrap: wrap; 
            }
            .responsive-table-container .table-actions button {
              padding: 0.1rem; /* Menor padding para botones */
              width: 1rem; /* Menor ancho para botones */
            }
          }
        `}
      </style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="dashboard-title">Usuarios</h2>
          <p className="dashboard-subtitle">Administra los usuarios de tu sistema.</p>
        </div>
        <motion.button
          className="btn-primary"
          onClick={() => navigate('/usuarios/crear')}
          whileHover={{ scale: 1.05, rotate: 2 }}
          whileTap={{ scale: 0.95, rotate: 0 }}
        >
          <i className="fas fa-plus"></i> Crear Usuario
        </motion.button>
      </div>
      
      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <div className="input-wrapper">
          <i className="fas fa-search input-icon"></i>
          <motion.input
            type="text"
            placeholder="Buscar usuario por nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%' }}
            whileHover={{ scale: 1.02 }}
            whileFocus={{ scale: 1.02, boxShadow: '0 0 10px var(--primary)' }}
          />
        </div>
      </div>
      
      {usuarios.length > 0 ? (
        <div className="responsive-table-container">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Cargo</th>
                <th>Sucursal</th>
                <th>Estado</th>
                <th style={{ textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <motion.tr
                  key={usuario.id_usuario}
                  whileHover={{
                    transform: 'translateY(-2px)',
                    boxShadow: '0 0 8px var(--primary)',
                  }}
                >
                  <td style={{ fontWeight: '600', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px' }}>
                    {usuario.nombre} {usuario.ap_paterno} {usuario.ap_materno}
                  </td>
                  <td>{usuario.correo}</td>
                  <td>{usuario.rol?.nombre_rol}</td>
                  <td>{usuario.sucursal?.nombre_sucursal}</td>
                  <td>{usuario.estado?.nombre_estado}</td>
                  <td style={{ textAlign: 'center', borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                    <div className="table-actions">
                      <motion.button
                        className="btn-primary"
                        onClick={() => navigate(`/usuarios/${usuario.id_usuario}`)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{ backgroundColor: 'var(--primary)' }}
                      >
                        <i className="fas fa-edit"></i>
                      </motion.button>
                      <motion.button
                        className="btn-primary"
                        onClick={() => handleDelete(usuario.id_usuario)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{ backgroundColor: 'var(--logout-red)' }}
                      >
                        <i className="fas fa-trash-alt"></i>
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No se encontraron usuarios que coincidan con la búsqueda.</p>
      )}
    </motion.div>
  );
};

export default Usuarios;
