import './PlayerPanel.css';

export default function PlayerPanel({ players, currentPlayerIndex }) {
  return (
    <div className="player-panel">
      {players.map((p, idx) => (
        <div
          key={p.id}
          className={`player-card ${idx === currentPlayerIndex ? 'player-card-active' : ''} ${p.bankrupt ? 'player-card-bankrupt' : ''}`}
          style={{ borderColor: p.character.color }}
        >
          <div className="player-avatar" style={{ background: p.character.color }}>
            {p.character.emoji}
          </div>
          <div className="player-info">
            <div className="player-name">{p.name}</div>
            <div className="player-char-name">{p.character.name}</div>
            <div className="player-money">{p.bankrupt ? 'Phá sản' : `${p.money.toLocaleString('vi-VN')}.000đ`}</div>
            {p.inJail && <div className="player-jail-badge">🚔 Đang ở tù</div>}
            {p.getOutOfJailCards > 0 && (
              <div className="player-card-badge">🎫 x{p.getOutOfJailCards} thẻ ra tù</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
