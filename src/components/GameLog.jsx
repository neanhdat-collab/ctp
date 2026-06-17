import './GameLog.css';

export default function GameLog({ log }) {
  return (
    <div className="game-log" aria-live="polite">
      <div className="game-log-title">Nhật ký trận đấu</div>
      <ul>
        {log.map((entry, i) => (
          <li key={i} className={i === 0 ? 'log-latest' : ''}>{entry}</li>
        ))}
      </ul>
    </div>
  );
}
