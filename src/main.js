import Phaser from 'phaser';
import GameScene from './scenes/GameScene.js';
import UIScene from './scenes/UIScene.js';
import MainMenuScene from './scenes/gameitems/mainmenu/MainMenuScence.js';
import SettingsScene from './scenes/gameitems/SettingsScene.js';
import OnboardingScene from './scenes/OnboardingScene.js';
import ToastManager from './managers/ToastManager.js';

// Game configuration
const config = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  parent: "game-container",
  backgroundColor: "#2c5530",
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    min: {
      width: 320,
      height: 480,
    },
    max: {
      width: 1920,
      height: 1080,
    },
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  scene: [MainMenuScene, SettingsScene, OnboardingScene, GameScene, UIScene],
  input: {
    activePointers: 3, // Support multi-touch
    smoothFactor: 0.2,
  },
  render: {
    antialias: false,
    pixelArt: true,
  },
  dom: {
    createContainer: true,
  },
};

// Create and start the game
const game = new Phaser.Game(config);

// Initialize Toast Manager
const toastManager = new ToastManager();

// Make toast manager globally accessible for all scenes
window.toastManager = toastManager;

console.log("🎮 Phaser game instance created");
console.log("🍞 Toast notification system initialized");

// Handle screen orientation changes and window resize
const onChangeScreen = () => {
  console.log("🔄 Screen size changed, calling resize...");
  game.scale.resize(window.innerWidth, window.innerHeight);

  // Get current active scene and call resize if available
  const currentScene =
    game.scene.getScene("MainMenuScene") ||
    game.scene.getScene("OnboardingScene") ||
    game.scene.getScene("GameScene");

  if (currentScene && typeof currentScene.resize === "function") {
    try {
      currentScene.resize();
    } catch (error) {
      console.log("Resize error:", error);
      toastManager.error(`Resize error: ${error.message}`, 4000);
    }
  }
};

// Add event listeners for responsiveness
const _orientation =
  screen.orientation || screen.mozOrientation || screen.msOrientation;
if (_orientation) {
  _orientation.addEventListener("change", onChangeScreen);
}

window.addEventListener("resize", onChangeScreen);

// Hide loading screen once game is ready
game.events.once("ready", () => {
  console.log("🎯 Game is ready, hiding loading screen...");
  const loadingElement = document.getElementById("loading");
  if (loadingElement) {
    loadingElement.style.display = "none";
    console.log("✅ Loading screen hidden");
  } else {
    console.log("⚠️ Loading element not found");
  }

  // Initial resize call
  onChangeScreen();
});

// Add scene start event listener
game.events.on("start", (scene) => {
  console.log(`🎬 Scene started: ${scene.key}`);
});

// Add scene create event listener
game.events.on("create", (scene) => {
  console.log(`🏗️ Scene created: ${scene.key}`);
  
  // Show welcome toast for main scenes
  if (scene.key === 'MainMenuScene') {
    toastManager.success('Welcome to Tactical Game!', 3000);
  } else if (scene.key === 'GameScene') {
    toastManager.info('Game started! Good luck commander!', 3000);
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

// Global error handler with toast notifications
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    if (window.toastManager) {
        window.toastManager.error(`An error occurred: ${event.error?.message || 'Unknown error'}`, 6000);
    }
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    if (window.toastManager) {
        window.toastManager.warning(`Operation failed: ${event.reason?.message || 'Unknown error'}`, 6000);
    }
});

export default game; 