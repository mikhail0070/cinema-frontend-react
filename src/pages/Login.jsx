import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(username, password);
      if (user.role === 'admin') nav('/admin');
      else if (user.role === 'cashier') nav('/cashier');
      else nav('/movies');
    } catch (e) {
      setErr(e.response?.data?.detail || 'Ошибка входа');
    }
  };

  return (
    <div style={styles.wrap}>
      {err && <Toast message={err} type="error" onClose={() => setErr('')} />}
      <h2>Вход</h2>
      <form onSubmit={submit} style={styles.form}>
        <input placeholder="Логин" value={username} onChange={e => setUsername(e.target.value)} required 
               style={styles.input} />
        <input type="password" placeholder="Пароль" value={password}
               onChange={e => setPassword(e.target.value)} required 
               style={styles.input} />
        <button type="submit" style={styles.btn}>Войти</button>
        <p style={{ textAlign: 'center', marginTop: 16 }}>Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>
      </form>
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 400, margin: '40px auto', padding: 24, background: '#fff',
          borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: '10px 12px', borderRadius: 6, border: '2px solid #ddd', fontSize: 14 },
  btn: { padding: '12px', background: '#e94560', color: '#fff', border: 'none',
         borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 'bold' }
};