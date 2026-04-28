import { useEffect, useMemo, useState } from 'react';

const WORLD_WIDTH = 960;
const GROUND_Y = 260;
const GRAVITY = 1.1;
const JUMP_POWER = -16;
const PLAYER_SPEED = 6;

const initialObstacles = [
  { id: 1, x: 220, width: 42, height: 42 },
  { id: 2, x: 430, width: 56, height: 56 },
  { id: 3, x: 670, width: 42, height: 42 }
];

const initialCoins = [
  { id: 1, x: 170, y: 190, collected: false },
  { id: 2, x: 360, y: 150, collected: false },
  { id: 3, x: 540, y: 190, collected: false },
  { id: 4, x: 760, y: 170, collected: false }
];

function App() {
  const [playerX, setPlayerX] = useState(50);
  const [playerY, setPlayerY] = useState(GROUND_Y);
  const [velocityY, setVelocityY] = useState(0);
  const [isJumping, setIsJumping] = useState(false);
  const [keys, setKeys] = useState({ left: false, right: false });
  const [coins, setCoins] = useState(initialCoins);
  const [gameOver, setGameOver] = useState(false);
  const [gameClear, setGameClear] = useState(false);

  const score = useMemo(
    () => coins.filter((coin) => coin.collected).length,
    [coins]
  );

  // 키보드 입력 처리
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') setKeys((prev) => ({ ...prev, left: true }));
      if (e.key === 'ArrowRight') setKeys((prev) => ({ ...prev, right: true }));

      if ((e.key === ' ' || e.key === 'ArrowUp') && !isJumping && !gameOver && !gameClear) {
        setVelocityY(JUMP_POWER);
        setIsJumping(true);
      }

      if (e.key.toLowerCase() === 'r') {
        resetGame();
      }
    };

    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft') setKeys((prev) => ({ ...prev, left: false }));
      if (e.key === 'ArrowRight') setKeys((prev) => ({ ...prev, right: false }));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isJumping, gameOver, gameClear]);

  // 게임 루프
  useEffect(() => {
    const timer = setInterval(() => {
      if (gameOver || gameClear) return;

      setPlayerX((prevX) => {
        let nextX = prevX;
        if (keys.left) nextX -= PLAYER_SPEED;
        if (keys.right) nextX += PLAYER_SPEED;
        return Math.max(0, Math.min(WORLD_WIDTH - 48, nextX));
      });

      setPlayerY((prevY) => {
        const nextVelocity = velocityY + GRAVITY;
        const nextY = prevY + nextVelocity;

        setVelocityY(nextVelocity);

        if (nextY >= GROUND_Y) {
          setVelocityY(0);
          setIsJumping(false);
          return GROUND_Y;
        }

        return nextY;
      });
    }, 16);

    return () => clearInterval(timer);
  }, [keys, velocityY, gameOver, gameClear]);

  // 장애물 충돌
  useEffect(() => {
    const playerRect = { x: playerX, y: playerY, w: 46, h: 46 };

    for (const obstacle of initialObstacles) {
      const obstacleRect = {
        x: obstacle.x,
        y: GROUND_Y + 46 - obstacle.height,
        w: obstacle.width,
        h: obstacle.height
      };

      const collided =
        playerRect.x < obstacleRect.x + obstacleRect.w &&
        playerRect.x + playerRect.w > obstacleRect.x &&
        playerRect.y < obstacleRect.y + obstacleRect.h &&
        playerRect.y + playerRect.h > obstacleRect.y;

      if (collided) {
        setGameOver(true);
        break;
      }
    }
  }, [playerX, playerY]);

  // 코인 획득 + 클리어 체크
  useEffect(() => {
    setCoins((prevCoins) =>
      prevCoins.map((coin) => {
        if (coin.collected) return coin;

        const touched =
          Math.abs(playerX + 18 - coin.x) < 24 && Math.abs(playerY + 16 - coin.y) < 24;

        return touched ? { ...coin, collected: true } : coin;
      })
    );
  }, [playerX, playerY]);

  useEffect(() => {
    if (score === initialCoins.length && !gameOver) {
      setGameClear(true);
    }
  }, [score, gameOver]);

  const resetGame = () => {
    setPlayerX(50);
    setPlayerY(GROUND_Y);
    setVelocityY(0);
    setIsJumping(false);
    setKeys({ left: false, right: false });
    setCoins(initialCoins);
    setGameOver(false);
    setGameClear(false);
  };

  return (
    <div className="page">
      <h1>🍄 미니 마리오 스타일 점프 게임</h1>
      <p className="help">← → 이동 / Space 또는 ↑ 점프 / R 재시작</p>

      <div className="hud">
        <span>점수: {score} / {initialCoins.length}</span>
        {gameOver && <span className="badge danger">게임 오버!</span>}
        {gameClear && <span className="badge clear">게임 클리어 🎉</span>}
      </div>

      <div className="game-world">
        <div className="ground" />

        {initialObstacles.map((obstacle) => (
          <div
            key={obstacle.id}
            className="obstacle"
            style={{
              left: obstacle.x,
              width: obstacle.width,
              height: obstacle.height
            }}
          />
        ))}

        {coins.map(
          (coin) =>
            !coin.collected && (
              <div
                key={coin.id}
                className="coin"
                style={{ left: coin.x, top: coin.y }}
                title="코인"
              />
            )
        )}

        <div className="goal" title="도착 지점">🏁</div>

        <div
          className="player"
          style={{
            transform: `translate(${playerX}px, ${playerY}px)`
          }}
        >
          🧑
        </div>
      </div>

      <button type="button" onClick={resetGame} className="restart-btn">
        다시 시작
      </button>
    </div>
  );
}

export default App;
