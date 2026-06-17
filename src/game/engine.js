import { BOARD, TOTAL_TILES, STARTING_MONEY, SALARY_PASS_GO, JAIL_FINE, CHANCE_CARDS, CHEST_CARDS } from '../data/board';

export function createInitialState(players) {
  // players: [{id, name, character}]
  const tiles = BOARD.map(() => ({ owner: null, houses: 0 }));
  const playerStates = players.map((p) => ({
    id: p.id,
    name: p.name,
    character: p.character,
    money: STARTING_MONEY,
    position: 0,
    inJail: false,
    jailTurns: 0,
    bankrupt: false,
    getOutOfJailCards: 0,
  }));

  return {
    players: playerStates,
    tiles,
    currentPlayerIndex: 0,
    dice: [1, 1],
    phase: 'rolling', // rolling | moving | resolving | buy_decision | build_decision | game_over
    log: ['Trò chơi bắt đầu! Chúc các tỷ phú tương lai gặp nhiều may mắn.'],
    pendingTile: null,
    doublesCount: 0,
    winner: null,
    lastDiceRolledBy: null,
  };
}

function addLog(state, msg) {
  return { ...state, log: [msg, ...state.log].slice(0, 60) };
}

function currentPlayer(state) {
  return state.players[state.currentPlayerIndex];
}

function updatePlayer(state, playerId, patch) {
  return {
    ...state,
    players: state.players.map((p) => (p.id === playerId ? { ...p, ...patch } : p)),
  };
}

function nextActivePlayerIndex(state, fromIndex) {
  const n = state.players.length;
  let idx = fromIndex;
  for (let i = 0; i < n; i++) {
    idx = (idx + 1) % n;
    if (!state.players[idx].bankrupt) return idx;
  }
  return fromIndex;
}

function countActivePlayers(state) {
  return state.players.filter((p) => !p.bankrupt).length;
}

function ownedGroupCount(state, ownerId, group) {
  return state.tiles.reduce((count, tile, idx) => {
    const tileDef = BOARD[idx];
    if (tileDef.type === 'land' && tileDef.group === group && tile.owner === ownerId) {
      return count + 1;
    }
    return count;
  }, 0);
}

function groupTotalCount(group) {
  return BOARD.filter((t) => t.type === 'land' && t.group === group).length;
}

function ownsAllInGroup(state, ownerId, group) {
  return ownedGroupCount(state, ownerId, group) === groupTotalCount(group);
}

function ownedStationsCount(state, ownerId) {
  return state.tiles.reduce((count, tile, idx) => {
    if (BOARD[idx].type === 'station' && tile.owner === ownerId) return count + 1;
    return count;
  }, 0);
}

function ownedCompaniesCount(state, ownerId) {
  return state.tiles.reduce((count, tile, idx) => {
    if (BOARD[idx].type === 'company' && tile.owner === ownerId) return count + 1;
    return count;
  }, 0);
}

export function calcRent(state, tileIndex, diceSum) {
  const tileDef = BOARD[tileIndex];
  const tile = state.tiles[tileIndex];
  if (!tile.owner) return 0;

  if (tileDef.type === 'land') {
    if (tile.houses === 0 && ownsAllInGroup(state, tile.owner, tileDef.group)) {
      return tileDef.rent[0] * 2;
    }
    return tileDef.rent[tile.houses];
  }
  if (tileDef.type === 'station') {
    const count = ownedStationsCount(state, tile.owner);
    return tileDef.rentByCount[Math.min(count - 1, tileDef.rentByCount.length - 1)];
  }
  if (tileDef.type === 'company') {
    const count = ownedCompaniesCount(state, tile.owner);
    const mult = tileDef.multiplier[Math.min(count - 1, tileDef.multiplier.length - 1)];
    return diceSum * mult;
  }
  return 0;
}

function moveToHelper(state, playerId, dest) {
  const player = state.players.find((p) => p.id === playerId);
  let passedGo = false;
  if (dest < player.position) passedGo = true; // wrapped around
  let st = updatePlayer(state, playerId, { position: dest });
  if (passedGo) {
    st = updatePlayer(st, playerId, { money: st.players.find((p) => p.id === playerId).money + SALARY_PASS_GO });
    st = addLog(st, `${player.name} đi qua Vạch xuất phát, nhận ${SALARY_PASS_GO}.000đ.`);
  }
  return resolveTileLanding(st, playerId, dest, true);
}

