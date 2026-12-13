import { Route, Routes } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Account from './pages/Account.jsx';
import Privacy from './pages/Privacy.jsx';
import Terms from './pages/Terms.jsx';
import ArtistProfile from './pages/ArtistProfile.jsx';
import ProfileEdit from './pages/ProfileEdit.jsx';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Navbar />
      <main id="contenido" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/ingresar" element={<Login />} />
          <Route path="/panel" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/cuenta" element={<ProtectedRoute><Account /></ProtectedRoute>} />
          <Route path="/privacidad" element={<Privacy />} />
          <Route path="/terminos" element={<Terms />} />
          <Route path="/panel/perfil" element={<ProtectedRoute roles={['artist']}><ProfileEdit /></ProtectedRoute>} />
          <Route path="/artistas/:id" element={<ArtistProfile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
