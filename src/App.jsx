import { useState, useCallback } from 'react';
import SetupScreen from './components/SetupScreen';
import Board from './components/Board';
import Dice from './components/Dice';
import PlayerPanel from './components/PlayerPanel';
import GameLog from './components/GameLog';
import Modal from './components/Modal';
import {
  createInitialState,
  rollDice,
  applyRoll,
  buyCurrentTile,
  skipBuy,
  endTurn,
  buildHouse,
  payJailFine,
  playJailCard,
  ownsAllInGroup,
} from './game/engine';
import { BOARD, GROUP_NAMES } from './data/board';
import './App.css';

export default function App() {
  const [state, setState] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [showBuildModal, setShowBuildModal] = useState(false);

  const handleStart = useCallback((players) => {
    setState(createInitialState(players));
  }, []);

  if (!state) {
    return <SetupScreen onStart={handleStart} />;
  }

  const player = state.players[state.currentPlayerIndex];
  const isGameOver = state.phase === 'game_over';
  const canRoll = state.phase === 'rolling' && !isGameOver;
  const pendingTileDef = state.pendingTile !== null ? BOARD[state.pendingTile] : null;

  function handleRoll() {
    if (!canRoll || rolling) return;
    setRolling(true);
    const dice = rollDice();
    // store target dice now, animate, then apply
    setTimeout(() => {
      setState((prev) => applyRoll(prev, dice));
    }, 720);
  }

  function handleRollComplete() {
    setRolling(false);
  }

  function handleBuy() {
    setState((prev) => buyCurrentTile(prev));
  }

  function handleSkipBuy() {
    setState((prev) => skipBuy(prev));
  }

  function handleEndTurn() {
    setState((prev) => endTurn(prev));
  }

  function handlePayJailFine() {
    setState((prev) => payJailFine(prev));
  }

  function handleUseJailCard() {
    setState((prev) => playJailCard(prev));
  }

  function handleBuildHouse(tileIndex) {
    setState((prev) => buildHouse(prev, tileIndex));
  }

  function handleRestart() {
    setState(null);
  }

  const myOwnedLandsWithFullGroup = state.tiles
    .map((t, idx) => ({ tile: t, idx, def: BOARD[idx] }))
    .filter(
      ({ tile, def }) =>
        def.type === 'land' && tile.owner === player.id && ownsAllInGroup(state, player.id, def.group)
    );

  return (
    <div className="app-root">
      <header className="app-header">
        <h1 className="app-logo">CỜ TỶ PHÚ <span>VIỆT NAM</span></h1>
        {!isGameOver && (
          <div className="turn-indicator" style={{ color: player.character.color }}>
            {player.character.emoji} Lượt của {player.name}
          </div>
        )}
      </header>

      <div className="app-layout">
        <aside className="side-panel side-panel-left">
          <PlayerPanel players={state.players} currentPlayerIndex={state.currentPlayerIndex} />
        </aside>

        <main className="board-area">
          <Board tiles={state.tiles} players={state.players}>
            <div className="center-controls">
              <Dice values={state.dice} rolling={rolling} onRollComplete={handleRollComplete} />

              {!isGameOver && (
                <div className="action-buttons">
                  {player.inJail && state.phase === 'rolling' && (
                    <div className="jail-actions">
                      <div className="jail-msg">🚔 Bạn đang ở tù</div>
                      <div className="jail-btn-row">
                        <button
                          className="game-btn small"
                          onClick={handlePayJailFine}
                          disabled={player.money < 50}
                        >
                          Nộp 50k để ra tù
                        </button>
                        {player.getOutOfJailCards > 0 && (
                          <button className="game-btn small" onClick={handleUseJailCard}>
                            Dùng thẻ ra tù
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {state.phase === 'rolling' && (
                    <button className="game-btn primary" onClick={handleRoll} disabled={rolling}>
                      {rolling ? 'Đang tung...' : '🎲 Tung xúc xắc'}
                    </button>
                  )}

                  {state.phase === 'resolving' && (
                    <div className="resolving-row">
                      {myOwnedLandsWithFullGroup.length > 0 && (
                        <button className="game-btn" onClick={() => setShowBuildModal(true)}>
                          🏠 Xây nhà
                        </button>
                      )}
                      <button className="game-btn primary" onClick={handleEndTurn}>
                        Kết thúc lượt ➡️
                      </button>
                    </div>
                  )}
                </div>
              )}

              {isGameOver && (
                <div className="game-over-box">
                  <div className="game-over-title">🏆 KẾT THÚC!</div>
                  <div className="game-over-winner">
                    {state.players.find((p) => p.id === state.winner)?.character.emoji}{' '}
                    {state.players.find((p) => p.id === state.winner)?.name} thắng cuộc!
                  </div>
                  <button className="game-btn primary" onClick={handleRestart}>
                    Chơi lại
                  </button>
                </div>
              )}
            </div>
          </Board>
        </main>

        <aside className="side-panel side-panel-right">
          <GameLog log={state.log} />
        </aside>
      </div>

      {pendingTileDef && (
        <Modal title={`Ô ${pendingTileDef.name}`} onClose={handleSkipBuy}>
          <p className="modal-text">
            {pendingTileDef.type === 'land' && `Đây là đất thuộc nhóm "${GROUP_NAMES[pendingTileDef.group]}".`}
            {pendingTileDef.type === 'station' && 'Đây là một bến xe / sân bay.'}
            {pendingTileDef.type === 'company' && 'Đây là một công ty dịch vụ.'}
          </p>
          <p className="modal-price">Giá mua: <strong>{pendingTileDef.price}.000đ</strong></p>
          <p className="modal-balance">Số dư của bạn: <strong>{player.money}.000đ</strong></p>
          <div className="modal-actions">
            <button
              className="game-btn primary"
              onClick={handleBuy}
              disabled={player.money < pendingTileDef.price}
            >
              Mua ngay
            </button>
            <button className="game-btn ghost" onClick={handleSkipBuy}>
              Không mua
            </button>
          </div>
        </Modal>
      )}

      {showBuildModal && (
        <Modal title="Xây nhà / Khách sạn" onClose={() => setShowBuildModal(false)}>
          <p className="modal-balance">Số dư của bạn: <strong>{player.money}.000đ</strong></p>
          <div className="build-list">
            {myOwnedLandsWithFullGroup.map(({ tile, idx, def }) => (
              <div key={idx} className="build-row">
                <div className="build-info">
                  <div className="build-name">{def.name}</div>
                  <div className="build-houses">
                    {tile.houses === 5 ? '🏨 Khách sạn' : `🏠 x${tile.houses} nhà`}
                  </div>
                </div>
                <button
                  className="game-btn small"
                  onClick={() => handleBuildHouse(idx)}
                  disabled={tile.houses >= 5 || player.money < def.houseCost}
                >
                  Xây ({def.houseCost}k)
                </button>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
