// Game Core State Model
let gameState = {
    playerFuel: 1,
    velocityCounters: 0,
    enemyHp: 30,
    recruit: {
        attack: 1,
        defense: 2,
        isUpgraded: false,
        hasAttacked: false
    }
};

// Telemetry Logging Unit
function logEngineAction(message, hexColor = "text-zinc-400") {
    const logWindow = document.getElementById('telemetry-log');
    const systemTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const entryElement = document.createElement('div');
    entryElement.className = `${hexColor} leading-relaxed`;
    entryElement.innerHTML = `<span class="text-zinc-600">[${systemTimestamp}]</span> >> ${message}`;
    
    logWindow.appendChild(entryElement);
    logWindow.scrollTop = logWindow.scrollHeight;
}

// Transaction: Slide Armament Card Onto Target
function playArmament() {
    if (gameState.playerFuel < 1 || gameState.recruit.isUpgraded) return;

    // Mutate Data Matrix
    gameState.playerFuel -= 1;
    gameState.velocityCounters += 1;
    gameState.recruit.attack += 4;
    gameState.recruit.defense += 1;
    gameState.recruit.isUpgraded = true;

    // React Native UI Updates
    document.getElementById('fuel-display').innerText = `${gameState.playerFuel} / 1`;
    document.getElementById('velocity-display').innerText = gameState.velocityCounters;
    
    const statsContainer = document.getElementById('recruit-stats');
    statsContainer.innerText = `${gameState.recruit.attack} / ${gameState.recruit.defense}`;
    statsContainer.className = "text-2xl font-mono my-2 font-bold text-cyan-400 scale-105 transition-transform";
    
    const labelContainer = document.getElementById('recruit-mods');
    labelContainer.innerText = "⚙️ Equipped: Rail-Striker";
    labelContainer.className = "text-[10px] text-cyan-400 font-bold uppercase tracking-wider";
    
    document.getElementById('vanguard-recruit').className = "bg-zinc-950 border-2 border-cyan-500 p-4 rounded-xl text-center shadow-lg shadow-cyan-950/40 transition-all cursor-pointer";

    // Manage Buttons
    document.getElementById('btn-armament').className = "bg-zinc-950 border border-zinc-800 p-3 rounded-lg text-left opacity-30 cursor-not-allowed";
    document.getElementById('btn-armament').disabled = true;
    
    const attackButton = document.getElementById('btn-attack');
    attackButton.className = "bg-zinc-950 border border-purple-500 hover:border-purple-300 p-3 rounded-lg text-left transition-all cursor-pointer shadow-md shadow-purple-950/20";
    attackButton.disabled = false;

    logEngineAction("Event: Played [Sonic Rail-Striker] onto [Vanguard Recruit].", "text-cyan-400");
    logEngineAction("Calculated Update: Fuel decremented (-1). Velocity registry incremented (+1).", "text-zinc-500");
}

// Transaction: Execute Combat Loop Calculation
function executeAttack() {
    if (gameState.velocityCounters < 1 || gameState.recruit.hasAttacked) return;

    // Mutate Data Matrix
    gameState.velocityCounters -= 1;
    gameState.enemyHp -= gameState.recruit.attack;
    gameState.recruit.hasAttacked = true;

    // React Native UI Updates
    document.getElementById('velocity-display').innerText = gameState.velocityCounters;
    
    const enemyHpDisplay = document.getElementById('enemy-hp');
    enemyHpDisplay.innerText = gameState.enemyHp;
    enemyHpDisplay.className = "font-mono text-rose-500 font-bold animate-pulse scale-110 inline-block";

    document.getElementById('btn-attack').className = "bg-zinc-950 border border-zinc-800 p-3 rounded-lg text-left opacity-30 cursor-not-allowed";
    document.getElementById('btn-attack').disabled = true;

    logEngineAction(`Combat Event: [Vanguard Recruit] declared strike for ${gameState.recruit.attack} DMG!`, "text-purple-400");
    logEngineAction(`Database Sync: Enemy HP updated down to ${gameState.enemyHp}.`, "text-rose-400");
    
    if (gameState.enemyHp <= 25) {
        logEngineAction("🏁 SIMULATION TASK COMPLETE: Victory conditions validated seamlessly.", "text-emerald-400 font-bold");
    }
}

// Reset Sandbox Environment
function resetSandbox() {
    gameState = { playerFuel: 1, velocityCounters: 0, enemyHp: 30, recruit: { attack: 1, defense: 2, isUpgraded: false, hasAttacked: false } };
    
    document.getElementById('fuel-display').innerText = "1 / 1";
    document.getElementById('velocity-display').innerText = "0";
    document.getElementById('enemy-hp').innerText = "30";
    document.getElementById('enemy-hp').className = "font-mono text-rose-500 font-bold";
    
    const statsContainer = document.getElementById('recruit-stats');
    statsContainer.innerText = "1 / 2";
    statsContainer.className = "text-2xl font-mono my-2 font-bold text-zinc-100";
    
    const labelContainer = document.getElementById('recruit-mods');
    labelContainer.innerText = "Standard Unit";
    labelContainer.className = "text-[10px] text-zinc-500 uppercase tracking-wider font-semibold";
    
    document.getElementById('vanguard-recruit').className = "bg-zinc-950 border-2 border-dashed border-zinc-700 hover:border-amber-500/50 p-4 rounded-xl text-center transition-all cursor-pointer group";
    
    document.getElementById('btn-armament').className = "bg-zinc-950 border border-cyan-800 hover:border-cyan-400 p-3 rounded-lg text-left transition-all group shadow-md";
    document.getElementById('btn-armament').disabled = false;
    
    document.getElementById('btn-attack').className = "bg-zinc-950 border border-purple-900 hover:border-purple-500 p-3 rounded-lg text-left transition-all group shadow-md opacity-50 cursor-not-allowed";
    document.getElementById('btn-attack').disabled = true;

    document.getElementById('telemetry-log').innerHTML = "";
    logEngineAction(">> Environment reset. System ledger state: CLEARED.", "text-amber-500");
}