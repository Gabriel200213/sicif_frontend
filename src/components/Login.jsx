import React, { useState } from 'react';
import { AuthService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Login = () => {
    const [credentials, setCredentials] = useState({ correo: '', contraseña: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const response = await AuthService.login(credentials);
            localStorage.setItem('token', response.access_token);
            localStorage.setItem('refresh_token', response.refresh_token);
            localStorage.setItem('user', JSON.stringify(response.user));
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(err.error || err.message || 'Credenciales inválidas. Usa super@sicif.com y admin123.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialLogin = (provider) => {
        alert(`Login con ${provider} aún no implementado.`);
    };

    const handleForgotPassword = (e) => {
        e.preventDefault();
        alert('Funcionalidad de recuperación de contraseña aún no implementada.');
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const containerVariants = {
        hidden: { opacity: 0, scale: 0.8 },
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

    const inputVariants = {
        hover: { scale: 1.03, transition: { duration: 0.2 } },
        focus: { scale: 1.03, boxShadow: '0 0 10px var(--primary)', transition: { duration: 0.2 } },
    };

    const buttonVariants = {
        hover: { scale: 1.05, rotate: 2, transition: { duration: 0.2, yoyo: Infinity } },
        tap: { scale: 0.95, rotate: 0, transition: { duration: 0.2 } },
    };

    const errorVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.3, type: 'spring', stiffness: 100, damping: 10 },
        },
    };

    return (
        <div className="login-page">
            <motion.div
                className="login-container"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <motion.h2
                    className="login-title"
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    custom={0}
                >
                    Iniciar Sesión
                </motion.h2>
                <motion.p
                    className="login-subtitle"
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    custom={1}
                >
                    Ingresa tus credenciales
                </motion.p>
                {error && (
                    <motion.p
                        className="error-message"
                        variants={errorVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {error}
                    </motion.p>
                )}
                <form onSubmit={handleSubmit}>
                    <motion.div className="form-group" variants={itemVariants} custom={2}>
                        <label htmlFor="correo">Correo Electrónico</label>
                        <div className="input-wrapper">
                            <i className="fas fa-envelope input-icon"></i>
                            <motion.input
                                type="email"
                                id="correo"
                                value={credentials.correo}
                                onChange={(e) => setCredentials({ ...credentials, correo: e.target.value })}
                                placeholder="Ingrese su correo"
                                required
                                disabled={isLoading}
                                variants={inputVariants}
                                whileHover="hover"
                                whileFocus="focus"
                            />
                        </div>
                    </motion.div>
                    <motion.div className="form-group" variants={itemVariants} custom={3}>
                        <label htmlFor="contraseña">Contraseña</label>
                        <div className="input-wrapper password-input">
                            <i className="fas fa-lock input-icon"></i>
                            <motion.input
                                type={showPassword ? 'text' : 'password'}
                                id="contraseña"
                                value={credentials.contraseña}
                                onChange={(e) => setCredentials({ ...credentials, contraseña: e.target.value })}
                                placeholder="Ingrese su contraseña"
                                required
                                disabled={isLoading}
                                variants={inputVariants}
                                whileHover="hover"
                                whileFocus="focus"
                            />
                            <i
                                className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} input-icon eye`}
                                onClick={togglePasswordVisibility}
                            ></i>
                        </div>
                    </motion.div>
                    <motion.button
                        type="submit"
                        className="btn-primary"
                        disabled={isLoading}
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                    >
                        {isLoading ? 'Iniciando...' : 'Iniciar Sesión'}
                    </motion.button>
                    <motion.a
                        href="#"
                        className="forgot-password"
                        onClick={handleForgotPassword}
                        variants={itemVariants}
                        initial="hidden"
                        animate="visible"
                        custom={4}
                    >
                        Olvidé mi contraseña
                    </motion.a>
                </form>
                <motion.div
                    className="or-divider"
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    custom={5}
                >
                    o
                </motion.div>
                <motion.div
                    className="social-buttons"
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    custom={6}
                >
                    <motion.button
                        className="social-button"
                        onClick={() => handleSocialLogin('Google')}
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                    >
                        <i className="fab fa-google"></i> Google
                    </motion.button>
                    <motion.button
                        className="social-button"
                        onClick={() => handleSocialLogin('GitHub')}
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                    >
                        <i className="fab fa-github"></i> GitHub
                    </motion.button>
                    <motion.button
                        className="social-button"
                        onClick={() => handleSocialLogin('Twitter')}
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                    >
                        <i className="fab fa-twitter"></i> Twitter
                    </motion.button>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default Login;