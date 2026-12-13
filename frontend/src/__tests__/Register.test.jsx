import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api/index.js', () => ({ authApi: { register: vi.fn() } }));
import { authApi } from '../api/index.js';
import Register from '../pages/Register.jsx';

function setup() {
  render(
    <MemoryRouter initialEntries={['/registro']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/registro" element={<Register />} />
        <Route path="/ingresar" element={<p>pantalla de ingreso</p>} />
      </Routes>
    </MemoryRouter>
  );
  return userEvent.setup();
}

describe('FPA-8 · Formulario de registro', () => {
  beforeEach(() => vi.clearAllMocks());

  it('muestra errores y no llama a la API si faltan datos', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }));
    expect(await screen.findByText(/ingresa tu nombre completo/i)).toBeInTheDocument();
    expect(screen.getByText(/elige si eres artista o comprador/i)).toBeInTheDocument();
    expect(screen.getByText(/debes aceptar los términos/i)).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('envía los datos, incluido el consentimiento, y redirige al inicio de sesión', async () => {
    authApi.register.mockResolvedValue({ user: {} });
    const user = setup();
    await user.click(screen.getByLabelText(/soy artista/i));
    await user.type(screen.getByLabelText(/nombre completo/i), 'Camila Andrade');
    await user.type(screen.getByLabelText(/correo electrónico/i), 'camila@example.com');
    await user.type(screen.getByLabelText(/^contraseña/i), 'Pintura2026');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }));
    await waitFor(() => expect(authApi.register).toHaveBeenCalledWith({
      name: 'Camila Andrade', email: 'camila@example.com', password: 'Pintura2026', role: 'artist', acceptTerms: true,
    }));
    expect(await screen.findByText('pantalla de ingreso')).toBeInTheDocument();
  });

  it('muestra el error del servidor (correo repetido) junto al campo', async () => {
    const err = Object.assign(new Error('Ese correo ya está registrado'), { errors: { email: 'Ese correo ya está registrado' } });
    authApi.register.mockRejectedValue(err);
    const user = setup();
    await user.click(screen.getByLabelText(/soy comprador/i));
    await user.type(screen.getByLabelText(/nombre completo/i), 'Luis Perez');
    await user.type(screen.getByLabelText(/correo electrónico/i), 'luis@example.com');
    await user.type(screen.getByLabelText(/^contraseña/i), 'Pintura2026');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }));
    expect(await screen.findByText('Ese correo ya está registrado')).toBeInTheDocument();
  });
});
