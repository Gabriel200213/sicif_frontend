import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UsuarioService, RolService, SucursalService, EstadoService } from '../services/api';

const UsuarioForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre: '',
    ap_paterno: '',
    ap_materno: '',
    correo: '',
    contraseña: '',
    id_rol: '',
    id_sucursal: '',
    id_estado: '',
  });

  const [roles, setRoles] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [estados, setEstados] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Obtiene los datos iniciales para los dropdowns y pre-carga el formulario si se edita un usuario
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rolesResponse, sucursalesResponse, estadosResponse] = await Promise.all([
          RolService.getAll(),
          SucursalService.getAll(),
          EstadoService.getAll(),
        ]);

        const rolesData = Array.isArray(rolesResponse) ? rolesResponse : rolesResponse.data || [];
        const sucursalesData = Array.isArray(sucursalesResponse) ? sucursalesResponse : sucursalesResponse.data || [];
        const estadosData = Array.isArray(estadosResponse) ? estadosResponse : estadosResponse.data || [];

        setRoles(rolesData);
        setSucursales(sucursalesData);
        setEstados(estadosData);

        if (id) {
          const response = await UsuarioService.getById(id);
          const usuario = response.data ? response.data : response;

          setFormData({
            nombre: usuario.nombre,
            ap_paterno: usuario.ap_paterno || '',
            ap_materno: usuario.ap_materno || '',
            correo: usuario.correo,
            contraseña: '',
            id_rol: String(usuario.id_rol),
            id_sucursal: String(usuario.id_sucursal),
            id_estado: String(usuario.id_estado),
          });
        }
      } catch (err) {
        console.error('Error al cargar datos:', err.message, err.response?.data);
        setError('Error al cargar datos. ' + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Maneja el envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    // Validación de campos requeridos en el cliente
    if (!formData.nombre || !formData.ap_paterno || !formData.correo || !formData.id_rol || !formData.id_sucursal || !formData.id_estado) {
      setError('Por favor, complete todos los campos obligatorios.');
      setIsSubmitting(false);
      return;
    }
    if (!id && !formData.contraseña) {
      setError('La contraseña es obligatoria para nuevos usuarios.');
      setIsSubmitting(false);
      return;
    }

    try {
      if (id) {
        // Eliminar la contraseña si está vacía en el modo de edición
        const dataToUpdate = formData.contraseña ? formData : {...formData, contraseña: undefined};
        await UsuarioService.update(id, dataToUpdate);
        setSuccess('Usuario actualizado correctamente!');
      } else {
        await UsuarioService.create(formData);
        setSuccess('Usuario creado correctamente!');
      }
      // Navegar de regreso a la lista de usuarios después de un breve retraso
      setTimeout(() => {
        navigate('/usuarios');
      }, 1500);
    } catch (err) {
      console.error('Error al guardar usuario:', err.message, err.response?.data);
      setError(err.response?.data?.message || 'Error al guardar usuario. Verifique los datos e intente de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Maneja los cambios en los inputs del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: 'easeOut' } },
  };

  if (isLoading) {
    return <p className="loading-message">Cargando formulario...</p>;
  }

  return (
    <motion.div
      className="dashboard-content login-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h2 className="login-title">{id ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="nombre">Nombre</label>
          <div className="input-wrapper">
            <i className="fas fa-user input-icon"></i>
            <motion.input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ingrese nombre"
              required
              disabled={isSubmitting}
              whileHover={{ scale: 1.03 }}
              whileFocus={{ scale: 1.03, boxShadow: '0 0 10px var(--primary)' }}
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="ap_paterno">Apellido Paterno</label>
          <div className="input-wrapper">
            <i className="fas fa-user input-icon"></i>
            <motion.input
              type="text"
              id="ap_paterno"
              name="ap_paterno"
              value={formData.ap_paterno}
              onChange={handleChange}
              placeholder="Ingrese apellido paterno"
              required
              disabled={isSubmitting}
              whileHover={{ scale: 1.03 }}
              whileFocus={{ scale: 1.03, boxShadow: '0 0 10px var(--primary)' }}
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="ap_materno">Apellido Materno</label>
          <div className="input-wrapper">
            <i className="fas fa-user input-icon"></i>
            <motion.input
              type="text"
              id="ap_materno"
              name="ap_materno"
              value={formData.ap_materno}
              onChange={handleChange}
              placeholder="Ingrese apellido materno"
              disabled={isSubmitting}
              whileHover={{ scale: 1.03 }}
              whileFocus={{ scale: 1.03, boxShadow: '0 0 10px var(--primary)' }}
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="correo">Correo Electrónico</label>
          <div className="input-wrapper">
            <i className="fas fa-envelope input-icon"></i>
            <motion.input
              type="email"
              id="correo"
              name="correo"
              value={formData.correo}
              onChange={handleChange}
              placeholder="Ingrese correo"
              required
              disabled={isSubmitting}
              whileHover={{ scale: 1.03 }}
              whileFocus={{ scale: 1.03, boxShadow: '0 0 10px var(--primary)' }}
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="contraseña">Contraseña {id && '(dejar en blanco para no cambiar)'}</label>
          <div className="input-wrapper password-input">
            <i className="fas fa-lock input-icon"></i>
            <motion.input
              type="password"
              id="contraseña"
              name="contraseña"
              value={formData.contraseña}
              onChange={handleChange}
              placeholder="Ingrese contraseña"
              required={!id} // La contraseña solo es requerida al crear un nuevo usuario
              disabled={isSubmitting}
              whileHover={{ scale: 1.03 }}
              whileFocus={{ scale: 1.03, boxShadow: '0 0 10px var(--primary)' }}
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="id_rol">Cargo</label>
          <div className="input-wrapper">
            <i className="fas fa-user-tag input-icon"></i>
            <motion.select
              id="id_rol"
              name="id_rol"
              value={formData.id_rol}
              onChange={handleChange}
              required
              disabled={isSubmitting || !roles.length}
              whileHover={{ scale: 1.03 }}
              whileFocus={{ scale: 1.03, boxShadow: '0 0 10px var(--primary)' }}
            >
              <option value="">Seleccione un cargo</option>
              {roles.map((rol) => (
                <option key={rol.id_rol} value={rol.id_rol}>
                  {rol.nombre_rol}
                </option>
              ))}
            </motion.select>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="id_sucursal">Sucursal</label>
          <div className="input-wrapper">
            <i className="fas fa-store input-icon"></i>
            <motion.select
              id="id_sucursal"
              name="id_sucursal"
              value={formData.id_sucursal}
              onChange={handleChange}
              required
              disabled={isSubmitting || !sucursales.length}
              whileHover={{ scale: 1.03 }}
              whileFocus={{ scale: 1.03, boxShadow: '0 0 10px var(--primary)' }}
            >
              <option value="">Seleccione una sucursal</option>
              {sucursales.map((sucursal) => (
                <option key={sucursal.id_sucursal} value={sucursal.id_sucursal}>
                  {sucursal.nombre_sucursal}
                </option>
              ))}
            </motion.select>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="id_estado">Estado</label>
          <div className="input-wrapper">
            <i className="fas fa-toggle-on input-icon"></i>
            <motion.select
              id="id_estado"
              name="id_estado"
              value={formData.id_estado}
              onChange={handleChange}
              required
              disabled={isSubmitting || !estados.length}
              whileHover={{ scale: 1.03 }}
              whileFocus={{ scale: 1.03, boxShadow: '0 0 10px var(--primary)' }}
            >
              <option value="">Seleccione un estado</option>
              {estados.map((estado) => (
                <option key={estado.id_estado} value={estado.id_estado}>
                  {estado.nombre_estado}
                </option>
              ))}
            </motion.select>
          </div>
        </div>
        <motion.button
          type="submit"
          className="btn-primary"
          disabled={isSubmitting}
          whileHover={{ scale: 1.05, rotate: 2 }}
          whileTap={{ scale: 0.95, rotate: 0 }}
        >
          {isSubmitting ? 'Guardando...' : 'Guardar'}
        </motion.button>
        <motion.button
          type="button"
          className="btn-primary"
          onClick={() => navigate('/usuarios')}
          disabled={isSubmitting}
          whileHover={{ scale: 1.05, rotate: 2 }}
          whileTap={{ scale: 0.95, rotate: 0 }}
          style={{ marginTop: '1rem' }}
        >
          Cancelar
        </motion.button>
      </form>
    </motion.div>
  );
};

export default UsuarioForm;
