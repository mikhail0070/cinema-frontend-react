import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Movies() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    api.get('/movies/').then(r => setMovies(r.data));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>Афиша кинотеатра</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {movies.map(m => (
          <Link key={m.id} to={`/movies/${m.id}`} style={styles.card}>
            <h3>{m.title}</h3>
            <p><b>Жанр:</b> {m.genre}</p>
            <p><b>Длительность:</b> {m.duration} мин</p>
            <p>{m.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

const styles = {
  card: { padding: 16, background: '#fff', borderRadius: 8,
          boxShadow: '0 2px 6px rgba(0,0,0,0.08)', textDecoration: 'none', color: 'inherit' }
};