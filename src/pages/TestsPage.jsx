import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  PenTool, 
  MessageCircle, 
  FileText, 
  Link2, 
  Mic, 
  Palette, 
  Puzzle, 
  Library, 
  Trophy 
} from 'lucide-react';

function TestsPage() {
  // Emojilar o'rniga lucide-react ikonkalari va ranglar berildi
  const categories = [
    { id: 10, name: 'Орфография', icon: <BookOpen size={40} color="#3b82f6" strokeWidth={1.5} /> },
    { id: 11, name: 'Пунктуация', icon: <PenTool size={40} color="#ec4899" strokeWidth={1.5} /> },
    { id: 12, name: 'Лексика', icon: <MessageCircle size={40} color="#14b8a6" strokeWidth={1.5} /> },
    { id: 13, name: 'Фразеология', icon: <FileText size={40} color="#f59e0b" strokeWidth={1.5} /> },
    { id: 14, name: 'Синтаксис', icon: <Link2 size={40} color="#8b5cf6" strokeWidth={1.5} /> },
    { id: 15, name: 'Культура речи', icon: <Mic size={40} color="#ef4444" strokeWidth={1.5} /> },
    { id: 16, name: 'Стили речи', icon: <Palette size={40} color="#06b6d4" strokeWidth={1.5} /> },
    { id: 17, name: 'Словообразование', icon: <Puzzle size={40} color="#f97316" strokeWidth={1.5} /> },
    { id: 18, name: 'Общий тест', icon: <Library size={40} color="#6366f1" strokeWidth={1.5} /> },
    {
      id: 19,
      name: 'Итоговый тест',
      icon: <Trophy size={48} color="#ffffff" strokeWidth={1.5} />, // Yashil fonga oq rang
      fullWidth: true,
    },
  ];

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

      <h1 className="tests-title">
        Тесты по русскому языку
      </h1>

      <p className="tests-subtitle">
        Выберите раздел для прохождения тестирования
      </p>

      <div className="tests-grid">
        {categories.map((item) => (
          <Link
            key={item.id}
            to={`/test-category/${item.id}`}
            className={`test-category ${
              item.fullWidth ? 'olympiad-card' : ''
            }`}
          >
            <div className="test-category-icon">
              {item.icon}
            </div>

            <h3>{item.name}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default TestsPage;