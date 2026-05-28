import { useState, useEffect } from 'react'
import './App.css'

const SHEET_URL = "https://script.google.com/macros/s/AKfycbzF5FfitrgI9R6dO3oJdjqC7WhFTiskj6TMOZyDk_K9qsWHfBKIkEpgzXn5dAqS2iAUkQ/exec"

function scoreMessage(correct, total) {
  const pct = correct / total
  if (pct === 1) return "Perfect score! You're a true nature expert."
  if (pct >= 0.75) return "Great work — you clearly love the natural world."
  if (pct >= 0.5) return "Solid effort! There's more to discover out there."
  return "Nature is full of surprises — keep exploring!"
}

const LETTERS = ['A', 'B', 'C', 'D']

export default function App() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [correct, setCorrect] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const callbackName = 'quizCallback_' + Date.now()
    const script = document.createElement('script')

    script.src = `${SHEET_URL}?callback=${callbackName}`
    script.onerror = () => {
      setError('Failed to load questions. Check your sheet URL.')
      setLoading(false)
    }

    window[callbackName] = (data) => {
      try {
        if (!data.cards) throw new Error("No 'cards' field in response")
        const formatted = data.cards.map((row, index) => ({
          id: row.id || `card-${index + 1}`,
          q: row.question,
          opts: [row.option_a, row.option_b, row.option_c, row.option_d],
          answer: ['a', 'b', 'c', 'd'].indexOf(row.answer.toLowerCase()),
        }))
        setQuestions(formatted)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
        delete window[callbackName]
        document.body.removeChild(script)
      }
    }

    document.body.appendChild(script)

    return () => {
      if (document.body.contains(script)) document.body.removeChild(script)
      delete window[callbackName]
    }
  }, [])

  function choose(i) {
    if (selected !== null) return
    setSelected(i)
    if (i === questions[current].answer) setCorrect(c => c + 1)
  }

  function next() {
    if (current === questions.length - 1) {
      setDone(true)
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
    }
  }

  function restart() {
    setCurrent(0)
    setSelected(null)
    setCorrect(0)
    setDone(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="bg-white border border-stone-200 rounded-2xl p-16 text-center">
          <p className="text-green-600 text-xs tracking-widest uppercase mb-3">Loading</p>
          <p className="text-stone-400 text-sm">Fetching questions…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="bg-white border border-red-200 rounded-2xl p-16 text-center">
          <p className="text-red-500 text-xs tracking-widest uppercase mb-3">Error</p>
          <p className="text-stone-500 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  const q = questions[current]
  const answered = selected !== null
  const progress = (current / questions.length) * 100

  if (done) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center">
            <p className="text-green-600 text-xs tracking-widest uppercase mb-2">Results</p>
            <p className="text-6xl font-light text-green-700 mt-4 mb-1">{correct}/{questions.length}</p>
            <p className="text-stone-400 text-sm mb-8">questions correct</p>
            <div className="flex gap-3 mb-8">
              {[
                { val: `${Math.round((correct / questions.length) * 100)}%`, lbl: 'accuracy' },
                { val: correct, lbl: 'correct' },
                { val: questions.length - correct, lbl: 'missed' },
              ].map(({ val, lbl }) => (
                <div key={lbl} className="flex-1 bg-green-50 rounded-xl p-4">
                  <p className="text-2xl font-medium text-green-800">{val}</p>
                  <p className="text-xs text-green-600 mt-0.5">{lbl}</p>
                </div>
              ))}
            </div>
            <p className="text-stone-600 mb-8">{scoreMessage(correct, questions.length)}</p>
            <button
              onClick={restart}
              className="bg-green-700 text-green-50 px-8 py-3 rounded-xl text-sm tracking-wide
                         hover:bg-green-800 active:scale-[0.98] transition-all duration-150"
            >
              Play again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">

        <div className="text-center mb-8">
          <p className="text-green-600 text-xs tracking-[0.25em] uppercase mb-2">Nature trivia</p>
          <h1 className="text-stone-800 text-3xl font-normal">How well do you know the natural world?</h1>
          <div className="mt-3 mx-auto w-12 h-px bg-green-400/60" />
        </div>

        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-stone-400 text-xs tracking-widest uppercase">
            Question {current + 1} of {questions.length}
          </span>
          <span className="text-stone-400 text-xs">{correct} correct so far</span>
        </div>

        <div className="h-1 bg-stone-200 rounded-full mb-6 overflow-hidden">
          <div
            className="h-full bg-green-600 rounded-full transition-all duration-400"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-6 mb-4 shadow-sm">
          <p className="text-stone-800 text-lg leading-relaxed">{q.q}</p>
        </div>

        <div className="flex flex-col gap-2.5 mb-4">
          {q.opts.map((opt, i) => {
            let cls = "flex items-center gap-3 w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-all duration-150 "
            if (!answered) {
              cls += "bg-white border-stone-200 text-stone-700 hover:border-green-400 hover:bg-green-50 cursor-pointer active:scale-[0.99]"
            } else if (i === q.answer) {
              cls += "bg-green-50 border-green-500 text-green-800"
            } else if (i === selected) {
              cls += "bg-red-50 border-red-400 text-red-800"
            } else {
              cls += "bg-white border-stone-100 text-stone-400"
            }
            return (
              <button key={i} className={cls} onClick={() => choose(i)} disabled={answered}>
                <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-medium opacity-60 shrink-0">
                  {LETTERS[i]}
                </span>
                {opt}
              </button>
            )
          })}
        </div>

        {answered && (
          <p className={`text-sm mb-4 px-1 leading-relaxed ${selected === q.answer ? 'text-green-700' : 'text-red-600'}`}>
            {selected === q.answer ? '✓ Correct! ' : '✗ Not quite. '}
          </p>
        )}

        <div className="flex justify-end">
          <button
            onClick={next}
            disabled={!answered}
            className="px-6 py-3 rounded-xl bg-green-700 text-green-50 text-sm tracking-wide
                       hover:bg-green-800 active:scale-[0.98] transition-all duration-150
                       disabled:opacity-30 disabled:cursor-default"
          >
            {current === questions.length - 1 ? 'See results' : 'Next question'} →
          </button>
        </div>

      </div>
    </div>
  )
}