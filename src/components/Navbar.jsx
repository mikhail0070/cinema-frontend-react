import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const handleLogout = () => { logout(); nav('/'); };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>🎬 КиноТеатр</Link>
      <div style={styles.links}>
        <Link to="/movies" style={styles.link}>Афиша</Link>
        {user && user.role === 'visitor' && <Link to="/my-bookings" style={styles.link}>Мои билеты</Link>}
        {user && user.role === 'cashier' && <Link to="/cashier" style={styles.link}>Касса</Link>}
        {user && user.role === 'admin' && <Link to="/admin" style={styles.link}>Админ-панель</Link>}
        {!user ? (
          <>
            <Link to="/login" style={styles.link}>Вход</Link>
            <Link to="/register" style={styles.link}>Регистрация</Link>
          </>
        ) : (
          <>
            <span style={styles.userInfo}>
              {user.full_name || user.username}
              <span style={styles.roleBadge}>{user.role}</span>
            </span>
            <button onClick={handleLogout} style={styles.logoutBtn}>Выход</button>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 32px',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    color: '#fff',
    boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
    position: 'sticky',
    top: 0,
    zIndex: 100
  },
  brand: {
    color: '#ffd54f',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: 22,
    letterSpacing: 0.5
  },
  links: {
    display: 'flex',
    gap: 8,
    alignItems: 'center'
  },
  link: {
    color: '#fff',
    textDecoration: 'none',
    padding: '8px 14px',
    borderRadius: 6,
    fontSize: 14,
    transition: 'background 0.2s, color 0.2s'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 14px',
    fontSize: 14,
    color: '#ffd54f'
  },
  roleBadge: {
    background: 'rgba(255, 213, 79, 0.2)',
    color: '#ffd54f',
    padding: '2px 8px',
    borderRadius: 10,
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  logoutBtn: {
    padding: '8px 16px',
    background: '#e94560',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 'bold',
    transition: 'background 0.2s'
  }
};