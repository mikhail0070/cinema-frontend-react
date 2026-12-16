import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    api.get(`/movies/${id}`).then(r => setMovie(r.data));
    api.get(`/sessions/?movie_id=${id}`).then(r => setSessions(r.data));
  }, [id]);

  if (!movie) return <div>Загрузка...</div>;

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <h1>{movie.title}</h1>
      <p><b>Жанр:</b> {movie.genre} | <b>Длительность:</b> {movie.duration} мин</p>
      <p>{movie.description}</p>
      <h2>Расписание показов</h2>
      {sessions.length === 0 && <p>Показов пока нет</p>}
      <ul>
        {sessions.map(s => (
          <li key={s.id} style={{ marginBottom: 8 }}>
            📅 {new Date(s.start_time).toLocaleString('ru-RU')} —
            зал «{s.hall?.name}» — {s.price} ₽
            {' '}
            <Link to={`/booking/${s.id}`}>Выбрать место</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}