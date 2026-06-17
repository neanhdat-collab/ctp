import { useState } from 'react';
import { CHARACTERS, getRandomCharacters } from '../data/characters';
import './SetupScreen.css';

export default function SetupScreen({ onStart }) {
  const [numPlayers, setNumPlayers] = useState(2);
  const [names, setNames] = useState(['Người chơi 1', 'Người chơi 2', 'Người chơi 3', 'Người chơi 4']);
  const [assigned, setAssigned] = useState(() => getRandomCharacters(4));
  const [rolling, setRolling] = useState(false);

  function reroll() {
    setRolling(true);
    setTimeout(() => {
      setAssigned(getRandomCharacters(4));
      setRolling(false);
    }, 400);
  }

  function handleNameChange(i, value) {
    setNames((prev) => {
      const next = [...prev];
      next[i] = value;
      return next;
    });
  }

  function handleStart() {
    const players = Array.from({ length: numPlayers }, (_, i) => ({
      id: `p${i + 1}`,
      name: names[i]?.trim() || `Người chơi ${i + 1}`,
      character: assigned[i],
    }));
    onStart(players);
  }

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <div className="setup-header">
          <h1 className="setup-title">CỜ TỶ PHÚ <span>VIỆT NAM</span></h1>
          <p className="setup-sub">Mua đất, xây nhà, thu thuế — và trở thành tỷ phú duy nhất còn lại!</p>
        </div>

        <div className="setup-section">
          <label className="setup-label">Số người chơi</label>
          <div className="num-players-row">
            {[2, 3, 4].map((n) => (
              <button
                key={n}
                className={`num-btn ${numPlayers === n ? 'num-btn-active' : ''}`}
                onClick={() => setNumPlayers(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="setup-section">
          <div className="setup-label-row">
            <label className="setup-label">Nhân vật của bạn (random từ 10 nhân vật)</label>
            <button className={`reroll-btn ${rolling ? 'reroll-spin' : ''}`} onClick={reroll}>
              🎲 Random lại
            </button>
          </div>
          <div className="characters-list">
            {assigned.slice(0, numPlayers).map((char, i) => (
              <div className="character-row" key={char.id} style={{ borderColor: char.color }}>
                <div className="character-avatar" style={{ background: char.color }}>
                  {char.emoji}
                </div>
                <div className="character-details">
                  <input
                    className="name-input"
                    value={names[i]}
                    onChange={(e) => handleNameChange(i, e.target.value)}
                    placeholder={`Người chơi ${i + 1}`}
                    maxLength={16}
                  />
                  <div className="character-name">{char.name}</div>
                  <div className="character-desc">{char.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button className="start-btn" onClick={handleStart}>
          Bắt đầu chơi 🎉
        </button>

        <div className="all-characters-hint">
          <div className="hint-title">10 nhân vật có thể xuất hiện:</div>
          <div className="hint-grid">
            {CHARACTERS.map((c) => (
              <span key={c.id} className="hint-chip" title={c.desc}>
                {c.emoji} {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
