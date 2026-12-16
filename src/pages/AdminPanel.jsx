import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import Modal from '../components/Modal';

export default function AdminPanel() {
  const { user } = useAuth();
  const [tab, setTab] = useState('movies');
  const [movies, setMovies] = useState([]);
  const [halls, setHalls] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [toast, setToast] = useState(null);

  // Модалки добавления
  const [showMovieModal, setShowMovieModal] = useState(false);
  const [showHallModal, setShowHallModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);

  // Модалка подтверждения удаления
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Модалка редактирования фильма
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);

  // Формы
  const [movieForm, setMovieForm] = useState({ title: '', genre: '', duration: '', description: '' });
  const [hallForm, setHallForm] = useState({ name: '', capacity: '' });
  const [sessionForm, setSessionForm] = useState({ movie_id: '', hall_id: '', start_time: '', price: '' });
  const [userForm, setUserForm] = useState({ username: '', password: '', full_name: '', role: 'cashier' });

  useEffect(() => { loadData(); }, []);

  const loadData = () => {
    api.get('/movies/').then(r => setMovies(r.data));
    api.get('/halls/').then(r => setHalls(r.data));
    api.get('/sessions/').then(r => setSessions(r.data));
    api.get('/admin/users').then(r => setUsers(r.data)).catch(e => console.error(e));
    api.get('/admin/stats').then(r => setStats(r.data)).catch(e => console.error(e));
  };

  if (user?.role !== 'admin') return <div style={{ padding: 24 }}>Нет доступа</div>;

  // === ДОБАВЛЕНИЕ ===
  const handleAddMovie = async (e) => {
    e.preventDefault();
    try {
      await api.post('/movies/', {
        title: movieForm.title,
        genre: movieForm.genre,
        duration: parseInt(movieForm.duration),
        description: movieForm.description
      });
      setShowMovieModal(false);
      setMovieForm({ title: '', genre: '', duration: '', description: '' });
      loadData();
      setToast({ message: 'Фильм добавлен!', type: 'success' });
    } catch (error) {
      setToast({ message: error.response?.data?.detail || 'Ошибка', type: 'error' });
    }
  };

  const handleAddHall = async (e) => {
    e.preventDefault();
    try {
      await api.post('/halls/', {
        name: hallForm.name,
        capacity: parseInt(hallForm.capacity)
      });
      setShowHallModal(false);
      setHallForm({ name: '', capacity: '' });
      loadData();
      setToast({ message: 'Зал добавлен!', type: 'success' });
    } catch (error) {
      setToast({ message: error.response?.data?.detail || 'Ошибка', type: 'error' });
    }
  };

  const handleAddSession = async (e) => {
    e.preventDefault();
    const date = new Date(sessionForm.start_time);
    const hour = date.getHours();
    if (hour >= 2 && hour < 8) {
      setToast({ message: 'Сеансы могут начинаться только с 8:00 до 2:00 ночи', type: 'error' });
      return;
    }
    try {
      await api.post('/sessions/', {
        movie_id: parseInt(sessionForm.movie_id),
        hall_id: parseInt(sessionForm.hall_id),
        start_time: sessionForm.start_time,
        price: parseFloat(sessionForm.price)
      });
      setShowSessionModal(false);
      setSessionForm({ movie_id: '', hall_id: '', start_time: '', price: '' });
      loadData();
      setToast({ message: 'Сеанс создан!', type: 'success' });
    } catch (error) {
      setToast({ message: error.response?.data?.detail || 'Ошибка', type: 'error' });
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users',
        { username: userForm.username, password: userForm.password, full_name: userForm.full_name },
        { params: { role: userForm.role } }
      );
      setShowUserModal(false);
      setUserForm({ username: '', password: '', full_name: '', role: 'cashier' });
      loadData();
      setToast({ message: 'Пользователь создан!', type: 'success' });
    } catch (error) {
      setToast({ message: error.response?.data?.detail || 'Ошибка', type: 'error' });
    }
  };

  // === РЕДАКТИРОВАНИЕ ФИЛЬМА ===
  const openEditModal = (movie) => {
    setEditingMovie({ ...movie });
    setShowEditModal(true);
  };

  const handleUpdateMovie = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/movies/${editingMovie.id}`, {
        title: editingMovie.title,
        genre: editingMovie.genre,
        duration: parseInt(editingMovie.duration),
        description: editingMovie.description
      });
      setShowEditModal(false);
      setEditingMovie(null);
      loadData();
      setToast({ message: 'Фильм обновлён!', type: 'success' });
    } catch (error) {
      setToast({ message: error.response?.data?.detail || 'Ошибка обновления', type: 'error' });
    }
  };

  // === УДАЛЕНИЕ ЧЕРЕЗ МОДАЛКУ ===
  const askDeleteMovie = (id) => setConfirmDialog({
    message: 'Удалить этот фильм?',
    onConfirm: async () => {
      try {
        await api.delete(`/movies/${id}`);
        loadData();
        setToast({ message: 'Фильм удалён', type: 'success' });
      } catch { setToast({ message: 'Ошибка удаления', type: 'error' }); }
    }
  });

  const askDeleteHall = (id) => setConfirmDialog({
    message: 'Удалить этот зал?',
    onConfirm: async () => {
      try {
        await api.delete(`/halls/${id}`);
        loadData();
        setToast({ message: 'Зал удалён', type: 'success' });
      } catch { setToast({ message: 'Ошибка удаления', type: 'error' }); }
    }
  });

  const askDeleteSession = (id) => setConfirmDialog({
    message: 'Удалить этот сеанс?',
    onConfirm: async () => {
      try {
        await api.delete(`/sessions/${id}`);
        loadData();
        setToast({ message: 'Сеанс удалён', type: 'success' });
      } catch { setToast({ message: 'Ошибка удаления', type: 'error' }); }
    }
  });

  const askDeleteUser = (id, username) => setConfirmDialog({
    message: `Удалить пользователя "${username}"?`,
    onConfirm: async () => {
      try {
        await api.delete(`/admin/users/${id}`);
        loadData();
        setToast({ message: 'Пользователь удалён', type: 'success' });
      } catch (error) {
        setToast({ message: error.response?.data?.detail || 'Ошибка', type: 'error' });
      }
    }
  });

  return (
    <div style={{ padding: 24 }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Модалка подтверждения удаления */}
      {confirmDialog && (
        <Modal onClose={() => setConfirmDialog(null)} title="Подтверждение">
          <p style={{ fontSize: 16, marginBottom: 20 }}>{confirmDialog.message}</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => { confirmDialog.onConfirm(); setConfirmDialog(null); }}
              style={{ ...submitBtn, background: '#e94560' }}
            >
              Да, удалить
            </button>
            <button onClick={() => setConfirmDialog(null)} style={cancelBtn}>
              Отмена
            </button>
          </div>
        </Modal>
      )}

      {/* Модалка редактирования фильма */}
      {showEditModal && editingMovie && (
        <Modal onClose={() => setShowEditModal(false)} title="Редактировать фильм">
          <form onSubmit={handleUpdateMovie}>
            <input
              placeholder="Название"
              value={editingMovie.title}
              onChange={e => setEditingMovie({ ...editingMovie, title: e.target.value })}
              style={inputStyle}
              required
            />
            <input
              placeholder="Жанр"
              value={editingMovie.genre}
              onChange={e => setEditingMovie({ ...editingMovie, genre: e.target.value })}
              style={inputStyle}
            />
            <input
              placeholder="Длительность (мин)"
              type="number"
              value={editingMovie.duration}
              onChange={e => setEditingMovie({ ...editingMovie, duration: e.target.value })}
              style={inputStyle}
              required
            />
            <textarea
              placeholder="Описание"
              value={editingMovie.description}
              onChange={e => setEditingMovie({ ...editingMovie, description: e.target.value })}
              style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="submit" style={submitBtn}>Сохранить</button>
              <button type="button" onClick={() => setShowEditModal(false)} style={cancelBtn}>Отмена</button>
            </div>
          </form>
        </Modal>
      )}

      <h1>Админ-панель</h1>

      <div style={{ marginBottom: 24, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {['movies', 'halls', 'sessions', 'users', 'stats'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{
              padding: '10px 20px',
              background: tab === t ? '#1a1a2e' : '#fff',
              color: tab === t ? '#fff' : '#333',
              border: '2px solid #1a1a2e',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: tab === t ? 'bold' : 'normal',
              transition: 'all 0.2s'
            }}>
            {{ movies: '🎬 Фильмы', halls: '🏛️ Залы', sessions: '📅 Сеансы', users: '👥 Пользователи', stats: '📊 Статистика' }[t]}
          </button>
        ))}
      </div>

      {/* === ФИЛЬМЫ === */}
      {tab === 'movies' && (
        <div>
          <button onClick={() => setShowMovieModal(true)} style={addBtn}>+ Добавить фильм</button>
          <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
            {movies.map(m => (
              <div key={m.id} style={itemCard}>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 16 }}>ID {m.id}: {m.title}</strong>
                  <div style={{ color: '#666', marginTop: 4 }}>Жанр: {m.genre || '—'} | Длительность: {m.duration} мин</div>
                  {m.description && <div style={{ color: '#888', marginTop: 4, fontSize: 13 }}>{m.description}</div>}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => openEditModal(m)} style={editBtn}>✏️</button>
                  <button onClick={() => askDeleteMovie(m.id)} style={deleteBtn}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === ЗАЛЫ === */}
      {tab === 'halls' && (
        <div>
          <button onClick={() => setShowHallModal(true)} style={addBtn}>+ Добавить зал</button>
          <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
            {halls.map(h => (
              <div key={h.id} style={itemCard}>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 16 }}>ID {h.id}: {h.name}</strong>
                  <div style={{ color: '#666', marginTop: 4 }}>Вместимость: {h.capacity} мест</div>
                </div>
                <button onClick={() => askDeleteHall(h.id)} style={deleteBtn}>🗑️ Удалить</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === СЕАНСЫ === */}
      {tab === 'sessions' && (
        <div>
          <button onClick={() => setShowSessionModal(true)} style={addBtn}>+ Добавить сеанс</button>
          <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
            {sessions.map(s => (
              <div key={s.id} style={itemCard}>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 16 }}>ID {s.id}: {s.movie?.title || 'Неизвестный фильм'}</strong>
                  <div style={{ color: '#666', marginTop: 4 }}>
                    Фильм ID: {s.movie_id} | Зал ID {s.hall_id}: {s.hall?.name || 'Неизвестный зал'} |
                    {' '}{new Date(s.start_time).toLocaleString('ru-RU')} | {s.price} ₽
                  </div>
                </div>
                <button onClick={() => askDeleteSession(s.id)} style={deleteBtn}>🗑️ Удалить</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === ПОЛЬЗОВАТЕЛИ === */}
      {tab === 'users' && (
        <div>
          <button onClick={() => setShowUserModal(true)} style={addBtn}>+ Добавить пользователя</button>
          <div style={{ marginTop: 16 }}>
            {users.map(u => (
              <div key={u.id} style={itemCard}>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 16 }}>ID {u.id}: {u.username}</strong>
                  <div style={{ color: '#666', marginTop: 4 }}>Роль: {u.role} | Имя: {u.full_name || '—'}</div>
                </div>
                {u.username !== 'admin' && u.username !== 'cashier' && (
                  <button onClick={() => askDeleteUser(u.id, u.username)} style={deleteBtn}>🗑️ Удалить</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === СТАТИСТИКА === */}
      {tab === 'stats' && stats && (
        <div>
          <h2>📊 Статистика за сегодня</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
            <div style={{ padding: 20, background: '#4caf50', color: '#fff', borderRadius: 12 }}>
              <div style={{ fontSize: 14, opacity: 0.9 }}>Выручка</div>
              <div style={{ fontSize: 32, fontWeight: 'bold' }}>{stats.today_revenue} ₽</div>
            </div>
            <div style={{ padding: 20, background: '#2196f3', color: '#fff', borderRadius: 12 }}>
              <div style={{ fontSize: 14, opacity: 0.9 }}>Продано билетов</div>
              <div style={{ fontSize: 32, fontWeight: 'bold' }}>{stats.today_tickets}</div>
            </div>
          </div>

          <h3>🎬 Топ фильмов</h3>
          {stats.top_movies.length === 0 ? (
            <p style={{ color: '#999' }}>Пока нет продаж</p>
          ) : (
            <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
              {stats.top_movies.map((m, i) => (
                <div key={i} style={{ padding: 16, background: '#fff', borderRadius: 8, boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
                  <strong>#{i + 1} {m.title}</strong>
                  <div style={{ color: '#666', marginTop: 4 }}>Продано: {m.tickets_sold} билетов | Выручка: {m.revenue} ₽</div>
                </div>
              ))}
            </div>
          )}

          <h3>🏛️ Загрузка залов</h3>
          {stats.halls_load.length === 0 ? (
            <p style={{ color: '#999' }}>Нет данных по залам</p>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {stats.halls_load.map((h, i) => (
                <div key={i} style={{ padding: 16, background: '#fff', borderRadius: 8, boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
                  <strong>{h.hall}</strong>
                  <div style={{ marginTop: 8 }}>
                    <div style={{ background: '#eee', borderRadius: 10, height: 20, overflow: 'hidden' }}>
                      <div style={{
                        width: `${h.occupancy_percent}%`,
                        background: h.occupancy_percent > 80 ? '#e94560' : h.occupancy_percent > 50 ? '#ff9800' : '#4caf50',
                        height: '100%',
                        transition: 'width 0.3s'
                      }}></div>
                    </div>
                    <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                      {h.sold_seats} из {h.total_seats} мест ({h.occupancy_percent}%)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* === МОДАЛКИ ДОБАВЛЕНИЯ === */}
      {showMovieModal && (
        <Modal onClose={() => setShowMovieModal(false)} title="Добавить фильм">
          <form onSubmit={handleAddMovie}>
            <input placeholder="Название" value={movieForm.title} onChange={e => setMovieForm({ ...movieForm, title: e.target.value })} style={inputStyle} required />
            <input placeholder="Жанр" value={movieForm.genre} onChange={e => setMovieForm({ ...movieForm, genre: e.target.value })} style={inputStyle} />
            <input placeholder="Длительность (мин)" type="number" value={movieForm.duration} onChange={e => setMovieForm({ ...movieForm, duration: e.target.value })} style={inputStyle} required />
            <textarea placeholder="Описание" value={movieForm.description} onChange={e => setMovieForm({ ...movieForm, description: e.target.value })} style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="submit" style={submitBtn}>Создать</button>
              <button type="button" onClick={() => setShowMovieModal(false)} style={cancelBtn}>Отмена</button>
            </div>
          </form>
        </Modal>
      )}

      {showHallModal && (
        <Modal onClose={() => setShowHallModal(false)} title="Добавить зал">
          <form onSubmit={handleAddHall}>
            <input placeholder="Название зала" value={hallForm.name} onChange={e => setHallForm({ ...hallForm, name: e.target.value })} style={inputStyle} required />
            <input placeholder="Количество мест" type="number" value={hallForm.capacity} onChange={e => setHallForm({ ...hallForm, capacity: e.target.value })} style={inputStyle} required />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="submit" style={submitBtn}>Создать</button>
              <button type="button" onClick={() => setShowHallModal(false)} style={cancelBtn}>Отмена</button>
            </div>
          </form>
        </Modal>
      )}

      {showSessionModal && (
        <Modal onClose={() => setShowSessionModal(false)} title="Добавить сеанс">
          <p style={{ fontSize: 12, color: '#e94560', marginBottom: 12 }}>⚠️ Сеансы могут начинаться только с 8:00 до 2:00 ночи</p>
          <form onSubmit={handleAddSession}>
            <select value={sessionForm.movie_id} onChange={e => setSessionForm({ ...sessionForm, movie_id: e.target.value })} style={inputStyle} required>
              <option value="">Выберите фильм</option>
              {movies.map(m => <option key={m.id} value={m.id}>ID {m.id}: {m.title} ({m.duration} мин)</option>)}
            </select>
            <select value={sessionForm.hall_id} onChange={e => setSessionForm({ ...sessionForm, hall_id: e.target.value })} style={inputStyle} required>
              <option value="">Выберите зал</option>
              {halls.map(h => <option key={h.id} value={h.id}>ID {h.id}: {h.name} ({h.capacity} мест)</option>)}
            </select>
            <input placeholder="Дата и время" type="datetime-local" value={sessionForm.start_time} onChange={e => setSessionForm({ ...sessionForm, start_time: e.target.value })} style={inputStyle} required />
            <input placeholder="Цена билета" type="number" step="0.01" value={sessionForm.price} onChange={e => setSessionForm({ ...sessionForm, price: e.target.value })} style={inputStyle} required />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="submit" style={submitBtn}>Создать</button>
              <button type="button" onClick={() => setShowSessionModal(false)} style={cancelBtn}>Отмена</button>
            </div>
          </form>
        </Modal>
      )}

      {showUserModal && (
        <Modal onClose={() => setShowUserModal(false)} title="Добавить пользователя">
          <form onSubmit={handleAddUser}>
            <input placeholder="Логин" value={userForm.username} onChange={e => setUserForm({ ...userForm, username: e.target.value })} style={inputStyle} required />
            <input placeholder="Пароль" type="password" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} style={inputStyle} required />
            <input placeholder="ФИО" value={userForm.full_name} onChange={e => setUserForm({ ...userForm, full_name: e.target.value })} style={inputStyle} />
            <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })} style={inputStyle}>
              <option value="cashier">Кассир</option>
              <option value="admin">Администратор</option>
              <option value="visitor">Посетитель</option>
            </select>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="submit" style={submitBtn}>Создать</button>
              <button type="button" onClick={() => setShowUserModal(false)} style={cancelBtn}>Отмена</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// === СТИЛИ ===
const inputStyle = {
  width: '100%', padding: '10px 12px', marginBottom: 12, border: '2px solid #ddd',
  borderRadius: 6, fontSize: 14, boxSizing: 'border-box', outline: 'none'
};

const addBtn = {
  padding: '12px 24px', background: '#4caf50', color: '#fff', border: 'none',
  borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 'bold',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
};

const editBtn = {
  padding: '8px 12px', background: '#fff', color: '#2196f3',
  border: '2px solid #2196f3', borderRadius: 6, cursor: 'pointer',
  fontSize: 14, transition: 'all 0.2s'
};

const deleteBtn = {
  padding: '8px 16px', background: '#fff', color: '#e94560',
  border: '2px solid #e94560', borderRadius: 6, cursor: 'pointer',
  fontSize: 13, fontWeight: 'bold', transition: 'all 0.2s'
};

const submitBtn = {
  flex: 1, padding: '12px', background: '#4caf50', color: '#fff',
  border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 'bold'
};

const cancelBtn = {
  flex: 1, padding: '12px', background: '#f5f5f5', color: '#666',
  border: '2px solid #ddd', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 'bold'
};

const itemCard = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  padding: 16, background: '#fff', borderRadius: 8,
  boxShadow: '0 2px 6px rgba(0,0,0,0.08)', border: '1px solid #eee'
};