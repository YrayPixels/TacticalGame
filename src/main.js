import Phaser from 'phaser';
import GameScene from './scenes/GameScene.js';
import UIScene from './scenes/UIScene.js';
import MainMenuScene from './scenes/gameitems/mainmenu/MainMenuScence.js';
import SettingsScene from './scenes/gameitems/SettingsScene.js';
import OnboardingScene from './scenes/OnboardingScene.js';


// Game configuration
const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    parent: 'game-container',
    // backgroundColor: '#2c5530',
    scale: {
        mode: Phaser.Scale.ENVELOP,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: {
            width: 320,
            height: 480
        },
        max: {
            width: 1080,
            height: 1920
        }
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [MainMenuScene, SettingsScene, OnboardingScene, GameScene, UIScene],
    input: {
        activePointers: 3, // Support multi-touch
        smoothFactor: 0.2
    },
    render: {
        antialias: false,
        pixelArt: true
    }
};

// Create and start the game
const game = new Phaser.Game(config);

// Hide loading screen once game is ready
game.events.once('ready', () => {
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
});

// Handle visibility changes for mobile
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        game.sound.pauseAll();
    } else {
        game.sound.resumeAll();
    }
});

// Prevent context menu on right click/long press
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// Prevent zoom on double tap for mobile
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);

export default game; 