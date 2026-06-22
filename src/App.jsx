import './App.css'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from 'react-router-dom'

// Zamonaviy bildirishnomalar (Toaster) kutubxonasini chaqiramiz
import { Toaster } from 'react-hot-toast'

import { 
  BookOpen, 
  Palette, 
  Hash, 
  Activity, 
  User, 
  Compass, 
  Trophy, 
  Info,
  FileSignature
} from 'lucide-react'

import Lesson from './pages/Lesson'
import Test from './pages/Test'
import TestsPage from './pages/TestsPage'
import TestCategory from './pages/TestCategory'
import Admin from './pages/Admin'
import Rating from './pages/Rating'
import About from './pages/About'

function Home() {
  const topics = [
    {
      name: 'Имя существительное',
      icon: <BookOpen size={38} color="#4f46e5" strokeWidth={1.5} />,
    },
    {
      name: 'Имя прилагательное',
      icon: <Palette size={38} color="#ec4899" strokeWidth={1.5} />,
    },
    {
      name: 'Имя числительное',
      icon: <Hash size={38} color="#0ea5e9" strokeWidth={1.5} />,
    },
    {
      name: 'Глагол',
      icon: <Activity size={38} color="#f97316" strokeWidth={1.5} />,
    },
    {
      name: 'Местоимение',
      icon: <User size={38} color="#8b5cf6" strokeWidth={1.5} />,
    },
    {
      name: 'Наречие',
      icon: <Compass size={38} color="#14b8a6" strokeWidth={1.5} />,
    },
    {
      name: 'Рейтинг',
      icon: <Trophy size={38} color="#d97706" strokeWidth={1.5} />,
      rating: true,
    },
    {
      name: 'О проекте',
      icon: <Info size={38} color="#2563eb" strokeWidth={1.5} />,
      about: true,
    },
  ]

  return (
    <div className="container">
      <h1 className="header-title">Русский язык</h1>

      <p className="subtitle">
        Интерактивная образовательная платформа
      </p>

      <Link
        to="/tests"
        className="test-card"
      >
        <div className="card-icon">
          <FileSignature size={48} color="#ffffff" strokeWidth={1.5} />
        </div>

        <h3>ТЕСТЫ И ЭКЗАМЕНЫ</h3>

        <p style={{ color: '#e0e7ff', margin: 0, fontSize: '18px' }}>
          Проверка знаний по всем разделам русского языка
        </p>
      </Link>

      <div className="cards">
        {topics.map((topic) => (
          <Link
            key={topic.name}
            to={
              topic.rating
                ? '/rating'
                : topic.about
                ? '/about'
                : `/lesson/${encodeURIComponent(topic.name)}`
            }
            className={`card ${topic.rating || topic.about ? 'special-card' : ''}`}
          >
            <div className="card-icon">
              {topic.icon}
            </div>

            <h3>{topic.name}</h3>
          </Link>
        ))}
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      {/* Saytning istalgan joyida chiroyli xabarlar chiqishi uchun Toaster o'rnatildi */}
      <Toaster 
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          style: {
            borderRadius: '16px',
            background: '#ffffff',
            color: '#0f172a',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            fontSize: '16px',
            fontWeight: '600',
            padding: '16px 24px'
          },
        }}
      />
      <Routes>
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/lesson/:title"
          element={<Lesson />}
        />

        <Route
          path="/tests"
          element={<TestsPage />}
        />

        <Route
          path="/test-category/:id"
          element={<TestCategory />}
        />

        <Route
          path="/test/:id"
          element={<Test />}
        />

        <Route
          path="/admin"
          element={<Admin />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/rating"
          element={<Rating />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App