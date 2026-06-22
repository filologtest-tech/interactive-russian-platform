import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

function Rating() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRating();
  }, []);

  async function getRating() {
    setLoading(true);

    // Ikkala parametr bo'yicha saralash: avval foiz, keyin to'g'ri javoblar soni (adolatli bo'lishi uchun)
    const { data, error } = await supabase
      .from('results')
      .select('*')
      .order('percent', { ascending: false })
      .order('score', { ascending: false });

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    const bestResults = [];

    (data || []).forEach((item) => {
      // Har bir talabaning faqat bitta (eng yaxshi) natijasini qoldiramiz
      const existing = bestResults.find(
        (r) =>
          r.student_name.trim().toLowerCase() ===
          item.student_name.trim().toLowerCase()
      );

      if (!existing) {
        bestResults.push(item);
      }
    });

    setResults(bestResults);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2 style={{ color: '#64748b' }}>⏳ Загрузка рейтинга...</h2>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Orqaga qaytish tugmasi */}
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

      <h1 className="header-title">🏆 Рейтинг</h1>
      <p className="subtitle">
        Лучшие результаты студентов
      </p>

      {results.length > 0 ? (
        <>
          {/* PODIUM (Xavfsiz render: 1 ta yoki 2 ta odam bo'lsa ham ishlaydi) */}
          <div className="podium">
            {results[1] && (
              <div className="podium-card second">
                <div style={{ fontSize: '45px', marginBottom: '5px' }}>🥈</div>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '18px', color: '#1e293b', wordBreak: 'break-all' }}>
                  {results[1].student_name}
                </h3>
                <p style={{ margin: 0, fontWeight: '800', color: '#64748b', fontSize: '16px' }}>
                  {results[1].percent}%
                </p>
              </div>
            )}

            {results[0] && (
              <div className="podium-card first">
                <div style={{ fontSize: '60px', marginBottom: '5px' }}>🥇</div>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '22px', color: '#1e293b', wordBreak: 'break-all' }}>
                  {results[0].student_name}
                </h3>
                <p style={{ margin: 0, fontWeight: '800', color: '#d97706', fontSize: '18px' }}>
                  {results[0].percent}%
                </p>
              </div>
            )}

            {results[2] && (
              <div className="podium-card third">
                <div style={{ fontSize: '45px', marginBottom: '5px' }}>🥉</div>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '18px', color: '#1e293b', wordBreak: 'break-all' }}>
                  {results[2].student_name}
                </h3>
                <p style={{ margin: 0, fontWeight: '800', color: '#64748b', fontSize: '16px' }}>
                  {results[2].percent}%
                </p>
              </div>
            )}
          </div>

          {/* RATING RO'YXATI */}
          <div className="rating-list">
            {results.map((item, index) => (
              <div key={item.id} className="rating-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <strong 
                    style={{ 
                      fontSize: '18px', 
                      color: index === 0 ? '#d97706' : index === 1 ? '#94a3b8' : index === 2 ? '#b45309' : '#64748b',
                      minWidth: '35px'
                    }}
                  >
                    #{index + 1}
                  </strong>
                  <span style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', wordBreak: 'break-all' }}>
                    {item.student_name}
                  </span>
                </div>

                <div 
                  style={{ 
                    fontSize: '22px', 
                    fontWeight: '800', 
                    /* Foizga qarab ranglar: 90+ yashil, 70+ sariq, qolgani qizil */
                    color: item.percent >= 90 ? '#10b981' : item.percent >= 70 ? '#f59e0b' : '#ef4444' 
                  }}
                >
                  {item.percent}%
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div style={{ textAlign: 'center', marginTop: '60px', color: '#64748b' }}>
          <h3 style={{ fontSize: '24px', fontWeight: '600', color: '#1e293b' }}>Пока нет результатов</h3>
          <p style={{ fontSize: '16px' }}>Пройдите тест первым, чтобы попасть в рейтинг!</p>
        </div>
      )}
    </div>
  );
}

export default Rating;