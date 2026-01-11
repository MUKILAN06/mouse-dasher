import { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import './index.css';

function App() {
  const [gameActive, setGameActive] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(parseInt(localStorage.getItem('mouse-dasher-hs')) || 0);
  const [gameState, setGameState] = useState('menu'); // menu, playing, gameover

  const startGame = () => {
    setGameActive(true);
    setGameState('playing');
  };

  const handleGameOver = (finalScore) => {
    setGameActive(false);
    setGameState('gameover');
    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('mouse-dasher-hs', finalScore);
    }
  };

  return (
    <>
      <GameCanvas active={gameActive} onGameOver={handleGameOver} />

      {!gameActive && (
        <div style={{
          position: 'absolute', zIndex: 10,
          color: '#000', textAlign: 'center', pointerEvents: 'none',
          top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          background: 'rgba(255,255,255,0.9)', padding: '2rem',
          border: '2px solid #000'
        }}>
          <h1 style={{
            fontSize: '4rem', margin: '0 0 1rem', textTransform: 'uppercase'
          }}>
            MOUSE DASHER
          </h1>

          {gameState === 'gameover' && (
            <div style={{ marginBottom: '2rem' }}>
              <p style={{ fontSize: '2rem', margin: 0 }}>Score: {score}</p>
              <p style={{ color: '#000', opacity: 0.6 }}>High Score: {highScore}</p>
            </div>
          )}

          <button
            onClick={startGame}
            style={{
              pointerEvents: 'auto',
              background: '#000',
              border: '2px solid #000',
              color: '#fff',
              fontSize: '1.5rem',
              padding: '1rem 3rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontWeight: 'bold'
            }}
            onMouseEnter={e => {
              e.target.style.background = '#fff';
              e.target.style.color = '#000';
            }}
            onMouseLeave={e => {
              e.target.style.background = '#000';
              e.target.style.color = '#fff';
            }}
          >
            {gameState === 'gameover' ? 'RETRY' : 'START'}
          </button>

          <p style={{ marginTop: '2rem', opacity: 1, fontWeight: 500 }}>Mouse to move • Avoid shapes</p>
        </div>
      )}
    </>
  )
}

export default App;
