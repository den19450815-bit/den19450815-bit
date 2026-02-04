import { useEffect, useMemo, useState } from 'react'
import './App.css'
import {
  createInitialState,
  directionFromKey,
  isOppositeDirection,
  stepGame,
} from './snakeLogic'

const GRID_SIZE = 20
const TICK_MS = 140

const positionKey = (pos) => `${pos.x},${pos.y}`

function App() {
  const [game, setGame] = useState(() => createInitialState(GRID_SIZE))
  const [isPaused, setIsPaused] = useState(false)

  const restart = () => {
    setGame(createInitialState(GRID_SIZE))
    setIsPaused(false)
  }

  const setDirection = (direction) => {
    if (!direction) {
      return
    }
    setGame((prev) => {
      if (isOppositeDirection(prev.direction, direction)) {
        return prev
      }
      return { ...prev, pendingDirection: direction }
    })
  }

  const togglePause = () => {
    setIsPaused((prev) => !prev)
  }

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault()
        togglePause()
        return
      }
      if (event.key === 'r' || event.key === 'R') {
        restart()
        return
      }
      const direction = directionFromKey(event.key)
      if (direction) {
        event.preventDefault()
        setDirection(direction)
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => {
    if (game.isGameOver || game.isWin || isPaused) {
      return
    }
    const id = setInterval(() => {
      setGame((prev) => stepGame(prev, GRID_SIZE))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [game.isGameOver, game.isWin, isPaused])

  const snakeSet = useMemo(() => {
    return new Set(game.snake.map(positionKey))
  }, [game.snake])

  const headKey = positionKey(game.snake[0])
  const foodKey = game.food ? positionKey(game.food) : null

  const statusClass = game.isWin
    ? 'you-win'
    : game.isGameOver
      ? 'game-over'
      : isPaused
        ? 'paused'
        : 'playing'

  const statusText = game.isWin
    ? 'You win!'
    : game.isGameOver
      ? 'Game over'
      : isPaused
        ? 'Paused'
        : 'Playing'

  return (
    <main className="snake-app">
      <header className="hud">
        <div>
          <h1>Snake</h1>
          <p className="subtitle">Arrow keys or WASD to move.</p>
        </div>
        <div className="stats">
          <div className="stat">
            <span className="label">Score</span>
            <span className="value">{game.score}</span>
          </div>
          <div className={`status ${statusClass}`}>
            {statusText}
          </div>
        </div>
      </header>

      <section className="board-wrap">
        <div
          className="board"
          style={{ '--grid-size': GRID_SIZE }}
          role="grid"
          aria-label="Snake game board"
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
            const x = index % GRID_SIZE
            const y = Math.floor(index / GRID_SIZE)
            const key = `${x},${y}`
            const isSnake = snakeSet.has(key)
            const isHead = key === headKey
            const isFood = key === foodKey
            const className = [
              'cell',
              isSnake ? 'snake' : '',
              isHead ? 'head' : '',
              isFood ? 'food' : '',
            ]
              .filter(Boolean)
              .join(' ')
            return <div key={key} className={className} />
          })}
        </div>
      </section>

      <section className="controls">
        <button className="btn" onClick={togglePause} type="button">
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <button className="btn" onClick={restart} type="button">
          Restart
        </button>
      </section>

      <section className="dpad" aria-label="Directional controls">
        <button
          className="btn ghost"
          onClick={() => setDirection({ x: 0, y: -1 })}
          type="button"
        >
          Up
        </button>
        <div className="dpad-row">
          <button
            className="btn ghost"
            onClick={() => setDirection({ x: -1, y: 0 })}
            type="button"
          >
            Left
          </button>
          <button
            className="btn ghost"
            onClick={() => setDirection({ x: 1, y: 0 })}
            type="button"
          >
            Right
          </button>
        </div>
        <button
          className="btn ghost"
          onClick={() => setDirection({ x: 0, y: 1 })}
          type="button"
        >
          Down
        </button>
      </section>

      <footer className="help">
        <p>
          Press <strong>Space</strong> to pause and <strong>R</strong> to
          restart.
        </p>
      </footer>
    </main>
  )
}

export default App
