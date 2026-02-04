export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
}

const KEY_TO_DIRECTION = {
  ArrowUp: DIRECTIONS.UP,
  ArrowDown: DIRECTIONS.DOWN,
  ArrowLeft: DIRECTIONS.LEFT,
  ArrowRight: DIRECTIONS.RIGHT,
  w: DIRECTIONS.UP,
  a: DIRECTIONS.LEFT,
  s: DIRECTIONS.DOWN,
  d: DIRECTIONS.RIGHT,
  W: DIRECTIONS.UP,
  A: DIRECTIONS.LEFT,
  S: DIRECTIONS.DOWN,
  D: DIRECTIONS.RIGHT,
}

const positionKey = (pos) => `${pos.x},${pos.y}`

const isSamePosition = (a, b) => a.x === b.x && a.y === b.y

export const isOppositeDirection = (a, b) =>
  a.x + b.x === 0 && a.y + b.y === 0

export const directionFromKey = (key) => KEY_TO_DIRECTION[key]

export const spawnFood = (snake, gridSize, rng = Math.random) => {
  const occupied = new Set(snake.map(positionKey))
  const free = []
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`
      if (!occupied.has(key)) {
        free.push({ x, y })
      }
    }
  }

  if (free.length === 0) {
    return null
  }

  const index = Math.floor(rng() * free.length)
  return free[index]
}

export const createInitialState = (gridSize, rng = Math.random) => {
  const center = Math.floor(gridSize / 2)
  const snake = [
    { x: center + 1, y: center },
    { x: center, y: center },
    { x: center - 1, y: center },
  ]
  const direction = DIRECTIONS.RIGHT
  const food = spawnFood(snake, gridSize, rng)

  return {
    snake,
    direction,
    pendingDirection: direction,
    food,
    score: 0,
    isGameOver: false,
    isWin: false,
  }
}

export const stepGame = (state, gridSize, rng = Math.random) => {
  if (state.isGameOver || state.isWin) {
    return state
  }

  const nextDirection = isOppositeDirection(
    state.direction,
    state.pendingDirection
  )
    ? state.direction
    : state.pendingDirection

  const head = state.snake[0]
  const nextHead = {
    x: head.x + nextDirection.x,
    y: head.y + nextDirection.y,
  }

  const hitWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= gridSize ||
    nextHead.y >= gridSize
  if (hitWall) {
    return { ...state, direction: nextDirection, isGameOver: true }
  }

  const willEat = state.food && isSamePosition(nextHead, state.food)
  const bodyToCheck = willEat
    ? state.snake
    : state.snake.slice(0, state.snake.length - 1)

  if (bodyToCheck.some((segment) => isSamePosition(segment, nextHead))) {
    return { ...state, direction: nextDirection, isGameOver: true }
  }

  const nextSnake = willEat
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, -1)]

  if (!willEat) {
    return { ...state, snake: nextSnake, direction: nextDirection }
  }

  const nextFood = spawnFood(nextSnake, gridSize, rng)
  const isWin = nextFood === null

  return {
    ...state,
    snake: nextSnake,
    direction: nextDirection,
    food: nextFood,
    score: state.score + 1,
    isWin,
    isGameOver: isWin ? false : state.isGameOver,
  }
}
