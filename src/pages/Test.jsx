import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

function Test() {
  const { id } = useParams();
  
  // Asosiy state'lar
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState('');
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [mistakes, setMistakes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Ism va natijani saqlash state'lari
  const [studentName, setStudentName] = useState('');
  const [started, setStarted] = useState(false);
  const [savedResult, setSavedResult] = useState(false);

  // Savollarni bazadan yuklash
  useEffect(() => {
    getQuestions();
  }, [id]);

  async function getQuestions() {
    setLoading(true);
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('lesson_id', id)
      .order('id');

    if (error) {
      toast.error('Ошибка при загрузке вопросов');
      console.error('Xatolik yuz berdi:', error.message);
    }

    setQuestions(data || []);
    setLoading(false);
  }

  // Natijani bazaga saqlash va Konfetti yog'dirish
  useEffect(() => {
    async function saveTestResult() {
      if (finished && !savedResult) {
        setSavedResult(true);
        const resultPercent = Math.round((score / questions.length) * 100);
        
        // KONFETTI MANTIG'I 🎊
        if (resultPercent >= 90) {
          toast.success('Отличный результат!');
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899']
          });
        } else if (resultPercent >= 70) {
          toast.success('Хороший результат!');
          confetti({
            particleCount: 60,
            spread: 50,
            origin: { y: 0.6 }
          });
        } else {
          toast('Тест завершен. Изучите свои ошибки.', { icon: '📝' });
        }

        // BAZAGA SAQLASH
        const { error } = await supabase
          .from('results')
          .insert([
            {
              student_name: studentName,
              test_id: Number(id),
              score,
              total_questions: questions.length,
              percent: resultPercent,
            },
          ]);

        if (error) {
          toast.error("Не удалось сохранить результат");
          console.error("Natijani saqlashda xato yuz berdi:", error.message);
        }
      }
    }

    saveTestResult();
  }, [finished, savedResult, score, questions.length, id, studentName]);

  function nextQuestion() {
    if (!selected) {
      toast.error('Пожалуйста, выберите вариант ответа!');
      return;
    }
    
    const currentQuestion = questions[current];
    const options = {
      A: currentQuestion.option_a,
      B: currentQuestion.option_b,
      C: currentQuestion.option_c,
      D: currentQuestion.option_d,
    };

    const isCorrect = selected === currentQuestion.correct_answer;

    if (isCorrect) {
      setScore((prev) => prev + 1);
    } else {
      setMistakes((prev) => [
        ...prev,
        {
          question: currentQuestion.question,
          selectedLetter: selected,
          selectedText: options[selected],
          correctLetter: currentQuestion.correct_answer,
          correctText: options[currentQuestion.correct_answer],
        },
      ]);
    }

    if (current + 1 === questions.length) {
      setFinished(true);
      return;
    }

    setCurrent((prev) => prev + 1);
    setSelected('');
  }

  function restartTest() {
    setCurrent(0);
    setSelected('');
    setScore(0);
    setFinished(false);
    setMistakes([]);
    setSavedResult(false);
  }

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2 style={{ color: '#64748b' }}>⏳ Загрузка теста...</h2>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2 style={{ color: '#0f172a' }}>Тесты не найдены 😕</h2>
        <p style={{ color: '#64748b', marginBottom: '20px' }}>Для этого раздела еще не добавлены вопросы.</p>
        <Link to="/tests" className="next-btn" style={{ textDecoration: 'none', display: 'inline-block', width: 'auto', padding: '15px 30px' }}>
          Вернуться к тестам
        </Link>
      </div>
    );
  }

  // --- ISM KIRITISH OYNASI ---
  if (!started) {
    return (
      <div className="container">
        <Link to="/tests" style={{ display: 'inline-block', marginBottom: '20px', color: '#6366f1', fontWeight: '700', fontSize: '16px' }}>
          ⬅ Назад
        </Link>
        <div className="result-card" style={{ maxWidth: '500px', margin: '0 auto', padding: '40px' }}>
          <div style={{ fontSize: '50px', marginBottom: '15px' }}>👨‍🎓</div>
          <h1 style={{ fontSize: '28px', color: '#0f172a', marginBottom: '10px' }}>Как вас зовут?</h1>
          <p style={{ color: '#64748b', marginBottom: '25px' }}>Введите ваше имя для сохранения результата в рейтинге.</p>

          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Иван Иванов"
            style={{
              width: '100%',
              padding: '16px 20px',
              fontSize: '18px',
              borderRadius: '16px',
              border: '2px solid #e2e8f0',
              outline: 'none',
              transition: 'all 0.3s',
              boxSizing: 'border-box',
              backgroundColor: '#f8fafc',
              color: '#0f172a',
              textAlign: 'center',
              fontWeight: '600'
            }}
          />

          <button
            className="next-btn"
            style={{ marginTop: '25px', width: '100%', padding: '18px' }}
            onClick={() => {
              if (!studentName.trim()) {
                toast.error('Пожалуйста, введите ваше имя!');
                return;
              }
              setStarted(true);
              toast.success('Удачи в тесте!');
            }}
          >
            Начать тест 🚀
          </button>
        </div>
      </div>
    );
  }

  const percent = Math.round(((current) / questions.length) * 100);

  // --- NATIJA OYNASI ---
  if (finished) {
    const resultPercent = Math.round((score / questions.length) * 100);
    let medal = '📚';
    let title = 'Нужно повторить материал';
    let message = 'Рекомендуется ещё раз изучить тему и повторно пройти тест.';

    if (resultPercent >= 90) {
      medal = '🥇';
      title = 'Отлично!';
      message = 'Ваш уровень знаний очень высокий. Продолжайте в том же духе.';
    } else if (resultPercent >= 70) {
      medal = '🥈';
      title = 'Хорошо!';
      message = 'Результат хороший, но есть небольшие ошибки.';
    } else if (resultPercent >= 50) {
      medal = '🥉';
      title = 'Удовлетворительно';
      message = 'Основные знания имеются, но требуется дополнительная практика.';
    }

    return (
      <div className="container">
        <div className="result-card">
          <div className="medal">{medal}</div>
          <h1 style={{ fontSize: '36px', margin: '10px 0', color: '#0f172a' }}>{title}</h1>
          <h2 style={{ color: '#475569', fontSize: '20px', fontWeight: '600' }}>
            Правильных ответов: {score} из {questions.length}
          </h2>
          <div className="result-percent">{resultPercent}%</div>
          <p style={{ fontSize: '18px', color: '#64748b', marginTop: '10px', lineHeight: '1.6', maxWidth: '600px', margin: '0 auto' }}>
            {message}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '40px', flexWrap: 'wrap' }}>
            <button className="next-btn" onClick={restartTest} style={{ width: '250px', backgroundColor: '#e2e8f0', color: '#0f172a', boxShadow: 'none' }}>
              🔄 Пройти ещё раз
            </button>
            <Link to="/rating" className="next-btn" style={{ width: '250px', textDecoration: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              🏆 Посмотреть рейтинг
            </Link>
          </div>
        </div>

        <h2 style={{ textAlign: 'center', marginTop: '60px', fontSize: '32px', color: '#0f172a' }}>
          Анализ ошибок
        </h2>

        {mistakes.length === 0 ? (
          <div className="error-card" style={{ borderLeftColor: '#10b981', textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>🎉</div>
            <h2 style={{ margin: 0, color: '#10b981' }}>Поздравляем! Все ответы верны.</h2>
          </div>
        ) : (
          mistakes.map((m, index) => (
            <div key={index} className="error-card">
              <h3 style={{ fontSize: '20px', lineHeight: '1.5', color: '#1e293b' }}>
                {index + 1}. {m.question}
              </h3>
              <div style={{ background: '#fee2e2', padding: '15px', borderRadius: '12px', color: '#991b1b', marginBottom: '10px', fontSize: '16px' }}>
                ❌ <strong>Ваш ответ:</strong> {m.selectedLetter}) {m.selectedText}
              </div>
              <div style={{ background: '#dcfce7', padding: '15px', borderRadius: '12px', color: '#166534', fontSize: '16px' }}>
                ✅ <strong>Правильный ответ:</strong> {m.correctLetter}) {m.correctText}
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  // --- SAVOLLAR OYNASI ---
  const q = questions[current];

  return (
    <div className="test-container" style={{ padding: '20px' }}>
      <div className="progress-text">
        Вопрос {current + 1} из {questions.length}
      </div>
      
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>

      <div className="progress-percent">{percent}% завершено</div>

      <div className="question-card">
        <h2 className="question-title">{q.question}</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button className={`answer-btn ${selected === 'A' ? 'answer-selected' : ''}`} onClick={() => setSelected('A')}>
            <span style={{ fontWeight: 'bold', marginRight: '10px', opacity: 0.7 }}>A)</span> {q.option_a}
          </button>
          <button className={`answer-btn ${selected === 'B' ? 'answer-selected' : ''}`} onClick={() => setSelected('B')}>
            <span style={{ fontWeight: 'bold', marginRight: '10px', opacity: 0.7 }}>B)</span> {q.option_b}
          </button>
          <button className={`answer-btn ${selected === 'C' ? 'answer-selected' : ''}`} onClick={() => setSelected('C')}>
            <span style={{ fontWeight: 'bold', marginRight: '10px', opacity: 0.7 }}>C)</span> {q.option_c}
          </button>
          <button className={`answer-btn ${selected === 'D' ? 'answer-selected' : ''}`} onClick={() => setSelected('D')}>
            <span style={{ fontWeight: 'bold', marginRight: '10px', opacity: 0.7 }}>D)</span> {q.option_d}
          </button>
        </div>

        <button className="next-btn" onClick={nextQuestion}>
          {current + 1 === questions.length ? 'Завершить тест 🏁' : 'Следующий вопрос ➡️'}
        </button>
      </div>
    </div>
  );
}

export default Test;