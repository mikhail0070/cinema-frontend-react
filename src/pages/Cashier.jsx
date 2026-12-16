import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import Modal from '../components/Modal';

export default function Cashier() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  
  // Состояния для ОСНОВНОГО поиска (сверху страницы)
  const [searchQuery, setSearchQuery] = useState('');
  const [foundVisitors, setFoundVisitors] = useState([]);
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  const [visitorBookings, setVisitorBookings] = useState([]);
  
  // Состояния для поиска ВНУТРИ МОДАЛКИ (отдельные!)
  const [modalSearchQuery, setModalSearchQuery] = useState('');
  const [modalFoundVisitors, setModalFoundVisitors] = useState([]);
  const [modalSelectedVisitor, setModalSelectedVisitor] = useState(null);
  
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get('/sessions/').then(r => setSessions(r.data));
  }, []);

  // Поиск для ОСНОВНОГО блока
  const searchVisitors = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) { 
      setFoundVisitors([]); 
      setSelectedVisitor(null);
      setVisitorBookings([]);
      return; 
    }
    
    try {
      const res = await api.get('/admin/visitors');
      const visitors = res.data.filter(u => 
        u.username.toLowerCase().includes(query.toLowerCase()) || 
        u.full_name?.toLowerCase().includes(query.toLowerCase())
      );
      setFoundVisitors(visitors);
    } catch (e) {
      setToast({ message: 'Ошибка поиска', type: 'error' });
    }
  };

  // Поиск для МОДАЛКИ (отдельная функция!)
  const searchVisitorsInModal = async (query) => {
    setModalSearchQuery(query);
    if (!query.trim()) { 
      setModalFoundVisitors([]); 
      return; 
    }
    
    try {
      const res = await api.get('/admin/visitors');
      const visitors = res.data.filter(u => 
        u.username.toLowerCase().includes(query.toLowerCase()) || 
        u.full_name?.toLowerCase().includes(query.toLowerCase())
      );
      setModalFoundVisitors(visitors);
    } catch (e) {
      setToast({ message: 'Ошибка поиска', type: 'error' });
    }
  };

  const selectVisitor = async (visitor) => {
    setSelectedVisitor(visitor);
    setFoundVisitors([]);
    setSearchQuery(visitor.full_name || visitor.username);
    
    try {
      const res = await api.get(`/bookings/visitor/${visitor.id}`);
      setVisitorBookings(res.data);
    } catch (e) {
      setVisitorBookings([]);
    }
  };

  const openSaleModal = (session) => {
    setSelectedSession(session);
    setModalSelectedVisitor(null);
    setModalSearchQuery('');
    setModalFoundVisitors([]);
    setSelectedSeat(null);
    setShowSaleModal(true);
    
    api.get(`/sessions/${session.id}/seats`).then(r => setSeats(r.data));
  };

  const sellTicket = async () => {
    // Используем modalSelectedVisitor вместо selectedVisitor
    if (!modalSelectedVisitor) {
      setToast({ message: 'Выберите посетителя', type: 'error' });
      return;
    }
    if (!selectedSeat) {
      setToast({ message: 'Выберите место', type: 'error' });
      return;
    }

    try {
      await api.post('/bookings/', {
        session_id: selectedSession.id,
        seat_number: selectedSeat,
        visitor_id: modalSelectedVisitor.id
      });
      setToast({ message: 'Билет успешно продан!', type: 'success' });
      setShowSaleModal(false);
      
      const res = await api.get(`/sessions/${selectedSession.id}/seats`);
      setSeats(res.data);
    } catch (e) {
      setToast({ message: e.response?.data?.detail || 'Ошибка продажи', type: 'error' });
    }
  };

  if (user?.role !== 'cashier') return <div style={{ padding: 24 }}>Нет доступа</div>;

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto', boxSizing: 'border-box' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <h1>💰 Рабочее место кассира</h1>

      {/* Блок поиска посетителя */}
      <div style={{ background: '#fff', padding: 20, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: 24 }}>
        <h3 style={{ marginTop: 0 }}>🔍 Найти посетителя и проверить его билеты</h3>
        <input 
          placeholder="Введите ФИО или логин..."
          value={searchQuery}
          onChange={e => searchVisitors(e.target.value)}
          style={{ width: '100%', padding: '10px 12px', borderRadius: 6, border: '2px solid #ddd', boxSizing: 'border-box' }}
        />
        
        {foundVisitors.length > 0 && (
          <div style={{ maxHeight: 150, overflowY: 'auto', border: '1px solid #eee', borderRadius: 6, marginTop: 8 }}>
            {foundVisitors.map(v => (
              <div key={v.id} onClick={() => selectVisitor(v)} style={{
                padding: '10px 12px', cursor: 'pointer',
                background: selectedVisitor?.id === v.id ? '#e3f2fd' : 'transparent',
                borderBottom: '1px solid #eee'
              }}>
                <strong>{v.full_name || v.username}</strong> <span style={{color:'#999'}}>(@{v.username})</span>
              </div>
            ))}
          </div>
        )}

        {selectedVisitor && (
          <div style={{ marginTop: 16 }}>
            <div style={{ padding: '12px', background: '#e3f2fd', borderRadius: 8, marginBottom: 12 }}>
              ✅ <strong>{selectedVisitor.full_name || selectedVisitor.username}</strong> (ID: {selectedVisitor.id})
            </div>
            
            <h4 style={{ marginBottom: 8 }}>Купленные билеты:</h4>
            {visitorBookings.length === 0 ? (
              <p style={{ color: '#999', margin: 0 }}>Нет активных билетов</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {visitorBookings.map(b => (
                  <div key={b.id} style={{ padding: 12, background: '#f5f5f5', borderRadius: 6, borderLeft: '4px solid #4caf50' }}>
                    <strong>🎬 {b.movie}</strong>
                    <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
                      📅 {new Date(b.start_time).toLocaleString('ru-RU')} | 💺 Место {b.seat} | 💰 {b.price} ₽
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Список сеансов */}
      <h3>🎟️ Продать билет</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {sessions.map(s => (
          <div key={s.id} style={{ background: '#fff', padding: 16, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderLeft: '4px solid #e94560' }}>
            <strong style={{ fontSize: 16 }}>{s.movie?.title}</strong>
            <div style={{ color: '#666', margin: '8px 0', fontSize: 14 }}>
              📅 {new Date(s.start_time).toLocaleString('ru-RU')}<br/>
              🏛️ {s.hall?.name} | 💰 {s.price} ₽
            </div>
            <button onClick={() => openSaleModal(s)} style={{
              width: '100%', padding: '10px', background: '#e94560', color: '#fff',
              border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 'bold'
            }}>Продать билет</button>
          </div>
        ))}
      </div>

      {/* Модальное окно продажи */}
      {showSaleModal && selectedSession && (
        <Modal onClose={() => setShowSaleModal(false)} title={`Продажа: ${selectedSession.movie?.title}`}>
          <p style={{ color: '#666', marginTop: 0, marginBottom: 16 }}>
            📅 {new Date(selectedSession.start_time).toLocaleString('ru-RU')} | 🏛️ {selectedSession.hall?.name}
          </p>

          {/* Выбор посетителя ВНУТРИ МОДАЛКИ (использует отдельные состояния!) */}
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: 8 }}>Посетитель:</label>
          <input 
            placeholder="Поиск по ФИО или логину..." 
            value={modalSearchQuery} 
            onChange={e => searchVisitorsInModal(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 6, border: '2px solid #ddd', boxSizing: 'border-box', marginBottom: 8 }} 
          />
          
          {modalFoundVisitors.length > 0 && (
            <div style={{ maxHeight: 120, overflowY: 'auto', border: '1px solid #eee', borderRadius: 6, marginBottom: 16 }}>
              {modalFoundVisitors.map(v => (
                <div key={v.id} onClick={() => { setModalSelectedVisitor(v); setModalFoundVisitors([]); setModalSearchQuery(v.full_name || v.username); }}
                     style={{ padding: '8px 12px', cursor: 'pointer', background: modalSelectedVisitor?.id === v.id ? '#e8f5e9' : 'transparent', borderBottom: '1px solid #eee' }}>
                  {v.full_name || v.username}
                </div>
              ))}
            </div>
          )}
          {modalSelectedVisitor && (
            <div style={{ padding: '8px 12px', background: '#e8f5e9', borderRadius: 6, marginBottom: 16 }}>
              ✅ {modalSelectedVisitor.full_name || modalSelectedVisitor.username}
            </div>
          )}

          {/* Карта мест */}
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: 8 }}>Места в зале:</label>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(32px, 1fr))', 
            gap: 6, 
            marginBottom: 8,
            padding: 12,
            background: '#f9f9f9',
            borderRadius: 8
          }}>
            {seats.sort((a,b) => a.seat_number - b.seat_number).map(s => (
              <button 
                key={s.id}
                onClick={() => s.status === 'free' && setSelectedSeat(s.seat_number)}
                disabled={s.status !== 'free'}
                title={s.status === 'sold' && s.visitor_name ? `Занято: ${s.visitor_name}` : `Место ${s.seat_number}`}
                style={{
                  width: '100%', 
                  aspectRatio: '1', 
                  borderRadius: 4,
                  cursor: s.status === 'free' ? 'pointer' : 'not-allowed',
                  background: selectedSeat === s.seat_number ? '#ffd54f' : s.status === 'free' ? '#4caf50' : '#e94560',
                  color: '#fff', 
                  border: 'none', 
                  fontSize: 12, 
                  fontWeight: 'bold'
                }}>
                {s.seat_number}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 12, color: '#666', marginBottom: 16 }}>
            🟢 Свободно &nbsp; 🔴 Занято (наведите курсор, чтобы увидеть имя) &nbsp; 🟡 Выбрано
          </p>

          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={sellTicket} style={{ flex: 1, padding: '12px', background: '#4caf50', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 'bold' }}>
              Продать
            </button>
            <button onClick={() => setShowSaleModal(false)} style={{ flex: 1, padding: '12px', background: '#f5f5f5', color: '#666', border: '2px solid #ddd', borderRadius: 6, cursor: 'pointer', fontWeight: 'bold' }}>
              Отмена
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}