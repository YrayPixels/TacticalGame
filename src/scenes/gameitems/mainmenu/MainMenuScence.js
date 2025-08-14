import Phaser from 'phaser';
import LayoutHelper from '../../../utils/LayoutHelper.js';
import UIContainer from '../../../utils/UIContainer.js';
import StyleSystem from '../../../utils/StyleSystem.js';
import AudioManager from '../../../managers/AudioManager.js';
import ImageManager from '../../../managers/ImageManager.js';

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: "MainMenuScene" });
  }

  preload() {
    // Load background image
    this.load.image("menu-background", "assets/bg/loader.jpg");

    // Initialize and load managers
    this.audio = new AudioManager(this);
    this.audio.preload();

    this.images = new ImageManager(this);
    this.images.preload();
  }

  async create() {
    try {
      console.log("🎬 MainMenuScene create() started");

      // Initialize all CSS-like systems
      this.layout = new LayoutHelper(this);
      this.styles = new StyleSystem();
      console.log("✅ CSS systems initialized");

      // Initialize managers
      this.audio = new AudioManager(this);
      this.images = new ImageManager(this);
      console.log("✅ Managers initialized");

      // Load custom font and wait for it to be ready
      console.log("🔤 Loading custom font...");
      await this.loadCustomFont();
      console.log("✅ Custom font loaded");

      // Load and apply saved settings
      this.loadAndApplySettings();
      console.log("✅ Settings loaded");

      // Create the main menu after font is loaded
      console.log("🎨 Creating main menu...");
      this.createMenu();
      console.log("✅ Main menu created");

      // Add keyboard shortcuts
      this.addKeyboardShortcuts();
      console.log("✅ Keyboard shortcuts added");

      // Try to play background music
      try {
        console.log("MainMenuScene: Attempting to play background music");
        this.audio.playMusic("bgm_menu");
      } catch (error) {
        console.log("Failed to play background music:", error);
      }

      console.log("🎉 MainMenuScene create() completed");
    } catch (error) {
      console.error("❌ Critical error in MainMenuScene create():", error);
      // Show error message to user
      this.showErrorMessage(
        "Failed to create main menu. Please refresh the page."
      );
    }
  }

  loadAndApplySettings() {
    try {
      const savedSettings = localStorage.getItem("superstrike_settings");
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);

        // Apply audio settings
        if (settings.musicVolume !== undefined) {
          this.audio.setMusicVolume(settings.musicVolume);
        }
        if (settings.sfxVolume !== undefined) {
          this.audio.setSFXVolume(settings.sfxVolume);
        }

        // Note: Mute state is handled automatically by AudioManager in its constructor
        // No need to manually sync it here
      }
    } catch (error) {
      console.log("Failed to load settings from localStorage");
    }
  }

  async loadCustomFont() {
    console.log("Loading custom font Xirod using FontFace API...");

    try {
      // Create and load the font using FontFace API
      const font = new FontFace("Xirod", "url(assets/font/Xirod.otf)");

      // Wait for the font to load
      await font.load();
      console.log("✅ Font loaded successfully");

      // Add the font to the document
      document.fonts.add(font);
      console.log("✅ Font added to document fonts");

      // Wait a bit more to ensure font is fully available
      await document.fonts.ready;
      console.log("✅ Document fonts ready");

      // Verify the font is available
      if (document.fonts.check("12px Xirod")) {
        console.log("✅ Xirod font is now available for use!");
      } else {
        console.log("❌ Xirod font not available, using fallback");
      }
    } catch (error) {
      console.error("❌ Error loading font:", error);
      console.log("⚠️ Continuing with fallback fonts...");
    }
  }

  createMenu() {
    // Create background image with proper cover scaling
    const background = this.add.image(0, 0, "menu-background");
    background.setOrigin(0, 0);

    // Calculate proper scale to cover the screen (like CSS background-size: cover)
    const scaleX = this.scale.width / background.width;
    const scaleY = this.scale.height / background.height;
    const scale = Math.max(scaleX, scaleY);

    background.setScale(scale);

    // Center the background if it's larger than screen
    if (scaleX > scaleY) {
      // Background is wider than screen, center horizontally
      background.setX((this.scale.width - background.width * scale) / 2);
    } else {
      // Background is taller than screen, center vertically
      background.setY((this.scale.height - background.height * scale) / 2);
    }

    // Add a semi-transparent overlay for better text readability
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.5);
    overlay.fillRect(0, 0, this.scale.width, this.scale.height);

    // Add subtle animated background elements
    this.createBackgroundEffects();

    // Create main container
    const mainContainer = new UIContainer(this);
    mainContainer.center();

    // Create title with game-like styling
    const title = this.createGameTitle("Super\nStrike", -150);

    // Create button container with manual positioning
    const buttonContainer = this.add.container(0, 0);

    // Create main menu buttons with game-like design
    const menuButtons = [
      {
        text: "PLAY GAME",
        action: () => this.handlePlayGame(),
        color: 0x4caf50,
      },
      {
        text: "SETTINGS",
        action: () => this.scene.start("SettingsScene"),
        color: 0x2196f3,
      },
      {
        text: "HOW TO PLAY",
        action: () => this.showHowToPlay(),
        color: 0xff9800,
      },
    ];

    // Position buttons manually to avoid overlap
    menuButtons.forEach((button, index) => {
      const gameButton = this.createGameButton(
        button.text,
        button.action,
        button.color
      );
      gameButton.setScale(0);
      gameButton.setPosition(0, index * 80); // Increased from 60 to 80 for taller buttons
      buttonContainer.add(gameButton);

      // Staggered animation for buttons
      this.tweens.add({
        targets: gameButton,
        scale: 1,
        duration: 600,
        delay: 300 + index * 200,
        ease: "Back.easeOut",
        easeParams: [1.7],
      });
    });

    // Add everything to main container
    mainContainer.addChild(title);
    mainContainer.addChild(buttonContainer);

    // Add version info directly to scene (not in container) for bottom positioning
    this.createVersionText();
  }

  createGameTitle(text, yOffset) {
    const title = this.add.text(0, yOffset, text, {
      fontSize: "56px", // Reduced from 72px
      fill: "#ffffff",
      stroke: "#000000",
      strokeThickness: 6,
      fontFamily: "Xirod",
      fontWeight: "bold",
      shadow: {
        offsetX: 4,
        offsetY: 4,
        color: "#000000",
        blur: 0,
        fill: true,
      },
    });
    title.setOrigin(0.5);

    // Title is now stationary - no animation
    return title;
  }

  createGameSubtitle(text, yOffset) {
    const subtitle = this.add.text(0, yOffset, text, {
      fontSize: "32px",
      fill: "#ffd700",
      stroke: "#000000",
      strokeThickness: 3,
      fontFamily: "Xirod",
      fontWeight: "bold",
      shadow: {
        offsetX: 2,
        offsetY: 2,
        color: "#000000",
        blur: 0,
        fill: true,
      },
    });
    subtitle.setOrigin(0.5);

    return subtitle;
  }

  createGameButton(text, action, color) {
    // Create button container
    const buttonContainer = this.add.container(0, 0);

    // Create button background with rounded corners effect - increased dimensions
    const buttonBg = this.add.graphics();
    buttonBg.fillStyle(color, 1);
    buttonBg.fillRoundedRect(-140, -30, 280, 60, 15); // Increased from 240x50 to 280x60
    buttonBg.lineStyle(4, 0xffffff, 1);
    buttonBg.strokeRoundedRect(-140, -30, 280, 60, 15);

    // Add inner highlight
    const highlight = this.add.graphics();
    highlight.fillStyle(0xffffff, 0.3);
    highlight.fillRoundedRect(-135, -25, 270, 30, 10); // Adjusted for new dimensions

    // Create button text - reduced font size
    const buttonText = this.add.text(0, 0, text, {
      fontSize: "20px", // Reduced from 24px
      fill: "#ffffff",
      stroke: "#000000",
      strokeThickness: 3,
      fontFamily: "Xirod",
      fontWeight: "bold",
      shadow: {
        offsetX: 2,
        offsetY: 2,
        color: "#000000",
        blur: 0,
        fill: true,
      },
    });
    buttonText.setOrigin(0.5);

    // Add glow effect (initially invisible)
    const glow = this.add.graphics();
    glow.lineStyle(8, color, 0);
    glow.strokeRoundedRect(-140, -30, 280, 60, 15); // Updated to match new button size
    glow.setVisible(false);

    // Add everything to button container
    buttonContainer.add([buttonBg, highlight, buttonText, glow]);

    // Make interactive - updated size
    buttonContainer.setSize(280, 60); // Updated from 240x50 to 280x60

    // Make interactive
    buttonContainer.setInteractive();

    // Add hover effects
    buttonContainer.on("pointerover", () => {
      buttonContainer.setScale(1.05);

      // Redraw button background with hover color
      buttonBg.clear();
      buttonBg.fillStyle(0xffffff, 0.8);
      buttonBg.fillRoundedRect(-140, -30, 280, 60, 15);
      buttonBg.lineStyle(4, 0xffffff, 1);
      buttonBg.strokeRoundedRect(-140, -30, 280, 60, 15);

      // Show glow effect
      glow.setVisible(true);
      this.tweens.add({
        targets: glow,
        alpha: 0.6,
        duration: 200,
        ease: "Power2",
      });

      // Add subtle bounce animation
      this.tweens.add({
        targets: buttonContainer,
        y: buttonContainer.y - 2,
        duration: 150,
        ease: "Power2",
      });
    });

    buttonContainer.on("pointerout", () => {
      buttonContainer.setScale(1);

      // Redraw button background with original color
      buttonBg.clear();
      buttonBg.fillStyle(color, 1);
      buttonBg.fillRoundedRect(-140, -30, 280, 60, 15);
      buttonBg.lineStyle(4, 0xffffff, 1);
      buttonBg.strokeRoundedRect(-140, -30, 280, 60, 15);

      // Hide glow effect
      this.tweens.add({
        targets: glow,
        alpha: 0,
        duration: 200,
        ease: "Power2",
        onComplete: () => glow.setVisible(false),
      });

      // Return to original position
      this.tweens.add({
        targets: buttonContainer,
        y: buttonContainer.y + 2,
        duration: 150,
        ease: "Power2",
      });
    });

    // Add click effects
    buttonContainer.on("pointerdown", () => {
      buttonContainer.setScale(0.95);
      this.audio.playSFX("sfx_button_click");

      // Add click animation
      this.tweens.add({
        targets: buttonContainer,
        y: buttonContainer.y + 1,
        duration: 100,
        ease: "Power2",
        yoyo: true,
      });
    });

    buttonContainer.on("pointerup", () => {
      buttonContainer.setScale(1.05);
      action();
    });

    return buttonContainer;
  }

  createVersionText() {
    // Position at bottom of screen with margin (like CSS fixed bottom: 10px)
    const yPosition = this.scale.height - 20; // 20px from bottom
    const xPosition = this.scale.width / 2; // Center horizontally
    const versionText = this.add.text(xPosition, yPosition, "v1.0.0", {
      fontSize: "16px",
      fill: "#cccccc",
      stroke: "#000000",
      strokeThickness: 2,
      fontFamily: "Xirod",
      fontStyle: "italic",
    });
    versionText.setOrigin(0.5, 1); // Center horizontally, align to bottom

    // Add subtle glow effect
    this.tweens.add({
      targets: versionText,
      alpha: 0.7,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    return versionText;
  }

  showHowToPlay() {
    // Create a scroll-like background overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x2c3e50, 0.95); // Dark blue background
    overlay.fillRoundedRect(0, 0, this.scale.width, this.scale.height, 0);

    // Create scroll-like container with parchment effect
    const scrollWidth = this.scale.width * 0.8; // Reduced from 0.85 to give more margin
    const scrollHeight = this.scale.height * 0.75; // Reduced from 0.8 to give more margin
    const scrollX = (this.scale.width - scrollWidth) / 2;
    const scrollY = (this.scale.height - scrollHeight) / 2;

    // Main scroll background (parchment color)
    const scrollBg = this.add.graphics();
    scrollBg.fillStyle(0xf4f1de, 1); // Parchment color
    scrollBg.fillRoundedRect(scrollX, scrollY, scrollWidth, scrollHeight, 15);
    scrollBg.lineStyle(4, 0x8b4513, 1); // Brown border
    scrollBg.strokeRoundedRect(scrollX, scrollY, scrollWidth, scrollHeight, 15);

    // Inner scroll shadow for depth
    const scrollShadow = this.add.graphics();
    scrollShadow.fillStyle(0xd4c4a8, 0.8);
    scrollShadow.fillRoundedRect(
      scrollX + 5,
      scrollY + 5,
      scrollWidth - 10,
      scrollHeight - 10,
      12
    );

    // Scroll title with enhanced styling - reduced size
    const title = this.add.text(
      this.scale.width / 2,
      scrollY + 30,
      "HOW TO PLAY",
      {
        fontSize: "20px", // Further reduced to ensure it fits
        fill: "#8b4513", // Brown color for scroll theme
        stroke: "#2c3e50",
        strokeThickness: 2, // Reduced from 3 for better proportion
        fontFamily: "Xirod",
        fontWeight: "bold",
        shadow: {
          offsetX: 1,
          offsetY: 1,
          color: "#000000",
          blur: 1,
          fill: true,
        },
      }
    );
    title.setOrigin(0.5);

    // Decorative line under title - adjusted position
    const titleLine = this.add.graphics();
    titleLine.lineStyle(2, 0x8b4513, 1); // Reduced thickness
    titleLine.beginPath();
    titleLine.moveTo(scrollX + 60, scrollY + 50); // Adjusted position and reduced width
    titleLine.lineTo(scrollX + scrollWidth - 60, scrollY + 50);
    titleLine.strokePath();

    // Instructions with better formatting - adjusted positioning and auto-line breaking
    const instructionContainer = this.add.container(
      this.scale.width / 2,
      scrollY + 80
    ); // Adjusted Y position

    // Instructions array
    const instructions = [
      "• Join your superteam faction and attack enemy towers",
      "• Drag from your towers to enemy towers to attack",
      "• Towers spawn units over time",
      "• Capture enemy towers to expand your territory",
      "• Use power-ups strategically",
      "• Coordinate attacks for victory!",
    ];

    // Calculate max text width based on scroll width with margins
    const maxTextWidth = scrollWidth - 120; // 60px margin on each side

    let currentY = 0;
    instructions.forEach((instruction, index) => {
      // Create text with word wrapping
      const text = this.add.text(0, currentY, instruction, {
        fontSize: "18px",
        fill: "#2c3e50",
        stroke: "#ffffff",
        strokeThickness: 2,
        // fontFamily: 'Xirod',
        fontWeight: "bold",
        wordWrap: { width: maxTextWidth, useAdvancedWrap: true },
        align: "center",
        shadow: {
          offsetX: 1,
          offsetY: 1,
          color: "#000000",
          blur: 1,
          fill: true,
        },
      });
      text.setOrigin(0.5, 0.1);
      instructionContainer.add(text);

      // Calculate next Y position based on actual text height (including line breaks)
      const textHeight = text.height;
      currentY += textHeight + 15; // 15px spacing between instructions
    });

    // Enhanced back button - properly centered at bottom
    const backButton = this.createGameButton(
      "BACK TO MENU",
      () => {
        // Clean up all elements
        overlay.destroy();
        scrollBg.destroy();
        scrollShadow.destroy();
        title.destroy();
        titleLine.destroy();
        instructionContainer.destroy();
        backButton.destroy();
      },
      0xe74c3c
    ); // Red color

    // Position back button at bottom center of scroll
    backButton.setPosition(this.scale.width / 2, scrollY + scrollHeight - 50); // Adjusted position

    // Add entrance animation for scroll
    scrollBg.setScale(0.8);
    scrollShadow.setScale(0.8);
    title.setScale(0.8);
    titleLine.setScale(0.8);
    instructionContainer.setScale(0.8);
    backButton.setScale(0.8);

    this.tweens.add({
      targets: [
        scrollBg,
        scrollShadow,
        title,
        titleLine,
        instructionContainer,
        backButton,
      ],
      scale: 1,
      duration: 600,
      ease: "Back.easeOut",
      easeParams: [1.7],
      stagger: 100,
    });
  }

  // Handle play game button click
  handlePlayGame() {
    // Check if onboarding is completed
    const onboardingCompleted =
      localStorage.getItem("onboarding_completed") === "true";

    if (onboardingCompleted) {
      // Skip onboarding and go directly to game
      console.log("🚀 Onboarding completed, going directly to game...");
      this.scene.start("GameScene");
    } else {
      // Start onboarding for new players
      console.log("🎯 Starting onboarding for new player...");
      this.scene.start("OnboardingScene");
    }
  }

  // Reset onboarding (for testing or restart)
  resetOnboarding() {
    try {
      localStorage.removeItem("onboarding_state");
      localStorage.removeItem("onboarding_completed");
      console.log(
        "✅ Onboarding reset - player will need to complete onboarding again"
      );

      // Show confirmation message
      this.showMessage(
        "Onboarding reset! Please complete onboarding again.",
        3000
      );
    } catch (error) {
      console.error("❌ Failed to reset onboarding:", error);
    }
  }

  // Show temporary message
  showMessage(text, duration = 2000) {
    const message = this.add.text(0, 200, text, {
      fontSize: "18px",
      fill: "#ffffff",
      stroke: "#000000",
      strokeThickness: 2,
      fontFamily: "Xirod",
      fontWeight: "bold",
    });
    message.setOrigin(0.5);

    this.time.delayedCall(duration, () => {
      message.destroy();
    });
  }

  createBackgroundEffects() {
    // Create subtle animated background elements using simple graphics
    const effects = this.add.graphics();

    // Create a subtle grid pattern
    effects.lineStyle(1, 0xffffff, 0.1);

    // Draw vertical lines
    for (let x = 0; x <= this.scale.width; x += 100) {
      effects.moveTo(x, 0);
      effects.lineTo(x, this.scale.height);
    }

    // Draw horizontal lines
    for (let y = 0; y <= this.scale.height; y += 100) {
      effects.moveTo(0, y);
      effects.lineTo(this.scale.width, y);
    }

    // Animate the grid opacity
    this.tweens.add({
      targets: effects,
      alpha: 0.05,
      duration: 3000,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Add some floating orbs
    for (let i = 0; i < 5; i++) {
      const orb = this.add.graphics();
      orb.fillStyle(0xffffff, 0.1);
      orb.fillCircle(0, 0, 20 + Math.random() * 30);

      // Position randomly
      orb.setPosition(
        Math.random() * this.scale.width,
        Math.random() * this.scale.height
      );

      // Animate floating
      this.tweens.add({
        targets: orb,
        y: orb.y - 50,
        alpha: 0.2,
        duration: 4000 + Math.random() * 2000,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
        delay: Math.random() * 2000,
      });
    }
  }

  // Add keyboard shortcuts
  addKeyboardShortcuts() {
    // Ctrl+R to reset onboarding (for testing)
    this.input.keyboard.on("keydown-Ctrl-R", () => {
      this.resetOnboarding();
    });

    // Show hint about reset shortcut
    console.log("💡 Tip: Press Ctrl+R to reset onboarding (for testing)");
  }

  // Responsive resize method for all UI elements
  resize() {
    console.log("🔄 Resizing MainMenuScene...");

    // Get current scale factors
    const scaleX = this.game.scale.width / 1920; // Base width
    const scaleY = this.game.scale.height / 1080; // Base height
    const scale = Math.min(scaleX, scaleY); // Use the smaller scale to maintain proportions

    // Update background if exists
    if (this.background) {
      this.background.setDisplaySize(
        this.game.scale.width,
        this.game.scale.height
      );
    }

    // Update title if exists
    if (this.title) {
      const newFontSize = Math.max(32, Math.min(72, 56 * scale));
      this.title.setFontSize(newFontSize);
      this.title.setPosition(
        this.game.scale.width / 2,
        this.game.scale.height * 0.15
      );
    }

    // Update button container if exists
    if (this.buttonContainer) {
      this.buttonContainer.setPosition(0, this.game.scale.height * 0.4);

      // Update individual buttons
      this.buttonContainer.each((button) => {
        if (button && typeof button.resize === "function") {
          button.resize(scale);
        }
      });
    }

    // Update version text if exists
    if (this.versionText) {
      const newVersionFontSize = Math.max(12, Math.min(18, 16 * scale));
      this.versionText.setFontSize(newVersionFontSize);
      this.versionText.setPosition(
        this.game.scale.width / 2,
        this.game.scale.height * 0.95
      );
    }

    console.log(
      `✅ MainMenuScene resized to ${this.game.scale.width}x${
        this.game.scale.height
      } (scale: ${scale.toFixed(2)})`
    );
  }

  // Get responsive scale factor
  getScale() {
    const scaleX = this.game.scale.width / 1920;
    const scaleY = this.game.scale.height / 1080;
    return Math.min(scaleX, scaleY);
  }

  // Get responsive font size
  getResponsiveFontSize(baseSize) {
    const scale = this.getScale();
    return Math.max(12, Math.min(baseSize, baseSize * scale));
  }

  // Get responsive button size
  getResponsiveButtonSize(baseSize) {
    const scale = this.getScale();
    return Math.max(40, Math.min(baseSize, baseSize * scale));
  }

  // Show error message to user
  showErrorMessage(message) {
    const errorText = this.add.text(0, 0, message, {
      fontSize: "24px",
      fill: "#FF0000",
      stroke: "#000000",
      strokeThickness: 2,
      fontFamily: "Arial",
      fontWeight: "bold",
    });
    errorText.setOrigin(0.5);
    errorText.setPosition(this.scale.width / 2, this.scale.height / 2);

    // Add retry button
    const retryButton = this.add.text(0, 50, "Click to Retry", {
      fontSize: "18px",
      fill: "#4CAF50",
      stroke: "#000000",
      strokeThickness: 1,
      fontFamily: "Arial",
      fontWeight: "bold",
    });
    retryButton.setOrigin(0.5);
    retryButton.setPosition(this.scale.width / 2, this.scale.height / 2 + 50);
    retryButton.setInteractive();
    retryButton.on("pointerdown", () => {
      window.location.reload();
    });
  }
}