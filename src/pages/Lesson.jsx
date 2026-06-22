import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

function Lesson() {
  const { title } = useParams();

  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLesson();
  }, [title]);

  async function getLesson() {
    setLoading(true);
    const lessonTitle = decodeURIComponent(title);

    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('title', lessonTitle)
      .single();

    if (error) {
      console.error('Ошибка при загрузке урока:', error);
      setLoading(false);
      return;
    }

    setLesson(data);
    setLoading(false);
  }

  // --- AQLLI MATN TAHLILCHISI (SMART PARSER) ---
  const renderSmartContent = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    
    return lines.map((line, i) => {
      const trimmed = line.trim();
      
      // Bo'sh qatorlar uchun joy
      if (!trimmed) return <div key={i} style={{ height: '15px' }}></div>;

      // 1. KATTA HARFLAR BILAN YOZILGAN MATN -> Kichik Sarlavha
      if (trimmed === trimmed.toUpperCase() && trimmed.length > 3 && trimmed.length < 60) {
        return (
          <h3 key={i} style={{ color: '#0f172a', marginTop: '30px', marginBottom: '15px', fontSize: '20px', letterSpacing: '1px' }}>
            {trimmed}
          </h3>
        );
      }

      // 2. Ikki nuqta bilan tugaydigan qatorlar (Masalan: "Примеры:") -> Ajratilgan Sarlavha
      if (trimmed.endsWith(':')) {
        return (
          <h4 key={i} style={{ color: '#3b82f6', marginTop: '25px', marginBottom: '15px', fontSize: '18px', fontWeight: '700' }}>
            {trimmed}
          </h4>
        );
      }

      // 3. QOIDALAR VA TA'RIFLAR (Tire "—" yoki "-" ishtirok etgan qatorlar) -> Ajratilgan Blok
      if (trimmed.includes(' — ') || trimmed.includes(' - ')) {
        const separator = trimmed.includes(' — ') ? ' — ' : ' - ';
        const [term, ...rest] = trimmed.split(separator);
        
        // Agar atama juda uzun bo'lmasa, uni qoida bloki qilamiz
        if (term.length < 50) { 
          return (
            <div 
              key={i} 
              style={{ 
                background: '#f8fafc', 
                padding: '20px 25px', 
                borderRadius: '16px', 
                borderLeft: '5px solid #3b82f6', 
                margin: '25px 0', 
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' 
              }}
            >
              <strong style={{ color: '#0f172a', fontSize: '18px' }}>{term}</strong> 
              <span style={{ color: '#3b82f6', margin: '0 5px' }}>—</span> 
              <span style={{ color: '#475569', lineHeight: '1.7', fontSize: '17px' }}>{rest.join(separator)}</span>
            </div>
          );
        }
      }

      // 4. MISOLLAR / QISQA SO'ZLAR -> Zamonaviy Tag/Chip ko'rinishida
      // Agar qatorda 3 ta so'zdan kam bo'lsa va nuqta bo'lmasa
      if (trimmed.split(' ').length <= 3 && trimmed.length < 30 && !trimmed.includes('.')) {
        return (
          <span 
            key={i} 
            style={{ 
              display: 'inline-block', 
              background: '#e0e7ff', 
              color: '#4f46e5', 
              padding: '10px 20px', 
              borderRadius: '20px', 
              marginRight: '12px', 
              marginBottom: '12px', 
              fontSize: '16px', 
              fontWeight: '600',
              boxShadow: '0 2px 4px rgba(99,102,241,0.1)'
            }}
          >
            {trimmed}
          </span>
        );
      }

      // 5. ODDIY ABZAC (Paragraph)
      return (
        <p key={i} style={{ margin: '0 0 15px 0', lineHeight: '1.8', color: '#334155', fontSize: '17px', textAlign: 'left' }}>
          {trimmed}
        </p>
      );
    });
  };

  // --- YUKLANISH HOLATI ---
  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2 style={{ color: '#64748b' }}>⏳ Загрузка урока...</h2>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2 style={{ color: '#0f172a', marginBottom: '15px' }}>Урок не найден 😕</h2>
        <p style={{ color: '#64748b', marginBottom: '30px' }}>Возможно, этот урок был удален или перемещен.</p>
        <Link to="/" className="next-btn" style={{ width: 'auto', padding: '15px 30px', display: 'inline-block', textDecoration: 'none' }}>
          Вернуться на главную
        </Link>
      </div>
    );
  }

  // --- ASOSIY DARS SAHIFASI ---
  return (
    <div className="container">
      <Link 
        to="/" 
        style={{ 
          display: 'inline-block', 
          marginBottom: '20px', 
          color: '#6366f1', 
          fontWeight: '700',
          fontSize: '16px'
        }}
      >
        ⬅ На главную
      </Link>

      <div 
        style={{
          background: 'var(--card-bg)',
          borderRadius: '24px',
          padding: 'clamp(20px, 5vw, 50px)',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid #f1f5f9',
          position: 'relative'
        }}
      >
        {lesson.category && (
          <span 
            style={{
              display: 'inline-block',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              padding: '8px 16px',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: '700',
              marginBottom: '20px'
            }}
          >
            {lesson.category}
          </span>
        )}

        <h1 
          className="header-title"
          style={{ 
            textAlign: 'left', 
            marginBottom: '40px',
            fontSize: 'clamp(32px, 4vw, 48px)'
          }}
        >
          {lesson.title}
        </h1>

        {/* Aqlli matn tahlilchisi chaqirildi */}
        <div className="lesson-content-wrapper">
          {renderSmartContent(lesson.content)}
        </div>

        <div 
          style={{ 
            textAlign: 'center', 
            marginTop: '60px',
            paddingTop: '40px',
            borderTop: '2px dashed #e2e8f0'
          }}
        >
          <h3 style={{ fontSize: '24px', color: '#0f172a', marginBottom: '20px', fontWeight: '800' }}>
            Теория изучена! Готовы проверить знания?
          </h3>
          
          <Link 
            to={`/test/${lesson.id}`} 
            className="next-btn"
            style={{ 
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              width: 'auto',
              padding: '16px 50px',
              textDecoration: 'none',
              marginTop: '0'
            }}
          >
            📝 Начать тест
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Lesson;