function helpersForCard(state, playerId) {
  return {
    moveTo: (dest) => {
      return { __customState: moveToHelper(state, playerId, dest) };
    },
    moveRelative: (delta) => {
      const player = state.players.find((p) => p.id === playerId);
      let dest = (player.position + delta + TOTAL_TILES) % TOTAL_TILES;
      let st = updatePlayer(state, playerId, { position: dest });
      st = resolveTileLanding(st, playerId, dest, false);
      return { __customState: st };
    },
    sendToJail: () => {
      let st = updatePlayer(state, playerId, { position: 10, inJail: true, jailTurns: 0 });
      st = addLog(st, `${state.players.find((p) => p.id === playerId).name} bị tống vào nhà tù!`);
      return { __customState: st };
    },
    payPerBuilding: (perHouse, perHotel) => {
      const player = state.players.find((p) => p.id === playerId);
      let total = 0;
      state.tiles.forEach((tile) => {
        if (tile.owner === playerId) {
          if (tile.houses === 5) total += perHotel;
          else total += tile.houses * perHouse;
        }
      });
      return { money: player.money - total };
    },
    collectFromAll: (amount) => {
      let st = state;
      state.players.forEach((p) => {
        if (p.id !== playerId && !p.bankrupt) {
          st = updatePlayer(st, p.id, { money: st.players.find((pp) => pp.id === p.id).money - amount });
        }
      });
      const player = st.players.find((p) => p.id === playerId);
      const totalGain = amount * (state.players.filter((p) => p.id !== playerId && !p.bankrupt).length);
      st = updatePlayer(st, playerId, { money: player.money + totalGain });
      return { __customState: st };
    },
    moveToNearestStation: () => {
      const player = state.players.find((p) => p.id === playerId);
      const stations = BOARD.map((t, i) => (t.type === 'station' ? i : -1)).filter((i) => i >= 0);
      let dest = stations.find((s) => s > player.position);
      if (dest === undefined) dest = stations[0];
      let st = updatePlayer(state, playerId, { position: dest });
      st = resolveTileLanding(st, playerId, dest, dest < player.position);
      return { __customState: st };
    },
  };
}

function resolveTileLanding(state, playerId, tileIndex, allowChainEvents) {
  const tileDef = BOARD[tileIndex];
  let st = state;
  const player = () => st.players.find((p) => p.id === playerId);

  if (tileDef.type === 'land' || tileDef.type === 'station' || tileDef.type === 'company') {
    const tile = st.tiles[tileIndex];
    if (!tile.owner) {
      st = { ...st, pendingTile: tileIndex, phase: 'buy_decision' };
      st = addLog(st, `${player().name} đang ở ô ${tileDef.name} (chưa có chủ).`);
    } else if (tile.owner !== playerId) {
      const rent = calcRent(st, tileIndex, st.dice[0] + st.dice[1]);
      st = updatePlayer(st, playerId, { money: player().money - rent });
      const owner = st.players.find((p) => p.id === tile.owner);
      st = updatePlayer(st, tile.owner, { money: owner.money + rent });
      st = addLog(st, `${player().name} trả ${rent}.000đ tiền thuê cho ${owner.name} (${tileDef.name}).`);
      st = checkBankruptcy(st, playerId);
    } else {
      st = addLog(st, `${player().name} đang ở đất của chính mình (${tileDef.name}).`);
    }
  } else if (tileDef.type === 'tax') {
    st = updatePlayer(st, playerId, { money: player().money - tileDef.amount });
    st = addLog(st, `${player().name} nộp thuế thu nhập ${tileDef.amount}.000đ.`);
    st = checkBankruptcy(st, playerId);
  } else if (tileDef.type === 'super_tax') {
    st = updatePlayer(st, playerId, { money: player().money - tileDef.amount });
    st = addLog(st, `${player().name} nộp thuế tài sản ${tileDef.amount}.000đ.`);
    st = checkBankruptcy(st, playerId);
  } else if (tileDef.type === 'go_to_jail') {
    st = updatePlayer(st, playerId, { position: 10, inJail: true, jailTurns: 0 });
    st = addLog(st, `${player().name} bị bắt và tống vào nhà tù!`);
  } else if (tileDef.type === 'chance' && allowChainEvents) {
    const card = CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)];
    st = addLog(st, `${player().name} rút thẻ Cơ hội: "${card.text}"`);
    const result = card.action(player(), helpersForCard(st, playerId));
    if (result && result.__customState) {
      st = result.__customState;
    } else if (result) {
      st = updatePlayer(st, playerId, result);
    }
    st = checkBankruptcy(st, playerId);
  } else if (tileDef.type === 'chest' && allowChainEvents) {
    const card = CHEST_CARDS[Math.floor(Math.random() * CHEST_CARDS.length)];
    st = addLog(st, `${player().name} rút thẻ Khế ước: "${card.text}"`);
    const result = card.action(player(), helpersForCard(st, playerId));
    if (result && result.__customState) {
      st = result.__customState;
    } else if (result) {
      st = updatePlayer(st, playerId, result);
    }
    st = checkBankruptcy(st, playerId);
  } else if (tileDef.type === 'go') {
    st = addLog(st, `${player().name} đang ở Vạch xuất phát.`);
  } else if (tileDef.type === 'free_parking') {
    st = addLog(st, `${player().name} nghỉ ngơi tại Công viên.`);
  } else if (tileDef.type === 'jail') {
    st = addLog(st, `${player().name} đang ghé qua Nhà tù (chỉ tham quan).`);
  }

  if (st.phase !== 'buy_decision') {
    st = { ...st, phase: 'resolving' };
  }
  return st;
}

