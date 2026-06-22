function About() {
  return (
    <div className="container">
      <div className="card">
        <div
          style={{
            fontSize: '80px',
            textAlign: 'center',
          }}
        >
          👨‍💻
        </div>

        <h1>О разработчике</h1>

        <p className="subtitle">
          Информация об авторе проекта
        </p>

        <h2>
          Сафарбоев Умрбек Элмурод угли
        </h2>

        <p>
          Студент Ургенчского
          государственного педагогического
          института.
        </p>

        <p>
          Направление: Русский язык и
          литература.
        </p>

        <p>
          Тема дипломной работы:
        </p>

        <p>
          «Использование интерактивных
          технологий на уроках русского
          языка и литературы в средней
          школе».
        </p>

        <h3>
          Использованные технологии:
        </h3>

        <ul>
          <li>React</li>
          <li>Vite</li>
          <li>Supabase</li>
          <li>JavaScript</li>
        </ul>
      </div>
    </div>
  )
}

export default About