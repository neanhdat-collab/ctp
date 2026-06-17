import { BOARD, GROUP_COLORS } from '../data/board';
import './Board.css';

// Bố trí 40 ô quanh 1 lưới 11x11.
// Góc: 0 (dưới-phải = GO), 10 (dưới-trái), 20 (trên-trái), 30 (trên-phải)
function getGridPosition(index) {
  // cạnh dưới: index 0..10 đi từ phải sang trái => col 11..1, row 11
  if (index <= 10) {
    return { row: 11, col: 11 - index };
  }
  // cạnh trái: index 10..20 đi từ dưới lên trên => row 11..1, col 1
  if (index <= 20) {
    return { row: 11 - (index - 10), col: 1 };
  }
  // cạnh trên: index 20..30 đi từ trái sang phải => col 1..11, row 1
  if (index <= 30) {
    return { row: 1, col: 1 + (index - 20) };
  }
  // cạnh phải: index 30..39(.40=0) đi từ trên xuống dưới => row 1..11, col 11
  return { row: 1 + (index - 30), col: 11 };
}

const TYPE_ICON = {
  go: '➡️',
  jail: '🚔',
  free_parking: '🌳',
  go_to_jail: '🚨',
  chance: '❓',
  chest: '📜',
  tax: '💰',
  super_tax: '🏦',
  station: '🚌',
  company: '⚡',
};

function Tile({ index, tile, tileState, playersHere, isCorner }) {
  const pos = getGridPosition(index);
  const colorBand = tile.type === 'land' ? GROUP_COLORS[tile.group] : null;

  return (
    <div
      className={`tile ${isCorner ? 'tile-corner' : ''} tile-${tile.type}`}
      style={{ gridRow: pos.row, gridColumn: pos.col }}
      title={tile.name}
    >
      {colorBand && <div className="tile-colorband" style={{ background: colorBand }} />}
      <div className="tile-body">
        {!isCorner && tile.type !== 'land' && (
          <div className="tile-icon">{TYPE_ICON[tile.type]}</div>
        )}
        <div className="tile-name">{tile.name}</div>
        {tile.type === 'land' && (
          <div className="tile-price">{tile.price}k</div>
        )}
        {(tile.type === 'station' || tile.type === 'company') && (
          <div className="tile-price">{tile.price}k</div>
        )}
        {tileState && tileState.owner && (
          <div
            className="tile-owner-flag"
            style={{ background: playersHere.ownerColor }}
            aria-label="Đã có chủ"
          />
        )}
        {tileState && tileState.houses > 0 && (
          <div className="tile-houses">
            {tileState.houses === 5 ? '🏨' : '🏠'.repeat(tileState.houses)}
          </div>
        )}
      </div>
      {playersHere.tokens.length > 0 && (
        <div className="tile-tokens">
          {playersHere.tokens.map((t) => (
            <span key={t.id} className="token" style={{ background: t.color }} title={t.name}>
              {t.emoji}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Board({ tiles, players, children }) {
  return (
    <div className="board-grid">
      {BOARD.map((tile, index) => {
        const isCorner = index === 0 || index === 10 || index === 20 || index === 30;
        const tokensHere = players.filter((p) => p.position === index && !p.bankrupt);
        const ownerPlayer = tiles[index].owner
          ? players.find((p) => p.id === tiles[index].owner)
          : null;
        return (
          <Tile
            key={index}
            index={index}
            tile={tile}
            tileState={tiles[index]}
            playersHere={{
              tokens: tokensHere.map((p) => ({
                id: p.id,
                emoji: p.character.emoji,
                color: p.character.color,
                name: p.name,
              })),
              ownerColor: ownerPlayer ? ownerPlayer.character.color : null,
            }}
            isCorner={isCorner}
          />
        );
      })}
      <div className="board-center">{children}</div>
    </div>
  );
}
