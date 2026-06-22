import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function TestCategory() {
  const { id } = useParams()

  const [category, setCategory] = useState(null)
  const [questionsCount, setQuestionsCount] =
    useState(0)

  useEffect(() => {
    getCategory()
  }, [])

  async function getCategory() {
    const { data } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', id)
      .single()

    setCategory(data)

    const { count } = await supabase
      .from('questions')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('lesson_id', id)

    setQuestionsCount(count)
  }

  if (!category)
    return (
      <div className="container">
        <h2>Загрузка...</h2>
      </div>
    )

  return (
    <div className="container">
      <h1>{category.title}</h1>

      <p className="subtitle">
        Количество вопросов: {questionsCount}
      </p>

      <div
        className="card"
        style={{
          maxWidth: '700px',
          margin: '0 auto',
          textAlign: 'center',
        }}
      >
        <h2>{category.title}</h2>

        <p
          style={{
            color: '#6b7280',
            marginTop: '15px',
          }}
        >
          {category.content}
        </p>

        <Link
          to={`/test/${id}`}
          className="test-card"
          style={{
            marginTop: '25px',
            display: 'inline-block',
          }}
        >
          Начать тест
        </Link>
      </div>
    </div>
  )
}

export default TestCategory