import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Booking() {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const [seats, setSeats] = useState([]);
  const [session, setSession] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get(`/sessions/${sessionId}/seats`).then(r => setSeats(r.data));
    api.get(`/sessions/`).then(r => {
      const s = r.data.find(x => x.id === Number(sessionId));
      setSession(s);
    });
  }, [sessionId]);

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <h1>Выбор места</h1>
      {session && <p>Сеанс: {new Date(session.start_time).toLocaleString('ru-RU')} — {session.price} ₽</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 36px)', gap: 6, margin: '20px 0' }}>
        {seats.sort((a,b)=>a.seat_number-b.seat_number).map(s => (
          <button key={s.id}
            onClick={() => s.status === 'free' && setSelected(s.seat_number)}
            disabled={s.status !== 'free'}
            style={{
              width: 36, height: 36, borderRadius: 4, cursor: s.status === 'free' ? 'pointer' : 'not-allowed',
              background: selected === s.seat_number ? '#ffd54f' : s.status === 'free' ? '#4caf50' : '#999',
              color: '#fff', border: 'none', fontSize: 12
            }}>
            {s.seat_number}
          </button>
        ))}
      </div>
      <p>🟢 свободно &nbsp; 🟡 выбрано &nbsp; ⚫ занято</p>

      {selected && (
        <div style={{ 
          padding: 16, 
          background: '#fff3cd', 
          borderRadius: 8, 
          border: '2px solid #ffc107',
          marginTop: 16 
        }}>
          <strong>✅ Вы выбрали место {selected}</strong>
          <p style={{ marginTop: 8, marginBottom: 0 }}>
            Для покупки билета обратитесь к кассиру.
          </p>
        </div>
      )}

      {user?.role !== 'visitor' && (
        <p style={{ color: '#999', marginTop: 16, fontSize: 14 }}>
          Посетители не могут покупать билеты самостоятельно. Обратитесь к кассиру.
        </p>
      )}
    </div>
  );
}