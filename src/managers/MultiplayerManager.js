export default class MultiplayerManager {
    constructor(scene) {
        this.scene = scene;
        this.isMultiplayer = false;
        this.roomId = null;
        this.players = new Map();
        this.localPlayerId = null;
        this.gameState = 'waiting'; // waiting, playing, finished
        
        // WebSocket connection (placeholder for real implementation)
        this.socket = null;
        this.isConnected = false;
        
        // Multiplayer settings
        this.maxPlayers = 4;
        this.syncInterval = 100; // Sync every 100ms
        this.interpolationDelay = 50; // 50ms interpolation delay
        
        // Game state synchronization
        this.lastSyncTime = 0;
        this.pendingActions = [];
        
        console.log('🌐 Multiplayer manager initialized');
    }
    
    // Initialize multiplayer connection
    async initializeMultiplayer(roomId = null) {
        try {
            if (roomId) {
                await this.joinRoom(roomId);
            } else {
                await this.createRoom();
            }
            
            this.isMultiplayer = true;
            this.setupMultiplayerSync();
            console.log('✅ Multiplayer initialized successfully');
            
        } catch (error) {
            console.error('❌ Failed to initialize multiplayer:', error);
            this.isMultiplayer = false;
        }
    }
    
    // Create a new multiplayer room
    async createRoom() {
        // Simulate room creation (replace with real WebSocket implementation)
        this.roomId = this.generateRoomId();
        this.localPlayerId = this.generatePlayerId();
        
        // Add local player
        this.players.set(this.localPlayerId, {
            id: this.localPlayerId,
            name: 'Player 1',
            team: this.scene.TEAMS.PLAYER,
            isLocal: true,
            towers: [],
            score: 0,
            ready: true
        });
        
        console.log(`🏠 Created room: ${this.roomId}`);
        return this.roomId;
    }
    
    // Join an existing room
    async joinRoom(roomId) {
        // Simulate joining room (replace with real WebSocket implementation)
        this.roomId = roomId;
        this.localPlayerId = this.generatePlayerId();
        
        // Add local player
        this.players.set(this.localPlayerId, {
            id: this.localPlayerId,
            name: 'Player 2',
            team: this.scene.TEAMS.PLAYER,
            isLocal: true,
            towers: [],
            score: 0,
            ready: true
        });
        
        // Simulate other players
        this.addSimulatedPlayer('Player 3', this.scene.TEAMS.ENEMY);
        this.addSimulatedPlayer('Player 4', this.scene.TEAMS.NEUTRAL);
        
        console.log(`🚪 Joined room: ${roomId}`);
    }
    
    // Add simulated player for testing
    addSimulatedPlayer(name, team) {
        const playerId = this.generatePlayerId();
        this.players.set(playerId, {
            id: playerId,
            name: name,
            team: team,
            isLocal: false,
            towers: [],
            score: 0,
            ready: true
        });
    }
    
    // Setup multiplayer synchronization
    setupMultiplayerSync() {
        // Sync game state at regular intervals
        this.scene.time.addEvent({
            delay: this.syncInterval,
            callback: this.syncGameState,
            callbackScope: this,
            loop: true
        });
        
        // Handle player actions
        this.scene.input.on('pointerdown', this.onPlayerAction, this);
    }
    
    // Synchronize game state with other players
    syncGameState() {
        if (!this.isMultiplayer || !this.isConnected) return;
        
        const gameState = this.captureGameState();
        this.broadcastGameState(gameState);
        
        this.lastSyncTime = this.scene.time.now;
    }
    
    // Capture current game state
    captureGameState() {
        return {
            timestamp: this.scene.time.now,
            playerId: this.localPlayerId,
            towers: this.scene.towers.map(tower => ({
                id: tower.id,
                x: tower.x,
                y: tower.y,
                team: tower.team,
                units: tower.units,
                level: tower.level || 1
            })),
            connections: this.scene.connections.map(conn => ({
                sourceId: conn.source.id,
                targetId: conn.target.id,
                team: conn.team
            })),
            powerUps: this.scene.powerUpManager ? this.scene.powerUpManager.powerUps.map(pu => ({
                id: pu.id,
                x: pu.x,
                y: pu.y,
                type: pu.type
            })) : [],
            score: this.scene.gameProgress ? this.scene.gameProgress.score : 0
        };
    }
    
    // Broadcast game state to other players
    broadcastGameState(gameState) {
        // Simulate broadcasting (replace with real WebSocket implementation)
        this.players.forEach((player, playerId) => {
            if (playerId !== this.localPlayerId && !player.isLocal) {
                this.processRemoteGameState(playerId, gameState);
            }
        });
    }
    
    // Process game state from remote player
    processRemoteGameState(playerId, gameState) {
        const remotePlayer = this.players.get(playerId);
        if (!remotePlayer) return;
        
        // Update remote player's game state
        remotePlayer.lastGameState = gameState;
        remotePlayer.lastUpdateTime = this.scene.time.now;
        
        // Interpolate remote player's actions
        this.interpolateRemotePlayer(playerId, gameState);
    }
    
    // Interpolate remote player actions
    interpolateRemotePlayer(playerId, gameState) {
        // Find differences and apply them with interpolation
        const remoteTowers = gameState.towers;
        const localTowers = this.scene.towers;
        
        remoteTowers.forEach(remoteTower => {
            const localTower = localTowers.find(t => t.id === remoteTower.id);
            
            if (localTower && localTower.team !== remoteTower.team) {
                // Tower ownership changed - interpolate the change
                this.interpolateTowerChange(localTower, remoteTower);
            }
        });
    }
    
    // Interpolate tower ownership change
    interpolateTowerChange(localTower, remoteTower) {
        // Create smooth transition for tower ownership change
        const oldTeam = localTower.team;
        const newTeam = remoteTower.team;
        
        // Visual transition effect
        this.scene.createTowerEffect(localTower, this.getTeamColor(newTeam), 0.8);
        
        // Update tower after short delay for smooth transition
        this.scene.time.delayedCall(this.interpolationDelay, () => {
            localTower.team = newTeam;
            localTower.units = remoteTower.units;
            
            // Update tower appearance
            this.updateTowerAppearance(localTower, newTeam);
            
            console.log(`🌐 Tower ${localTower.id} ownership changed: ${oldTeam} -> ${newTeam}`);
        });
    }
    
    // Update tower appearance for new team
    updateTowerAppearance(tower, newTeam) {
        // Update tower color and appearance based on team
        if (tower.container) {
            // Remove old container
            tower.container.destroy();
        }
        
        // Create new container with new team appearance
        tower.container = this.scene.createTowerContainer(
            tower.x, tower.y, newTeam, tower.units, tower.id, tower.level
        );
        
        // Update tower reference
        const towerIndex = this.scene.towers.indexOf(tower);
        if (towerIndex !== -1) {
            this.scene.towers[towerIndex] = tower.container;
        }
    }
    
    // Handle player actions in multiplayer
    onPlayerAction(pointer) {
        if (!this.isMultiplayer) return;
        
        // Capture player action for synchronization
        const action = this.capturePlayerAction(pointer);
        if (action) {
            this.broadcastPlayerAction(action);
        }
    }
    
    // Capture player action
    capturePlayerAction(pointer) {
        const clickedObject = this.scene.input.hitTest(pointer.x, pointer.y);
        
        if (clickedObject && clickedObject.type === 'tower') {
            return {
                type: 'tower_click',
                playerId: this.localPlayerId,
                towerId: clickedObject.id,
                timestamp: this.scene.time.now,
                position: { x: pointer.x, y: pointer.y }
            };
        }
        
        return null;
    }
    
    // Broadcast player action to other players
    broadcastPlayerAction(action) {
        // Simulate broadcasting (replace with real WebSocket implementation)
        this.players.forEach((player, playerId) => {
            if (playerId !== this.localPlayerId && !player.isLocal) {
                this.processRemoteAction(playerId, action);
            }
        });
    }
    
    // Process remote player action
    processRemoteAction(playerId, action) {
        // Handle remote player actions (e.g., show indicators)
        if (action.type === 'tower_click') {
            this.showRemotePlayerAction(playerId, action);
        }
    }
    
    // Show remote player action indicator
    showRemotePlayerAction(playerId, action) {
        const remotePlayer = this.players.get(playerId);
        if (!remotePlayer) return;
        
        // Create visual indicator of remote player action
        const indicator = this.scene.add.graphics();
        indicator.fillStyle(this.getTeamColor(remotePlayer.team), 0.6);
        indicator.fillCircle(action.position.x, action.position.y, 20);
        
        // Animate indicator
        this.scene.tweens.add({
            targets: indicator,
            scaleX: 2,
            scaleY: 2,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                indicator.destroy();
            }
        });
        
        console.log(`🌐 Remote player ${remotePlayer.name} performed action: ${action.type}`);
    }
    
    // Get team color for visual effects
    getTeamColor(team) {
        const colors = {
            [this.scene.TEAMS.PLAYER]: 0x0000FF,    // Blue
            [this.scene.TEAMS.ENEMY]: 0xFF0000,     // Red
            [this.scene.TEAMS.NEUTRAL]: 0xFFFF00    // Yellow
        };
        
        return colors[team] || 0xFFFFFF;
    }
    
    // Generate unique room ID
    generateRoomId() {
        return 'room_' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }
    
    // Generate unique player ID
    generatePlayerId() {
        return 'player_' + Math.random().toString(36).substr(2, 9);
    }
    
    // Get multiplayer status
    getMultiplayerStatus() {
        return {
            isMultiplayer: this.isMultiplayer,
            roomId: this.roomId,
            playerCount: this.players.size,
            maxPlayers: this.maxPlayers,
            localPlayerId: this.localPlayerId,
            gameState: this.gameState
        };
    }
    
    // Get player list
    getPlayerList() {
        return Array.from(this.players.values()).map(player => ({
            id: player.id,
            name: player.name,
            team: player.team,
            isLocal: player.isLocal,
            score: player.score,
            ready: player.ready
        }));
    }
    
    // Start multiplayer game
    startMultiplayerGame() {
        if (!this.isMultiplayer) return false;
        
        // Check if all players are ready
        const allReady = Array.from(this.players.values()).every(p => p.ready);
        if (!allReady) {
            console.log('❌ Not all players are ready');
            return false;
        }
        
        this.gameState = 'playing';
        console.log('🎮 Multiplayer game started!');
        
        // Notify all players
        this.broadcastGameStart();
        
        return true;
    }
    
    // Broadcast game start
    broadcastGameStart() {
        // Simulate broadcasting (replace with real WebSocket implementation)
        this.players.forEach((player, playerId) => {
            if (playerId !== this.localPlayerId) {
                console.log(`🌐 Notified ${player.name} that game has started`);
            }
        });
    }
    
    // End multiplayer game
    endMultiplayerGame() {
        if (!this.isMultiplayer) return;
        
        this.gameState = 'finished';
        console.log('🏁 Multiplayer game ended');
        
        // Clean up multiplayer resources
        this.cleanupMultiplayer();
    }
    
    // Clean up multiplayer resources
    cleanupMultiplayer() {
        // Stop synchronization
        if (this.syncEvent) {
            this.syncEvent.destroy();
        }
        
        // Clear players
        this.players.clear();
        
        // Reset state
        this.isMultiplayer = false;
        this.roomId = null;
        this.localPlayerId = null;
        this.gameState = 'waiting';
        
        console.log('🧹 Multiplayer resources cleaned up');
    }
    
    // Disconnect from multiplayer
    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.isConnected = false;
        }
        
        this.cleanupMultiplayer();
        console.log('🔌 Disconnected from multiplayer');
    }
    
    // Clean up
    destroy() {
        this.disconnect();
        console.log('🌐 Multiplayer manager destroyed');
    }
}
