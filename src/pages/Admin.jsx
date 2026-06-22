import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast'; // <--- Toast kutubxonasini chaqirdik

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD;

const LESSON_MAP = {
  1: 'Имя существительное', 2: 'Имя прилагательное', 3: 'Имя числительное',
  4: 'Глагол', 5: 'Местоимение', 6: 'Наречие', 10: 'Орфография',
  11: 'Пунктуация', 12: 'Лексика', 13: 'Фразеология', 14: 'Синтаксис',
  15: 'Культура речи', 16: 'Стили речи', 17: 'Словообразование',
  18: 'Общий тест', 19: 'Итоговый тест',
};

function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [categoryType, setCategoryType] = useState('topics');
  const [lessonId, setLessonId] = useState('1');
  const [question, setQuestion] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [editingId, setEditingId] = useState(null);

  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonCat, setLessonCat] = useState('');
  const [editingLessonId, setEditingLessonId] = useState(null);
  
  const [allQuestions, setAllQuestions] = useState([]);
  const [results, setResults] = useState([]); 
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [lessonsSort, setLessonsSort] = useState('id'); 
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const [activeTab, setActiveTab] = useState('questions'); 

  useEffect(() => {
    const admin = localStorage.getItem('admin');
    if (admin === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchInitialData();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterCategory, activeTab, lessonsSort]);

  async function fetchInitialData() {
    setDataLoading(true);
    await Promise.all([fetchAllQuestions(), getResults(), fetchLessons()]);
    setDataLoading(false);
  }

  function handleLogin(e) {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setAuthError('');
      localStorage.setItem('admin', 'true');
      toast.success('Добро пожаловать в Админ панель!'); // <-- Toast qo'shildi
    } else {
      setAuthError('Неверный пароль!');
      setPasswordInput('');
      toast.error('Неверный пароль!'); // <-- Toast qo'shildi
    }
  }

  function handleLogout() {
    if (window.confirm("Вы уверены, что хотите выйти?")) {
      resetQuestionForm();
      resetLessonForm();
      setIsAuthenticated(false);
      setPasswordInput('');
      setAllQuestions([]);
      setResults([]);
      setLessons([]);
      localStorage.removeItem('admin');
      toast('Вы вышли из системы', { icon: '🚪' });
    }
  }

  // --- QUESTIONS ---
  async function fetchAllQuestions() {
    const { data, error } = await supabase.from('questions').select('*').order('id', { ascending: false }).limit(5000);
    if (error) { toast.error("Ошибка при загрузке вопросов"); console.error(error); }
    else setAllQuestions(data || []);
  }

  async function saveQuestion() {
    if (!question.trim() || !optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim()) {
      toast.error("Пожалуйста, заполните все поля!");
      return;
    }
    setLoading(true);
    const payload = {
      lesson_id: Number(lessonId), question: question.trim(), option_a: optionA.trim(),
      option_b: optionB.trim(), option_c: optionC.trim(), option_d: optionD.trim(), correct_answer: correctAnswer,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from('questions').update(payload).eq('id', editingId);
        if (error) throw error;
        toast.success("Вопрос успешно обновлен!");
      } else {
        const { error } = await supabase.from('questions').insert([payload]);
        if (error) throw error;
        toast.success("Вопрос успешно добавлен!");
      }
      resetQuestionForm();
      fetchAllQuestions();
    } catch (err) {
      toast.error("Ошибка: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteQuestion(id) {
    if (!window.confirm("🗑️ Вы уверены, что хотите удалить вопрос?")) return;
    const { error } = await supabase.from('questions').delete().eq('id', id);
    if (!error) {
      toast.success("Вопрос удален!");
      fetchAllQuestions();
    } else {
      toast.error("Ошибка при удалении");
    }
  }

  function editQuestion(item) {
    setEditingId(item.id); setQuestion(item.question || ''); setOptionA(item.option_a || '');
    setOptionB(item.option_b || ''); setOptionC(item.option_c || ''); setOptionD(item.option_d || '');
    setCorrectAnswer(item.correct_answer || 'A');
    const lesId = Number(item.lesson_id);
    setCategoryType(lesId < 10 ? 'topics' : 'tests');
    setLessonId(item.lesson_id.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveTab('questions');
  }

  function resetQuestionForm() {
    setEditingId(null); setQuestion(''); setOptionA(''); setOptionB(''); setOptionC(''); setOptionD(''); setCorrectAnswer('A');
  }

  async function handleImportQuestions(e) {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        let parsed = [];
        const text = event.target.result;
        if (file.name.endsWith('.json')) {
          parsed = JSON.parse(text);
        } else if (file.name.endsWith('.csv')) {
          const rows = text.split('\n').filter(r => r.trim());
          parsed = rows.slice(1).map(row => {
            const v = row.split(',');
            return {
              lesson_id: Number(v[0]), question: v[1], option_a: v[2],
              option_b: v[3], option_c: v[4], option_d: v[5], correct_answer: v[6]
            };
          });
        } else {
          throw new Error("Поддерживаются только файлы .json и .csv");
        }

        const { error } = await supabase.from('questions').insert(parsed);
        if (error) throw error;
        
        toast.success(`Успешно импортировано ${parsed.length} вопросов!`);
        fetchAllQuestions();
      } catch (err) {
        toast.error("Ошибка импорта: проверьте формат файла. " + err.message);
      } finally {
        setLoading(false);
        e.target.value = null; 
      }
    };
    reader.readAsText(file);
  }

  // --- LESSONS ---
  async function fetchLessons() {
    const { data, error } = await supabase.from('lessons').select('*').order('id', { ascending: false });
    if (error) toast.error("Ошибка загрузки уроков");
    else setLessons(data || []);
  }

  async function saveLesson() {
    if (!lessonTitle.trim() || !lessonContent.trim() || !lessonCat.trim()) {
      toast.error("Пожалуйста, заполните все поля урока!");
      return;
    }
    setLoading(true);
    const payload = { title: lessonTitle.trim(), content: lessonContent.trim(), category: lessonCat.trim() };

    try {
      if (editingLessonId) {
        const { error } = await supabase.from('lessons').update(payload).eq('id', editingLessonId);
        if (error) throw error;
        toast.success("Урок успешно обновлен!");
      } else {
        const { error } = await supabase.from('lessons').insert([payload]);
        if (error) throw error;
        toast.success("Урок успешно добавлен!");
      }
      resetLessonForm();
      fetchLessons();
    } catch (err) {
      toast.error("Ошибка: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteLesson(id) {
    if (!window.confirm("🗑️ Вы уверены, что хотите удалить этот урок?")) return;
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (!error) {
      toast.success("Урок удален!");
      fetchLessons();
    } else {
      toast.error("Ошибка при удалении");
    }
  }

  function editLesson(item) {
    setEditingLessonId(item.id);
    setLessonTitle(item.title || '');
    setLessonContent(item.content || '');
    setLessonCat(item.category || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveTab('lessons');
  }

  function resetLessonForm() {
    setEditingLessonId(null); setLessonTitle(''); setLessonContent(''); setLessonCat('');
  }

  // --- RESULTS ---
  async function getResults() {
    const { data, error } = await supabase
      .from('results')
      .select('*')
      .order('percent', { ascending: false })
      .order('score', { ascending: false });

    if (error) toast.error("Ошибка при загрузке результатов");
    else setResults(data || []);
  }

  async function deleteResult(id) {
    if (!window.confirm("🗑️ Вы уверены, что хотите удалить результат?")) return;
    const { error } = await supabase.from('results').delete().eq('id', id);
    if (!error) {
      toast.success("Результат удален!");
      await getResults();
    } else {
      toast.error("Ошибка при удалении");
    }
  }

  async function deleteAllResults() {
    const agree1 = window.confirm("⚠️ ВНИМАНИЕ! Вы собираетесь удалить ВСЕ результаты. Продолжить?");
    if (!agree1) return;
    const agree2 = window.confirm("🚨 ПОСЛЕДНЕЕ ПРЕДУПРЕЖДЕНИЕ! Подтвердите полное удаление.");
    if (!agree2) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('results').delete().neq('id', 0);
      if (error) throw error;
      toast.success("Все результаты успешно очищены!");
      await getResults();
    } catch (err) {
      toast.error("Ошибка при удалении: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  // --- EXPORTS ---
  function exportToCSV(type) {
    let headers = [];
    let rows = [];
    let filename = '';

    if (type === 'questions') {
      if (allQuestions.length === 0) return toast.error("Нет вопросов для экспорта!");
      headers = ['ID', 'Раздел', 'Вопрос', 'Вариант A', 'Вариант B', 'Вариант C', 'Вариант D', 'Правильный ответ'];
      rows = allQuestions.map(q => [
        q.id, `"${LESSON_MAP[q.lesson_id] || q.lesson_id}"`, `"${(q.question || '').replace(/"/g, '""')}"`,
        `"${(q.option_a || '').replace(/"/g, '""')}"`, `"${(q.option_b || '').replace(/"/g, '""')}"`,
        `"${(q.option_c || '').replace(/"/g, '""')}"`, `"${(q.option_d || '').replace(/"/g, '""')}"`, q.correct_answer
      ]);
      filename = "questions_export.csv";
    } else if (type === 'results') {
      if (results.length === 0) return toast.error("Нет результатов для экспорта!");
      headers = ['ID', 'Имя студента', 'Тест', 'Верно', 'Всего вопросов', 'Процент', 'Дата'];
      rows = results.map(r => [
        r.id, `"${r.student_name}"`, `"${LESSON_MAP[r.test_id] || r.test_id}"`, r.score, r.total_questions, r.percent,
        r.created_at ? new Date(r.created_at).toLocaleString() : ''
      ]);
      filename = "results_export.csv";
    }

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.setAttribute("href", URL.createObjectURL(blob));
    link.setAttribute("download", filename);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    toast.success("Файл успешно скачан!");
  }

  const stats = useMemo(() => {
    const totalQuestions = allQuestions.length;
    const topicsCount = allQuestions.filter(q => q.lesson_id < 10).length;
    const testsCount = allQuestions.filter(q => q.lesson_id >= 10).length;
    const totalResults = results.length;
    const avgScore = totalResults > 0 ? Math.round(results.reduce((acc, curr) => acc + curr.percent, 0) / totalResults) : 0;
    const totalLessons = lessons.length;
    return { totalQuestions, topicsCount, testsCount, totalResults, avgScore, totalLessons };
  }, [allQuestions, results, lessons]);

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      const matchSearch = (q.question || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchFilter = filterCategory === 'all' || q.lesson_id.toString() === filterCategory;
      return matchSearch && matchFilter;
    });
  }, [allQuestions, searchQuery, filterCategory]);

  const filteredLessons = useMemo(() => {
    let filtered = lessons.filter((l) => {
      const q = searchQuery.toLowerCase();
      return (l.title || '').toLowerCase().includes(q) || (l.content || '').toLowerCase().includes(q) || (l.category || '').toLowerCase().includes(q);
    });
    return filtered.sort((a, b) => {
      if (lessonsSort === 'title') return (a.title || '').localeCompare(b.title || '');
      if (lessonsSort === 'category') return (a.category || '').localeCompare(b.category || '');
      return b.id - a.id; 
    });
  }, [lessons, searchQuery, lessonsSort]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    if (activeTab === 'questions') return filteredQuestions.slice(start, start + ITEMS_PER_PAGE);
    if (activeTab === 'results') return results.slice(start, start + ITEMS_PER_PAGE);
    if (activeTab === 'lessons') return filteredLessons.slice(start, start + ITEMS_PER_PAGE);
    return [];
  }, [filteredQuestions, results, filteredLessons, currentPage, activeTab]);

  const totalPages = Math.ceil((activeTab === 'questions' ? filteredQuestions.length : activeTab === 'results' ? results.length : filteredLessons.length) / ITEMS_PER_PAGE);

  const styles = {
    wrapper: { backgroundColor: '#f8fafc', minHeight: '100vh', padding: '15px', fontFamily: 'system-ui, sans-serif', color: '#0f172a' },
    container: { maxWidth: '1100px', margin: '0 auto' },
    headerWrapper: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' },
    header: { margin: 0, fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: '800', color: '#1e293b' },
    headerRight: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' },
    btnAction: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '10px 15px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s', flex: '1 1 auto', textAlign: 'center' },
    btnSuccess: { backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '10px 15px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s', flex: '1 1 auto', textAlign: 'center' },
    authWrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f1f5f9', padding: '20px' },
    authCard: { background: '#fff', padding: 'clamp(20px, 5vw, 40px)', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px', textAlign: 'center' },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '15px', marginBottom: '30px' },
    statCard: { backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' },
    statIcon: { fontSize: '32px' },
    statInfo: { display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    statValue: { fontSize: '24px', fontWeight: 'bold', color: '#0f172a' },
    statLabel: { fontSize: '14px', color: '#64748b', fontWeight: '600', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' },
    card: { backgroundColor: '#ffffff', padding: 'clamp(15px, 4vw, 25px)', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)', marginBottom: '30px', border: '1px solid #e2e8f0' },
    input: { width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', outline: 'none', boxSizing: 'border-box' },
    textarea: { width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', outline: 'none', height: '120px', resize: 'vertical', boxSizing: 'border-box' },
    label: { display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: '14px', color: '#334155' },
    formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' },
    fullWidth: { gridColumn: '1 / -1' },
    btnPrimary: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '14px', borderRadius: '10px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' },
    btnCancel: { width: '100%', backgroundColor: '#64748b', color: '#fff', border: 'none', padding: '14px', borderRadius: '10px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', marginTop: '10px' },
    listCard: { backgroundColor: '#ffffff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '15px', display: 'flex', flexDirection: 'column', gap: '15px', wordBreak: 'break-word' },
    badge: { display: 'inline-block', backgroundColor: '#e0f2fe', color: '#0369a1', padding: '6px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold' },
    actionBtns: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
    tabs: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' },
    tabBtn: { flex: '1 1 150px', padding: '12px 10px', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer', transition: '0.3s', textAlign: 'center' },
    resultRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '10px' },
    medalBadge: { fontSize: '24px', marginRight: '10px', minWidth: '35px', textAlign: 'center' },
    pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginTop: '20px' },
    pageBtn: { padding: '10px 20px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff', cursor: 'pointer', fontWeight: 'bold' }
  };

  function getMedal(index, page) {
    const realIndex = (page - 1) * ITEMS_PER_PAGE + index;
    if (realIndex === 0) return '🥇';
    if (realIndex === 1) return '🥈';
    if (realIndex === 2) return '🥉';
    return <span style={{fontSize: '16px', fontWeight: 'bold', color: '#94a3b8', width: '35px', display: 'inline-block', textAlign: 'center'}}>{realIndex + 1}</span>;
  }

  if (!isAuthenticated) {
    return (
      <div style={styles.authWrapper}>
        <div style={styles.authCard}>
          <h2 style={{ marginBottom: '20px', color: '#0f172a' }}>🔒 Вход в Админ Панель</h2>
          <form onSubmit={handleLogin}>
            <input type="password" placeholder="Введите пароль..." value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} style={{ ...styles.input, marginBottom: '15px', textAlign: 'center', fontSize: '18px' }} />
            <button type="submit" style={{ ...styles.btnPrimary, backgroundColor: '#0f172a' }}>Войти</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.container}>
        <div style={styles.headerWrapper}>
          <h1 style={styles.header}>Админ Панель</h1>
          <div style={styles.headerRight}>
            <button onClick={handleLogout} style={styles.btnAction}>🚪 Выйти</button>
          </div>
        </div>

        <div style={styles.statsGrid}>
          <div style={styles.statCard}><div style={styles.statIcon}>📚</div><div style={styles.statInfo}><span style={styles.statLabel}>Всего вопросов</span><span style={styles.statValue}>{stats.totalQuestions}</span></div></div>
          <div style={styles.statCard}><div style={styles.statIcon}>👨‍🎓</div><div style={styles.statInfo}><span style={styles.statLabel}>Сдано тестов</span><span style={styles.statValue}>{stats.totalResults}</span></div></div>
          <div style={styles.statCard}><div style={styles.statIcon}>📈</div><div style={styles.statInfo}><span style={styles.statLabel}>Средний балл</span><span style={styles.statValue}>{stats.avgScore}%</span></div></div>
          <div style={styles.statCard}><div style={styles.statIcon}>🏆</div><div style={styles.statInfo}><span style={styles.statLabel}>Лучший результат</span><span style={styles.statValue}>{results.length ? results[0].percent : 0}%</span></div></div>
          <div style={styles.statCard}><div style={styles.statIcon}>📖</div><div style={styles.statInfo}><span style={styles.statLabel}>Всего уроков</span><span style={styles.statValue}>{stats.totalLessons}</span></div></div>
          <div style={styles.statCard}><div style={styles.statIcon}>📝</div><div style={styles.statInfo}><span style={styles.statLabel}>Тем и Тестов</span><span style={styles.statValue}>{stats.topicsCount + stats.testsCount}</span></div></div>
        </div>

        <div style={styles.tabs}>
          <button style={{ ...styles.tabBtn, backgroundColor: activeTab === 'questions' ? '#2563eb' : '#e2e8f0', color: activeTab === 'questions' ? '#fff' : '#475569' }} onClick={() => setActiveTab('questions')}>✏️ Вопросы</button>
          <button style={{ ...styles.tabBtn, backgroundColor: activeTab === 'lessons' ? '#059669' : '#e2e8f0', color: activeTab === 'lessons' ? '#fff' : '#475569' }} onClick={() => setActiveTab('lessons')}>📖 Уроки</button>
          <button style={{ ...styles.tabBtn, backgroundColor: activeTab === 'results' ? '#8b5cf6' : '#e2e8f0', color: activeTab === 'results' ? '#fff' : '#475569' }} onClick={() => setActiveTab('results')}>🏆 Результаты</button>
        </div>

        {dataLoading && <p style={{ textAlign: 'center', padding: '20px', fontWeight: 'bold' }}>⏳ Загрузка данных...</p>}

        {activeTab === 'questions' && !dataLoading && (
          <>
            <div style={styles.card}>
              <h2 style={{ marginTop: 0, marginBottom: '20px' }}>{editingId ? '✏️ Редактировать вопрос' : '➕ Добавить вопрос'}</h2>
              <div style={styles.formGrid}>
                <div><label style={styles.label}>Раздел</label><select value={categoryType} onChange={(e) => { setCategoryType(e.target.value); setLessonId(e.target.value === 'topics' ? '1' : '10'); }} style={styles.input}><option value="topics">Темы</option><option value="tests">Тесты</option></select></div>
                <div><label style={styles.label}>Тема / Тест</label><select value={lessonId} onChange={(e) => setLessonId(e.target.value)} style={styles.input}>
                  {categoryType === 'topics' ? <><option value="1">Имя существительное</option><option value="2">Имя прилагательное</option><option value="3">Имя числительное</option><option value="4">Глагол</option><option value="5">Местоимение</option><option value="6">Наречие</option></> : <><option value="10">Орфография</option><option value="11">Пунктуация</option><option value="12">Лексика</option><option value="13">Фразеология</option><option value="14">Синтаксис</option><option value="15">Культура речи</option><option value="16">Стили речи</option><option value="17">Словообразование</option><option value="18">Общий тест</option><option value="19">Итоговый тест</option></>}
                </select></div>
                <div style={styles.fullWidth}><label style={styles.label}>Текст вопроса</label><textarea placeholder="Введите вопрос..." value={question} onChange={(e) => setQuestion(e.target.value)} style={styles.textarea} /></div>
                <div><label style={styles.label}>Вариант A</label><input type="text" value={optionA} onChange={(e) => setOptionA(e.target.value)} style={styles.input} /></div>
                <div><label style={styles.label}>Вариант B</label><input type="text" value={optionB} onChange={(e) => setOptionB(e.target.value)} style={styles.input} /></div>
                <div><label style={styles.label}>Вариант C</label><input type="text" value={optionC} onChange={(e) => setOptionC(e.target.value)} style={styles.input} /></div>
                <div><label style={styles.label}>Вариант D</label><input type="text" value={optionD} onChange={(e) => setOptionD(e.target.value)} style={styles.input} /></div>
                <div style={styles.fullWidth}><label style={styles.label}>Правильный ответ</label><select value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} style={{ ...styles.input, backgroundColor: '#f0fdf4', borderColor: '#86efac', fontWeight: 'bold' }}><option value="A">Вариант A</option><option value="B">Вариант B</option><option value="C">Вариант C</option><option value="D">Вариант D</option></select></div>
                <div style={styles.fullWidth}><button style={{...styles.btnPrimary, backgroundColor: editingId ? '#f59e0b' : '#2563eb'}} onClick={saveQuestion} disabled={loading}>{loading ? 'Загрузка...' : (editingId ? '💾 Сохранить' : '➕ Добавить')}</button>{editingId && <button style={styles.btnCancel} onClick={resetQuestionForm}>❌ Отменить</button>}</div>
              </div>
            </div>

            <div style={{ ...styles.card, display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center' }}>
              <div style={{ flex: '1 1 250px' }}><label style={{...styles.label, marginBottom: '5px'}}>📤 Массовый импорт (JSON/CSV):</label><input type="file" accept=".json, .csv" onChange={handleImportQuestions} disabled={loading} style={styles.input} /></div>
              <button onClick={() => exportToCSV('questions')} style={{...styles.btnSuccess, flex: '1 1 200px'}}>📥 Экспорт вопросов (CSV)</button>
            </div>

            <div style={{ ...styles.card, display: 'flex', flexWrap: 'wrap', gap: '15px', padding: '15px' }}>
              <div style={{ flex: '1 1 250px' }}><input type="text" placeholder="🔍 Поиск по вопросам..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={styles.input}/></div>
              <div style={{ flex: '1 1 200px' }}><select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={styles.input}><option value="all">📚 Все разделы</option>{Object.entries(LESSON_MAP).map(([id, name]) => (<option key={id} value={id}>{name}</option>))}</select></div>
            </div>

            {paginatedItems.length === 0 ? <p style={{ textAlign: 'center', color: '#64748b' }}>Вопросы не найдены.</p> : (
              paginatedItems.map((item) => (
                <div key={item.id} style={styles.listCard}>
                  <div>
                    <span style={styles.badge}>ID: {item.id} | {LESSON_MAP[item.lesson_id] || 'Неизвестно'}</span>
                    <h3 style={{ marginTop: '10px', fontSize: '16px' }}>{item.question}</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '14px', marginTop: '10px' }}>
                      <div style={{ color: item.correct_answer === 'A' ? '#16a34a' : '#64748b', fontWeight: item.correct_answer === 'A' ? 'bold' : 'normal' }}>A) {item.option_a}</div>
                      <div style={{ color: item.correct_answer === 'B' ? '#16a34a' : '#64748b', fontWeight: item.correct_answer === 'B' ? 'bold' : 'normal' }}>B) {item.option_b}</div>
                      <div style={{ color: item.correct_answer === 'C' ? '#16a34a' : '#64748b', fontWeight: item.correct_answer === 'C' ? 'bold' : 'normal' }}>C) {item.option_c}</div>
                      <div style={{ color: item.correct_answer === 'D' ? '#16a34a' : '#64748b', fontWeight: item.correct_answer === 'D' ? 'bold' : 'normal' }}>D) {item.option_d}</div>
                    </div>
                  </div>
                  <div style={styles.actionBtns}>
                    <button onClick={() => editQuestion(item)} style={{ ...styles.btnPrimary, backgroundColor: '#fef3c7', color: '#d97706', flex: 1 }}>✏️ Изменить</button>
                    <button onClick={() => deleteQuestion(item.id)} style={{ ...styles.btnPrimary, backgroundColor: '#fee2e2', color: '#dc2626', flex: 1 }}>🗑️ Удалить</button>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {activeTab === 'lessons' && !dataLoading && (
          <>
            <div style={styles.card}>
              <h2 style={{ marginTop: 0, marginBottom: '20px' }}>{editingLessonId ? '✏️ Редактировать урок' : '➕ Добавить новый урок'}</h2>
              <div style={styles.formGrid}>
                <div style={styles.fullWidth}><label style={styles.label}>Название урока</label><input type="text" placeholder="Введите название..." value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} style={styles.input} /></div>
                <div style={styles.fullWidth}><label style={styles.label}>Категория (Раздел)</label><input type="text" placeholder="Например: Морфология" value={lessonCat} onChange={(e) => setLessonCat(e.target.value)} style={styles.input} /></div>
                <div style={styles.fullWidth}><label style={styles.label}>Контент урока (Текст / HTML)</label><textarea placeholder="Содержание урока..." value={lessonContent} onChange={(e) => setLessonContent(e.target.value)} style={{...styles.textarea, height: '200px'}} /></div>
                <div style={styles.fullWidth}><button style={{...styles.btnPrimary, backgroundColor: editingLessonId ? '#f59e0b' : '#059669'}} onClick={saveLesson} disabled={loading}>{loading ? 'Загрузка...' : (editingLessonId ? '💾 Сохранить урок' : '➕ Добавить урок')}</button>{editingLessonId && <button style={styles.btnCancel} onClick={resetLessonForm}>❌ Отменить</button>}</div>
              </div>
            </div>

            <div style={{ ...styles.card, display: 'flex', flexWrap: 'wrap', gap: '15px', padding: '15px' }}>
              <div style={{ flex: '1 1 250px' }}><input type="text" placeholder="🔍 Поиск по урокам..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={styles.input}/></div>
              <div style={{ flex: '1 1 200px' }}><select value={lessonsSort} onChange={(e) => setLessonsSort(e.target.value)} style={styles.input}><option value="id">Сортировка по ID</option><option value="title">Сортировка по Названию</option><option value="category">Сортировка по Категории</option></select></div>
            </div>

            {paginatedItems.length === 0 ? <p style={{ textAlign: 'center', color: '#64748b' }}>Уроки не найдены.</p> : (
              paginatedItems.map((item) => (
                <div key={item.id} style={styles.listCard}>
                  <div>
                    <span style={{...styles.badge, backgroundColor: '#dcfce7', color: '#166534'}}>ID: {item.id} | {item.category || 'Без категории'}</span>
                    <h3 style={{ marginTop: '10px', fontSize: '18px', color: '#0f172a' }}>{item.title}</h3>
                    <p style={{ fontSize: '14px', color: '#475569', display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.content}</p>
                  </div>
                  <div style={styles.actionBtns}>
                    <button onClick={() => editLesson(item)} style={{ ...styles.btnPrimary, backgroundColor: '#fef3c7', color: '#d97706', flex: 1 }}>✏️ Изменить</button>
                    <button onClick={() => deleteLesson(item.id)} style={{ ...styles.btnPrimary, backgroundColor: '#fee2e2', color: '#dc2626', flex: 1 }}>🗑️ Удалить</button>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {activeTab === 'results' && !dataLoading && (
          <div style={styles.card}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '15px' }}>
              <h2 style={{ margin: 0, color: '#1e293b' }}>🏆 Рейтинг результатов</h2>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button onClick={() => exportToCSV('results')} style={styles.btnSuccess}>📥 Экспорт CSV</button>
                <button onClick={deleteAllResults} style={styles.btnAction} disabled={loading}>🗑 Очистить результаты</button>
              </div>
            </div>
            
            {results.length >= 3 && (
              <div style={{ display:'flex', justifyContent:'center', alignItems:'flex-end', flexWrap: 'wrap', gap:'15px', marginBottom:'40px', textAlign: 'center', marginTop: '20px' }}>
                <div style={{ padding: '15px', backgroundColor: '#f1f5f9', borderRadius: '12px', flex: '1 1 100px', maxWidth: '150px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 'clamp(24px, 5vw, 32px)', marginBottom: '5px' }}>🥈</div>
                  <div style={{ fontWeight: 'bold', color: '#1e293b', wordBreak: 'break-all' }}>{results[1]?.student_name}</div>
                  <div style={{ fontSize: '14px', color: '#64748b', fontWeight: 'bold' }}>{results[1]?.percent}%</div>
                </div>
                <div style={{ padding: '20px 15px', backgroundColor: '#fef3c7', borderRadius: '12px', flex: '1 1 120px', maxWidth: '180px', transform: 'translateY(-15px)', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', border: '1px solid #fde68a' }}>
                  <div style={{ fontSize: 'clamp(32px, 6vw, 40px)', marginBottom: '5px' }}>🥇</div>
                  <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '18px', wordBreak: 'break-all' }}>{results[0]?.student_name}</div>
                  <div style={{ fontSize: '15px', color: '#d97706', fontWeight: 'bold' }}>{results[0]?.percent}%</div>
                </div>
                <div style={{ padding: '15px', backgroundColor: '#f1f5f9', borderRadius: '12px', flex: '1 1 100px', maxWidth: '150px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 'clamp(24px, 5vw, 32px)', marginBottom: '5px' }}>🥉</div>
                  <div style={{ fontWeight: 'bold', color: '#1e293b', wordBreak: 'break-all' }}>{results[2]?.student_name}</div>
                  <div style={{ fontSize: '14px', color: '#64748b', fontWeight: 'bold' }}>{results[2]?.percent}%</div>
                </div>
              </div>
            )}

            {results.length === 0 ? <p style={{textAlign: 'center', color: '#64748b'}}>Пока нет ни одного результата.</p> : (
              paginatedItems.map((res, index) => (
                <div key={res.id} style={styles.resultRow}>
                  <div style={{display: 'flex', alignItems: 'center', flex: '1 1 auto', minWidth: '200px'}}>
                    <span style={styles.medalBadge}>{getMedal(index, currentPage)}</span>
                    <div>
                      <div style={{fontWeight: 'bold', fontSize: '18px', wordBreak: 'break-all'}}>{res.student_name}</div>
                      <div style={{fontSize: '13px', color: '#64748b'}}>Тест: {LESSON_MAP[res.test_id] || res.test_id} | Верно: {res.score} из {res.total_questions}</div>
                    </div>
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: '20px'}}>
                    <div style={{fontSize: '24px', fontWeight: '900', color: res.percent >= 90 ? '#10b981' : res.percent >= 70 ? '#f59e0b' : '#ef4444'}}>{res.percent}%</div>
                    <button onClick={() => deleteResult(res.id)} style={{background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px'}} title="Удалить">🗑️</button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {!dataLoading && totalPages > 1 && (
          <div style={styles.pagination}>
            <button style={{ ...styles.pageBtn, opacity: currentPage === 1 ? 0.5 : 1 }} disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>⬅️ Назад</button>
            <span style={{ fontWeight: 'bold', color: '#334155' }}>Страница {currentPage} из {totalPages}</span>
            <button style={{ ...styles.pageBtn, opacity: currentPage === totalPages ? 0.5 : 1 }} disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Вперед ➡️</button>
          </div>
        )}

      </div>
    </div>
  );
}

export default Admin;