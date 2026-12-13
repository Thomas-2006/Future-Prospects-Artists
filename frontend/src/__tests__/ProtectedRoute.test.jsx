import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthContext } from '../context/AuthContext.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

function renderAt(path, auth, roles) {
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/ingresar" element={<p>pantalla de ingreso</p>} />
          <Route path="/panel" element={<p>panel</p>} />
          <Route path="/privado" element={<ProtectedRoute roles={roles}><p>contenido privado</p></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('FPA-9 · Rutas protegidas', () => {
  it('muestra un aviso de carga mientras se verifica la sesión', () => {
    renderAt('/privado', { user: null, loading: true });
    expect(screen.getByRole('status')).toHaveTextContent(/cargando/i);
  });
  it('sin sesión redirige al inicio de sesión', () => {
    renderAt('/privado', { user: null, loading: false });
    expect(screen.getByText('pantalla de ingreso')).toBeInTheDocument();
  });
  it('con sesión muestra el contenido', () => {
    renderAt('/privado', { user: { role: 'buyer' }, loading: false });
    expect(screen.getByText('contenido privado')).toBeInTheDocument();
  });
  it('con un rol no permitido vuelve al panel', () => {
    renderAt('/privado', { user: { role: 'buyer' }, loading: false }, ['artist']);
    expect(screen.getByText('panel')).toBeInTheDocument();
  });
  it('con el rol permitido muestra el contenido', () => {
    renderAt('/privado', { user: { role: 'artist' }, loading: false }, ['artist']);
    expect(screen.getByText('contenido privado')).toBeInTheDocument();
  });
});
