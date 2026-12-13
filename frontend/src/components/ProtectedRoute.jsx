import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Bloquea rutas privadas: sin sesión redirige al inicio de sesión; con otro rol vuelve al panel
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="loading" role="status">Cargando…</p>;
  if (!user) return <Navigate to="/ingresar" replace state={{ from: location.pathname, reason: 'protected' }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/panel" replace />;
  return children;
}
