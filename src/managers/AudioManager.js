export default class AudioManager {
    constructor(scene) {
        this.scene = scene;
        this.sounds = new Map();
        this.musicVolume = 0.7;
        this.sfxVolume = 0.8;
        this.currentMusic = null;
        this.isMuted = false;
        this.audioContext = null;
        
        // Audio states for different game phases
        this.audioStates = {
            MENU: 'menu',
            BATTLE: 'battle',
            VICTORY: 'victory',
            DEFEAT: 'defeat'
        };
        
        this.currentState = this.audioStates.MENU;
        
        // Load saved settings
        this.loadSettings();
    }
    
    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('superstrike_settings');
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                if (settings.musicVolume !== undefined) {
                    this.musicVolume = settings.musicVolume;
                }
                if (settings.sfxVolume !== undefined) {
                    this.sfxVolume = settings.sfxVolume;
                }
                if (settings.muted !== undefined) {
                    this.isMuted = settings.muted;
                    console.log(`AudioManager: Loaded mute state: ${this.isMuted}`);
                    
                    // Apply mute state immediately if muted
                    if (this.isMuted) {
                        this.scene.sound.pauseAll();
                        console.log('AudioManager: Paused all audio due to muted state');
                    }
                }
            }
        } catch (error) {
            console.log('Failed to load audio settings from localStorage');
        }
    }
    
    preload() {
        try {
          console.log("AudioManager: Starting audio preload...");

          // Load audio files with error handling
          const audioFiles = [
            { key: "bgm_menu", path: "assets/audio/entry.wav" },
            { key: "bgm_battle", path: "assets/audio/battle.wav" },
            { key: "sfx_unit_spawn", path: "assets/audio/spawn.wav" },
            { key: "sfx_tower_capture", path: "assets/audio/coins.wav" },
            { key: "sfx_button_click", path: "assets/audio/clicker.wav" },
            { key: "sfx_unit_move", path: "assets/audio/marching.mp3" },
            { key: "sfx_tower_level_up", path: "assets/audio/levelup.wav" },
            { key: "sfx_victory", path: "assets/audio/coins.wav" },
            { key: "sfx_defeat", path: "assets/audio/clicker.wav" },
            { key: "sfx_connection_created", path: "assets/audio/clicker.wav" },
            { key: "sfx_connection_removed", path: "assets/audio/clicker.wav" },
          ];

          audioFiles.forEach((audio) => {
            try {
              this.scene.load.audio(audio.key, audio.path);
              console.log(
                `AudioManager: Loaded ${audio.key} from ${audio.path}`
              );
            } catch (error) {
              console.warn(`AudioManager: Failed to load ${audio.key}:`, error);
            }
          });

          console.log("AudioManager: Audio preload completed");
        } catch (error) {
          console.error("AudioManager: Critical error during preload:", error);
          // Don't let audio errors crash the game
        }
    }
    
    playMusic(key, loop = true, fadeIn = true) {
        if (this.isMuted) {
            console.log(`AudioManager: Skipping music playback for '${key}' - audio is muted`);
            return;
        }
        
        // Check if we're already playing the same music
        if (this.currentMusic && this.currentMusic.key === key && this.currentMusic.isPlaying) {
            console.log(`AudioManager: Already playing '${key}', skipping duplicate playback`);
            return; // Already playing this music, don't restart
        }
        
        console.log(`AudioManager: Playing music '${key}'`);
        
        if (this.currentMusic) {
            if (fadeIn) {
                // Fade out current music
                this.scene.tweens.add({
                    targets: this.currentMusic,
                    volume: 0,
                    duration: 1000,
                    ease: 'Power2',
                    onComplete: () => {
                        this.currentMusic.stop();
                        this.playNewMusic(key, loop);
                    }
                });
            } else {
                this.currentMusic.stop();
                this.playNewMusic(key, loop);
            }
        } else {
            this.playNewMusic(key, loop);
        }
    }
    
    playNewMusic(key, loop) {
        this.currentMusic = this.scene.sound.add(key, {
            volume: 0, // Start at 0 for fade in
            loop: loop
        });
        
        // Store the key for comparison
        this.currentMusic.key = key;
        
        this.currentMusic.play();
        
        // Fade in new music
        this.scene.tweens.add({
            targets: this.currentMusic,
            volume: this.musicVolume,
            duration: 1000,
            ease: 'Power2'
        });
    }
    
    playSFX(key, volume = null) {
        if (this.isMuted) return;
        
        const sound = this.scene.sound.add(key, {
            volume: volume !== null ? volume : this.sfxVolume
        });
        sound.play();
        
        // Clean up sound after playing
        sound.once('complete', () => {
            sound.destroy();
        });
    }
    
    // Game state audio management
    setAudioState(state) {
        if (this.currentState === state) return;
        
        this.currentState = state;
        
        switch (state) {
            case this.audioStates.MENU:
                this.playMusic('bgm_menu', true, true);
                break;
            case this.audioStates.BATTLE:
                this.playMusic('bgm_battle', true, true);
                break;
            case this.audioStates.VICTORY:
                this.playMusic('sfx_victory', false, false);
                break;
            case this.audioStates.DEFEAT:
                this.playMusic('sfx_defeat', false, false);
                break;
        }
    }
    
    // Specific game sound effects
    playUnitSpawn() {
        this.playSFX('sfx_unit_spawn');
    }
    
    playTowerCapture() {
        this.playSFX('sfx_tower_capture');
    }
    
    playUnitMove() {
        this.playSFX('sfx_unit_move', 0.6); // Slightly quieter
    }
    
    playTowerLevelUp() {
        this.playSFX('sfx_tower_level_up');
    }
    
    playConnectionCreated() {
        this.playSFX('sfx_connection_created');
    }
    
    playConnectionRemoved() {
        this.playSFX('sfx_connection_removed');
    }
    
    setMusicVolume(volume) {
        console.log(`AudioManager: Setting music volume to ${volume}`);
        this.musicVolume = volume;
        if (this.currentMusic) {
            this.currentMusic.setVolume(volume);
            console.log(`AudioManager: Updated current music volume to ${volume}`);
        } else {
            console.log(`AudioManager: No current music to update`);
        }
    }
    
    setSFXVolume(volume) {
        console.log(`AudioManager: Setting SFX volume to ${volume}`);
        this.sfxVolume = volume;
    }
    
    toggleMute() {
        this.isMuted = !this.isMuted;
        
        if (this.isMuted) {
            this.scene.sound.pauseAll();
        } else {
            this.scene.sound.resumeAll();
        }
        
        return this.isMuted;
    }
    
    getMuteState() {
        return this.isMuted;
    }
    
    getCurrentMusicKey() {
        return this.currentMusic ? this.currentMusic.key : null;
    }
    
    isPlayingMusic(key) {
        return this.currentMusic && this.currentMusic.key === key && this.currentMusic.isPlaying;
    }
    
    // Clean up
    destroy() {
        if (this.currentMusic) {
            this.currentMusic.destroy();
        }
        this.sounds.clear();
    }
}