function checkBankruptcy(state, playerId) {
  const player = state.players.find((p) => p.id === playerId);
  if (player.money < 0 && !player.bankrupt) {
    let st = updatePlayer(state, playerId, { bankrupt: true, money: 0 });
    // free all tiles owned
    st = {
      ...st,
      tiles: st.tiles.map((t) => (t.owner === playerId ? { owner: null, houses: 0 } : t)),
    };
    st = addLog(st, `💥 ${player.name} đã bị PHÁ SẢN và rời khỏi cuộc chơi!`);
    const remaining = countActivePlayers(st);
    if (remaining <= 1) {
      const winner = st.players.find((p) => !p.bankrupt);
      st = { ...st, phase: 'game_over', winner: winner ? winner.id : null };
      st = addLog(st, `🏆 ${winner ? winner.name : 'Không ai'} đã trở thành TỶ PHÚ duy nhất còn lại!`);
    }
    return st;
  }
  return state;
}

export function rollDice() {
  return [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
}

export function applyRoll(state, dice) {
  let st = { ...state, dice };
  const player = currentPlayer(st);
  const isDouble = dice[0] === dice[1];

  if (player.inJail) {
    if (isDouble) {
      st = updatePlayer(st, player.id, { inJail: false, jailTurns: 0 });
      st = addLog(st, `${player.name} đổ được đôi (${dice[0]},${dice[1]}) và thoát khỏi nhà tù!`);
    } else {
      const turns = player.jailTurns + 1;
      if (turns >= 3) {
        st = updatePlayer(st, player.id, { inJail: false, jailTurns: 0, money: player.money - JAIL_FINE });
        st = addLog(st, `${player.name} ngồi tù đủ 3 lượt, nộp phạt ${JAIL_FINE}.000đ và được thả.`);
        st = checkBankruptcy(st, player.id);
      } else {
        st = updatePlayer(st, player.id, { jailTurns: turns });
        st = addLog(st, `${player.name} vẫn ở trong tù (lượt ${turns}/3), không đổ được đôi.`);
        st = { ...st, phase: 'resolving' };
        return st;
      }
    }
  }

  const sum = dice[0] + dice[1];
  const newPos = (player.position + sum) % TOTAL_TILES;
  const passedGo = newPos < player.position;

  st = updatePlayer(st, player.id, { position: newPos });
  st = addLog(st, `${player.name} đổ xúc xắc: ${dice[0]} + ${dice[1]} = ${sum}.`);

  if (passedGo) {
    const p2 = st.players.find((p) => p.id === player.id);
    st = updatePlayer(st, player.id, { money: p2.money + SALARY_PASS_GO });
    st = addLog(st, `${player.name} đi qua Vạch xuất phát, nhận ${SALARY_PASS_GO}.000đ!`);
  }

  st = resolveTileLanding(st, player.id, newPos, true);

  if (isDouble && st.phase !== 'game_over') {
    st = { ...st, doublesCount: st.doublesCount + 1 };
    if (st.doublesCount >= 3) {
      st = updatePlayer(st, player.id, { position: 10, inJail: true, jailTurns: 0 });
      st = addLog(st, `${player.name} đổ 3 lần đôi liên tiếp — vào tù!`);
      st = { ...st, doublesCount: 0 };
    }
  }

  return st;
}

export function buyCurrentTile(state) {
  const player = currentPlayer(state);
  const tileIndex = state.pendingTile;
  const tileDef = BOARD[tileIndex];
  if (player.money < tileDef.price) return state;

  let st = updatePlayer(state, player.id, { money: player.money - tileDef.price });
  st = {
    ...st,
    tiles: st.tiles.map((t, idx) => (idx === tileIndex ? { ...t, owner: player.id } : t)),
  };
  st = addLog(st, `${player.name} đã MUA ${tileDef.name} với giá ${tileDef.price}.000đ!`);
  st = { ...st, pendingTile: null, phase: 'resolving' };
  return st;
}

export function skipBuy(state) {
  const player = currentPlayer(state);
  const tileDef = BOARD[state.pendingTile];
  let st = addLog(state, `${player.name} không mua ${tileDef.name}.`);
  st = { ...st, pendingTile: null, phase: 'resolving' };
  return st;
}

export function buildHouse(state, tileIndex) {
  const player = currentPlayer(state);
  const tileDef = BOARD[tileIndex];
  const tile = state.tiles[tileIndex];
  if (tileDef.type !== 'land') return state;
  if (tile.owner !== player.id) return state;
  if (!ownsAllInGroup(state, player.id, tileDef.group)) return state;
  if (tile.houses >= 5) return state;
  if (player.money < tileDef.houseCost) return state;

  let st = updatePlayer(state, player.id, { money: player.money - tileDef.houseCost });
  st = {
    ...st,
    tiles: st.tiles.map((t, idx) => (idx === tileIndex ? { ...t, houses: t.houses + 1 } : t)),
  };
  const label = tile.houses + 1 === 5 ? 'khách sạn' : `nhà thứ ${tile.houses + 1}`;
  st = addLog(st, `${player.name} xây ${label} trên ${tileDef.name}.`);
  return st;
}

export function endTurn(state) {
  let st = { ...state, doublesCount: 0, dice: state.dice };
  const player = currentPlayer(st);
  const wasDouble = st.dice[0] === st.dice[1];

  if (wasDouble && !player.inJail && st.phase !== 'game_over') {
    st = addLog(st, `${player.name} được đổ xúc xắc thêm lượt vì ra đôi!`);
    st = { ...st, phase: 'rolling' };
    return st;
  }

  const nextIdx = nextActivePlayerIndex(st, st.currentPlayerIndex);
  st = { ...st, currentPlayerIndex: nextIdx, phase: 'rolling', doublesCount: 0 };
  st = addLog(st, `— Lượt của ${st.players[nextIdx].name} —`);
  return st;
}

export function payJailFine(state) {
  const player = currentPlayer(state);
  if (!player.inJail || player.money < JAIL_FINE) return state;
  let st = updatePlayer(state, player.id, { money: player.money - JAIL_FINE, inJail: false, jailTurns: 0 });
  st = addLog(st, `${player.name} nộp ${JAIL_FINE}.000đ để ra tù sớm.`);
  return st;
}

export function playJailCard(state) {
  const player = currentPlayer(state);
  if (!player.inJail || !player.getOutOfJailCards) return state;
  let st = updatePlayer(state, player.id, {
    inJail: false,
    jailTurns: 0,
    getOutOfJailCards: player.getOutOfJailCards - 1,
  });
  st = addLog(st, `${player.name} dùng thẻ "Ra tù miễn phí" để thoát khỏi nhà tù.`);
  return st;
}

export { BOARD, currentPlayer, ownsAllInGroup, ownedGroupCount, groupTotalCount };
