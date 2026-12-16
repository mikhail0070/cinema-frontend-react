import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

export default function Register() {
  const [form, setForm] = useState({ username: '', password: '', full_name: '' });
  const [toast, setToast] = useState(null);
  const { register } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form.username, form.password, form.full_name);
      setToast({ message: 'Регистрация успешна! Войдите в систему.', type: 'success' });
      setTimeout(() => nav('/login'), 1500);
    } catch (e) {
      setToast({ message: e.response?.data?.detail || 'Ошибка регистрации', type: 'error' });
    }
  };

  return (
    <div style={styles.wrap}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <h2>Регистрация посетителя</h2>
      <form onSubmit={submit} style={styles.form}>
        <input placeholder="ФИО" value={form.full_name}
               onChange={e => setForm({ ...form, full_name: e.target.value })} 
               style={styles.input} />
        <input placeholder="Логин" value={form.username}
               onChange={e => setForm({ ...form, username: e.target.value })} required 
               style={styles.input} />
        <input type="password" placeholder="Пароль" value={form.password}
               onChange={e => setForm({ ...form, password: e.target.value })} required 
               style={styles.input} />
        <button type="submit" style={styles.btn}>Зарегистрироваться</button>
        <p style={{ textAlign: 'center', marginTop: 16 }}>Уже есть аккаунт? <Link to="/login">Войти</Link></p>
      </form>
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 400, margin: '40px auto', padding: 24, background: '#fff',
          borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: '10px 12px', borderRadius: 6, border: '2px solid #ddd', fontSize: 14 },
  btn: { padding: '12px', background: '#4caf50', color: '#fff', border: 'none',
         borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 'bold' }
};