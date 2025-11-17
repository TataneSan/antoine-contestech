"use client"
import { useMemo, useState, useId } from 'react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'

export function Quiz({ question, choices, answerIndex, explanation }: {
  question: string
  choices: string[]
  answerIndex: number
  explanation?: string
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [show, setShow] = useState(false)
  const qId = useId()

  const isCorrect = useMemo(
    () => selected !== null && selected === answerIndex,
    [selected, answerIndex]
  )

  const onVerify = () => setShow(true)
  const onReset = () => { setSelected(null); setShow(false) }

  return (
    <Card className="p-0">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 h-6 w-6 shrink-0 rounded-md bg-gradient-to-r from-blue-500 to-violet-500 text-white flex items-center justify-center shadow" aria-hidden>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor"><path strokeWidth="1.8" d="M12 6v6l4 2"/></svg>
          </div>
          <div className="text-slate-900 dark:text-slate-100 font-medium text-base leading-snug" id={`${qId}-legend`}>
            {question}
          </div>
        </div>

        <fieldset aria-describedby={`${qId}-hint`}>
          <legend className="sr-only">{question}</legend>
          <div className="space-y-2" role="radiogroup" aria-labelledby={`${qId}-legend`}>
            {choices.map((c, i) => {
              const isSelected = selected === i
              const isCorrectChoice = show && i === answerIndex
              const isIncorrectChoice = show && isSelected && i !== answerIndex

            const border = isCorrectChoice
              ? 'border-green-500'
              : isIncorrectChoice
              ? 'border-red-500'
              : isSelected && !show
              ? 'border-blue-500'
              : 'border-slate-200 dark:border-slate-700'

            const bg = isCorrectChoice
              ? 'bg-green-50 dark:bg-green-900/20'
              : isIncorrectChoice
              ? 'bg-red-50 dark:bg-red-900/20'
              : isSelected && !show
              ? 'bg-blue-50 dark:bg-blue-900/20'
              : 'bg-white dark:bg-slate-900'

              return (
                <label
                  key={i}
                  className={`group relative flex items-center gap-3 rounded-lg border ${border} ${bg} px-3 py-2 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 focus-within:ring-2 ring-blue-500`}
                >
                  <input
                    type="radio"
                    className="sr-only"
                    name={qId}
                    checked={isSelected}
                    onChange={() => { setSelected(i); setShow(false) }}
                    disabled={show}
                    aria-checked={isSelected}
                  />
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${isCorrectChoice ? 'border-green-600' : isIncorrectChoice ? 'border-red-600' : isSelected ? 'border-blue-600' : 'border-slate-400 dark:border-slate-600'} bg-white dark:bg-slate-900`}
                    aria-hidden
                  >
                    <span className={`${isSelected ? (isCorrectChoice ? 'bg-green-600' : isIncorrectChoice ? 'bg-red-600' : 'bg-blue-600') : 'bg-transparent'} block h-2.5 w-2.5 rounded-full transition-colors`}/>
                  </span>
                  <span className="text-sm text-slate-800 dark:text-slate-200">
                    {c}
                  </span>
                  {isCorrectChoice && (
                    <span className="ml-auto flex items-center gap-1 text-green-700 dark:text-green-400 text-sm" aria-label="Bonne réponse">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor"><path strokeWidth="2" d="M20 6L9 17l-5-5"/></svg>
                    </span>
                  )}
                  {isIncorrectChoice && (
                    <span className="ml-auto flex items-center gap-1 text-red-700 dark:text-red-400 text-sm" aria-label="Mauvaise réponse">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor"><path strokeWidth="2" d="M18 6L6 18M6 6l12 12"/></svg>
                    </span>
                  )}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex items-center gap-3">
          {!show ? (
            <Button size="sm" onClick={onVerify} disabled={selected === null}>
              Vérifier
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={onReset}>
              Réessayer
            </Button>
          )}
          <span
            id={`${qId}-hint`}
            className={`sr-only`}
            aria-live="polite"
          >
            {show ? (isCorrect ? 'Réponse correcte' : 'Réponse incorrecte') : ''}
          </span>
          {show && (
            <span className={`${isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'} text-sm font-medium`}>
              {isCorrect ? 'Correct' : 'Incorrect'}
            </span>
          )}
        </div>

        {show && explanation && (
          <div
            className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 text-sm text-slate-700 dark:text-slate-300"
            role="note"
            aria-live="polite"
          >
            {explanation}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
