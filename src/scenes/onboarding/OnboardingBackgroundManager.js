import Phaser from 'phaser';

export default class OnboardingBackgroundManager {
    constructor(scene) {
        this.scene = scene;
        this.background = null;
        this.overlay = null;
    }

    createBackground() {
        // Create background image
        this.background = this.scene.add.image(0, 0, 'menu-background');
        this.background.setOrigin(0, 0);
        
        // Calculate responsive scaling
        this.updateBackgroundScale();
        
        // Create overlay
        this.createOverlay();
        
        // Add resize listener for responsive updates
        this.scene.scale.on('resize', this.updateBackgroundScale.bind(this));
    }

    updateBackgroundScale() {
        if (!this.background) return;
        
        const scaleX = this.scene.scale.width / this.background.width;
        const scaleY = this.scene.scale.height / this.background.height;
        const scale = Math.max(scaleX, scaleY);
        
        this.background.setScale(scale);
        
        // Center the background
        if (scaleX > scaleY) {
            this.background.setX((this.scene.scale.width - this.background.width * scale) / 2);
            this.background.setY(0);
        } else {
            this.background.setX(0);
            this.background.setY((this.scene.scale.height - this.background.height * scale) / 2);
        }
    }

    createOverlay() {
        this.overlay = this.scene.add.graphics();
        this.updateOverlay();
    }

    updateOverlay() {
        if (!this.overlay) return;
        
        this.overlay.clear();
        this.overlay.fillStyle(0x000000, 0.6);
        this.overlay.fillRect(0, 0, this.scene.scale.width, this.scene.scale.height);
    }

    // Add responsive background patterns for mobile
    addMobileBackgroundPatterns() {
        if (this.scene.scale.width > 768) return; // Only for mobile
        
        this.patternContainer = this.scene.add.container(0, 0);
        
        // Add subtle grid pattern
        const gridGraphics = this.scene.add.graphics();
        gridGraphics.lineStyle(1, 0xffffff, 0.1);
        
        const gridSize = 50;
        const cols = Math.ceil(this.scene.scale.width / gridSize);
        const rows = Math.ceil(this.scene.scale.height / gridSize);
        
        for (let i = 0; i <= cols; i++) {
            gridGraphics.moveTo(i * gridSize, 0);
            gridGraphics.lineTo(i * gridSize, this.scene.scale.height);
        }
        
        for (let i = 0; i <= rows; i++) {
            gridGraphics.moveTo(0, i * gridSize);
            gridGraphics.lineTo(this.scene.scale.width, i * gridSize);
        }
        
        this.patternContainer.add(gridGraphics);
        
        // Add subtle corner decorations
        const cornerSize = 30;
        const cornerAlpha = 0.2;
        
        // Top-left corner
        const topLeft = this.scene.add.graphics();
        topLeft.lineStyle(2, 0x4CAF50, cornerAlpha);
        topLeft.strokeRect(20, 20, cornerSize, cornerSize);
        this.patternContainer.add(topLeft);
        
        // Top-right corner
        const topRight = this.scene.add.graphics();
        topRight.lineStyle(2, 0x4CAF50, cornerAlpha);
        topRight.strokeRect(this.scene.scale.width - 20 - cornerSize, 20, cornerSize, cornerSize);
        this.patternContainer.add(topRight);
        
        // Bottom-left corner
        const bottomLeft = this.scene.add.graphics();
        bottomLeft.lineStyle(2, 0x4CAF50, cornerAlpha);
        bottomLeft.strokeRect(20, this.scene.scale.height - 20 - cornerSize, cornerSize, cornerSize);
        this.patternContainer.add(bottomLeft);
        
        // Bottom-right corner
        const bottomRight = this.scene.add.graphics();
        bottomRight.lineStyle(2, 0x4CAF50, cornerAlpha);
        bottomRight.strokeRect(this.scene.scale.width - 20 - cornerSize, this.scene.scale.height - 20 - cornerSize, cornerSize, cornerSize);
        this.patternContainer.add(bottomRight);
        
        return this.patternContainer;
    }

