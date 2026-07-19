// State tracking matrix to avoid globally scattered counter primitives
const gameState = {
    player: 0,
    cpu: 0,
    allowedWeapons: ['rock', 'paper', 'scissors'],
    mapping: { rock: '🪨', paper: '📄', scissors: '✂️' }
};

// Cached DOM references for lifecycle mutations
const nodes = {
    pScore: document.getElementById('player-score'),
    cScore: document.getElementById('cpu-score'),
    status: document.getElementById('status-display'),
    pMirror: document.getElementById('player-mirror'),
    cMirror: document.getElementById('cpu-mirror'),
    controls: document.querySelector('.controls-grid'),
    resetBtn: document.getElementById('reset-session')
};

// Initialize persistent state layer safely
(function initSession() {
    const cachedData = localStorage.getItem('rps_analytics');
    if (cachedData) {
        const parsed = JSON.parse(cachedData);
        gameState.player = parsed.player || 0;
        gameState.cpu = parsed.cpu || 0;
        syncDataView();
    }
})();

function syncDataView() {
    nodes.pScore.textContent = gameState.player;
    nodes.cScore.textContent = gameState.cpu;
}

function commitStateToStorage() {
    localStorage.setItem('rps_analytics', JSON.stringify({
        player: gameState.player,
        cpu: gameState.cpu
    }));
}

function processTurnOutcome(playerPick, cpuPick) {
    if (playerPick === cpuPick) return 'DRAW';
    
    const winConditions = {
        rock: 'scissors',
        paper: 'rock',
        scissors: 'paper'
    };

    return winConditions[playerPick] === cpuPick ? 'PLAYER_WIN' : 'CPU_WIN';
}

function executeRound(playerChoice) {
    const rngIndex = Math.floor(Math.random() * gameState.allowedWeapons.length);
    const cpuChoice = gameState.allowedWeapons[rngIndex];

    nodes.pMirror.textContent = gameState.mapping[playerChoice];
    nodes.cMirror.textContent = gameState.mapping[cpuChoice];

    const outcome = processTurnOutcome(playerChoice, cpuChoice);

    if (outcome === 'PLAYER_WIN') {
        gameState.player++;
        nodes.status.textContent = `Success: ${playerChoice} overrides ${cpuChoice}.`;
        nodes.status.style.borderLeftColor = '#22c55e';
    } else if (outcome === 'CPU_WIN') {
        gameState.cpu++;
        nodes.status.textContent = `Defeat: ${cpuChoice} compromises ${playerChoice}.`;
        nodes.status.style.borderLeftColor = '#ef4444';
    } else {
        nodes.status.textContent = `Stalemate: Dual selection of ${playerChoice}.`;
        nodes.status.style.borderLeftColor = '#38bdf8';
    }

    syncDataView();
    commitStateToStorage();
}

// Declarative event delegation pipeline
nodes.controls.addEventListener('click', (e) => {
    const targetButton = e.target.closest('.weapon-btn');
    if (!targetButton) return;
    
    const intent = targetButton.dataset.weapon;
    executeRound(intent);
});

nodes.resetBtn.addEventListener('click', () => {
    gameState.player = 0;
    gameState.cpu = 0;
    nodes.pMirror.textContent = '—';
    nodes.cMirror.textContent = '—';
    nodes.status.textContent = 'Analytics flushed. Select weapon to restart.';
    nodes.status.style.borderLeftColor = '#334155';
    syncDataView();
    commitStateToStorage();
});