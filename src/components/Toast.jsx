import { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? '#4caf50' : type === 'error' ? '#e94560' : '#ff9800';

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,       // <-- Было top: 20, стало bottom: 24
      right: 24,        // <-- Осталось справа
      background: bgColor,
      color: '#fff',
      padding: '14px 24px',
      borderRadius: 10,
      boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
      zIndex: 2000,
      fontSize: 14,
      fontWeight: 500,
      animation: 'slideInUp 0.3s ease'
    }}>
      {message}
    </div>
  );
}