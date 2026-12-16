import { useEffect, useState } from 'react';
import api from '../api';
import Toast from '../components/Toast';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get('/bookings/my')
      .then(r => setBookings(r.data))
      .catch(e => setToast({ message: 'Не удалось загрузить билеты', type: 'error' }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 24 }}>Загрузка...</div>;

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <h1>Мои билеты</h1>
      
      {bookings.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: 48, 
          background: '#fff', 
          borderRadius: 12, 
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)' 
        }}>
          <p style={{ fontSize: 48, margin: 0 }}>🎟️</p>
          <p style={{ color: '#999', marginTop: 16 }}>У вас пока нет купленных билетов</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {bookings.map(b => (
            <div key={b.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 20,
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              borderLeft: '4px solid #e94560'
            }}>
              <div>
                <strong style={{ fontSize: 18 }}>{b.movie}</strong>
                <div style={{ color: '#666', marginTop: 4 }}>
                  📅 {new Date(b.start_time).toLocaleString('ru-RU')}<br/>
                  🏛️ Зал: {b.hall} | 💺 Место: {b.seat}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#e94560' }}>{b.price} ₽</div>
                <div style={{ 
                  marginTop: 4, 
                  padding: '4px 12px', 
                  borderRadius: 20, 
                  background: b.status === 'sold' ? '#e8f5e9' : '#ffebee',
                  color: b.status === 'sold' ? '#2e7d32' : '#c62828',
                  fontSize: 12,
                  fontWeight: 'bold'
                }}>
                  {b.status === 'sold' ? '✅ Продан' : '❌ Отменён'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}