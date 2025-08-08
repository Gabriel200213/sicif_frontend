import axios from 'axios';

const API_URL = window.location.hostname === 'localhost'
  ? 'http://127.0.0.1:8000/api/'
  : 'http://192.168.31.251:8000/api/';

const CSRF_URL = window.location.hostname === 'localhost'
  ? 'http://127.0.0.1:8000/sanctum/csrf-cookie'
  : 'http://192.168.31.251:8000/sanctum/csrf-cookie';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    console.log('Token establecido:', token.substring(0, 10) + '...');
  } else {
    delete api.defaults.headers.common['Authorization'];
    console.log('Token eliminado');
  }
};

api.interceptors.request.use(async (config) => {
  console.log('Solicitud enviada:', {
    url: config.url,
    method: config.method,
    headers: { ...config.headers },
    data: config.data,
  });
  if (!config.url.includes('sanctum/csrf-cookie')) {
    try {
      await api.get(CSRF_URL);
      console.log('CSRF token obtenido exitosamente');
    } catch (err) {
      console.error('Error al obtener CSRF token:', err.message, err.response?.data);
    }
  }
  // En todas las peticiones, usamos el token principal para autenticar.
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Token incluido en la solicitud:', token.substring(0, 10) + '...');
  } else {
    console.warn('No se encontró token en localStorage');
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log('Respuesta recibida:', {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });
    return response.data;
  },
  async (error) => {
    console.error('Error en la respuesta:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          console.error('No se encontró refresh_token');
          throw new Error('No refresh token');
        }
        console.log('Intentando renovar token con refresh_token:', refreshToken.substring(0, 10) + '...');
        const response = await AuthService.refreshToken();
        console.log('Token renovado:', response.access_token.substring(0, 10) + '...');
        localStorage.setItem('token', response.access_token);
        setAuthToken(response.access_token);
        originalRequest.headers.Authorization = `Bearer ${response.access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error('Error al renovar token:', refreshError.response?.data || refreshError.message);
        localStorage.clear();
        window.location.href = '/login';
        throw refreshError.response?.data || { message: 'Error al renovar el token' };
      }
    }
    throw error.response?.data || { message: 'Error desconocido' };
  }
);

export const AuthService = {
  getCsrfToken: async () => {
    await api.get(CSRF_URL);
  },
  login: async (credentials) => {
    await AuthService.getCsrfToken();
    return api.post('auth/login', credentials);
  },
  logout: () => api.post('auth/logout', {}),
  getMe: () => api.get('auth/me'),
  refreshToken: () => {
    // Aquí es donde se usa el refresh_token para obtener uno nuevo.
    const refreshToken = localStorage.getItem('refresh_token');
    return api.post('auth/refresh', {}, {
      headers: { Authorization: `Bearer ${refreshToken}` },
    });
  },
};

export const UsuarioService = {
  getAll: async () => {
    return api.get('usuarios');
  },
  getById: async (id) => {
    return api.get(`usuarios/${id}`);
  },
  create: async (data) => {
    // Preparamos el payload con los campos necesarios para tu backend.
    const payload = {
      ...data,
      contraseña_hash: data.contraseña,
    };
    delete payload.contraseña;
    return api.post('usuarios', payload);
  },
  update: async (id, data) => {
    // CORREGIDO: ahora tomamos todos los datos que vienen del formulario
    // y solo modificamos la clave de la contraseña si existe.
    const payload = { ...data };

    // Si la contraseña fue proporcionada en el formulario, la incluimos como `contraseña_hash`.
    if (payload.contraseña) {
      payload.contraseña_hash = payload.contraseña;
      delete payload.contraseña;
    }
    
    return api.put(`usuarios/${id}`, payload);
  },
  delete: async (id) => {
    return api.delete(`usuarios/${id}`);
  },
};

export const RolService = {
  getAll: async () => {
    return api.get('roles');
  },
};

export const SucursalService = {
  getAll: async () => {
    return api.get('sucursales');
  },
};

export const EstadoService = {
  getAll: async () => {
    return api.get('estados');
  },
};

export { setAuthToken };
export default api;