    // Add responsive background effects based on device
    addResponsiveEffects() {
      // Add mobile-specific background patterns
      this.addMobileBackgroundPatterns();

      // Add responsive particle effects
      this.addResponsiveParticles();

      // Add responsive lighting effects
      this.addResponsiveLighting();
    }

    // Responsive resize method
    resize() {
      console.log("🔄 Resizing OnboardingBackgroundManager...");

      // Update background scale
      this.updateBackgroundScale();

      // Update overlay
      this.updateOverlay();

      // Update mobile patterns if they exist
      if (this.patternContainer) {
        this.patternContainer.destroy();
        this.addMobileBackgroundPatterns();
      }

      // Update particles if they exist
      if (this.particleContainer) {
        this.particleContainer.destroy();
        this.addResponsiveParticles();
      }

      // Update lighting if it exists
      if (this.lightingContainer) {
        this.lightingContainer.destroy();
        this.addResponsiveLighting();
      }

      console.log(
        `✅ OnboardingBackgroundManager resized to ${this.scene.scale.width}x${this.scene.scale.height}`
      );
    }

    addDesktopBackgroundEffects() {
        // Add subtle particle effects for desktop
        const particleContainer = this.scene.add.container(0, 0);
        
        // Create floating particles
        for (let i = 0; i < 20; i++) {
            const particle = this.scene.add.graphics();
            particle.fillStyle(0x4CAF50, 0.3);
            particle.fillCircle(0, 0, Math.random() * 3 + 1);
            
            const x = Math.random() * this.scene.scale.width;
            const y = Math.random() * this.scene.scale.height;
            particle.setPosition(x, y);
            
            // Add floating animation
            this.scene.tweens.add({
                targets: particle,
                y: y + (Math.random() * 100 - 50),
                alpha: Math.random() * 0.5 + 0.1,
                duration: Math.random() * 5000 + 3000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
            
            particleContainer.add(particle);
        }
        
        return particleContainer;
    }

    getResponsiveSettings() {
        const width = this.scene.scale.width;
        
        if (width <= 768) {
            return { isMobile: true, isTablet: false, isDesktop: false };
        } else if (width <= 1024) {
            return { isMobile: false, isTablet: true, isDesktop: false };
        } else {
            return { isMobile: false, isTablet: false, isDesktop: true };
        }
    }

    // Add responsive particle effects
    addResponsiveParticles() {
        this.particleContainer = this.scene.add.container(0, 0);
        
        // Create floating particles based on screen size
        const particleCount = this.scene.scale.width < 768 ? 10 : 20;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.scene.add.graphics();
            particle.fillStyle(0x4CAF50, 0.3);
            particle.fillCircle(0, 0, Math.random() * 3 + 1);
            
            const x = Math.random() * this.scene.scale.width;
            const y = Math.random() * this.scene.scale.height;
            particle.setPosition(x, y);
            
            // Add floating animation
            this.scene.tweens.add({
                targets: particle,
                y: y + (Math.random() * 100 - 50),
                alpha: Math.random() * 0.5 + 0.1,
                duration: Math.random() * 5000 + 3000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
            
            this.particleContainer.add(particle);
        }
        
        return this.particleContainer;
    }

    // Add responsive lighting effects
    addResponsiveLighting() {
        this.lightingContainer = this.scene.add.container(0, 0);
        
        // Add subtle lighting effects
        const lighting = this.scene.add.graphics();
        lighting.fillStyle(0x4CAF50, 0.1);
        lighting.fillCircle(this.scene.scale.width / 2, this.scene.scale.height / 2, 200);
        
        this.lightingContainer.add(lighting);
        
        // Animate lighting
        this.scene.tweens.add({
            targets: lighting,
            alpha: 0.2,
            duration: 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        return this.lightingContainer;
    }

    // Clean up background elements
    destroy() {
        if (this.background) {
            this.background.destroy();
            this.background = null;
        }
        if (this.overlay) {
            this.overlay.destroy();
            this.overlay = null;
        }
        
        // Remove resize listener
        this.scene.scale.off('resize', this.updateBackgroundScale.bind(this));
    }
}
