export default class ImageManager {
    constructor(scene) {
        this.scene = scene;
        this.images = new Map();
        this.spritesheets = new Map();
    }
    
    preload() {
        try {
          console.log("ImageManager: Starting image preload...");

          // Load tower images with error handling
          const towerImages = [
            { key: "bluetower", path: "assets/towers/bluetower.png" },
            { key: "redtower", path: "assets/towers/redtower.png" },
            { key: "yellowtower", path: "assets/towers/yellowtower.png" },
          ];

          towerImages.forEach((image) => {
            try {
              this.scene.load.image(image.key, image.path);
              console.log(
                `ImageManager: Loaded ${image.key} from ${image.path}`
              );
            } catch (error) {
              console.warn(`ImageManager: Failed to load ${image.key}:`, error);
            }
          });

          // Load sprite sheet with error handling
          try {
            this.scene.load.spritesheet(
              "spritesheet",
              "assets/spritesheet.png",
              {
                frameWidth: 64,
                frameHeight: 64,
                margin: 0,
                spacing: 0,
              }
            );
            console.log(
              "ImageManager: Loaded spritesheet from assets/spritesheet.png"
            );
          } catch (error) {
            console.warn("ImageManager: Failed to load spritesheet:", error);
          }

          console.log("ImageManager: Image preload completed");
        } catch (error) {
          console.error("ImageManager: Critical error during preload:", error);
          // Don't let image errors crash the game
        }
    }
    
    createImage(x, y, key, config = {}) {
        const image = this.scene.add.image(x, y, key);
        
        // Apply common configurations
        if (config.origin) image.setOrigin(config.origin);
        if (config.scale) image.setScale(config.scale);
        if (config.alpha !== undefined) image.setAlpha(config.alpha);
        if (config.depth !== undefined) image.setDepth(config.depth);
        
        return image;
    }
    
    createInteractiveImage(x, y, key, callback, config = {}) {
        const image = this.createImage(x, y, key, config);
        
        image.setInteractive();
        image.on('pointerdown', callback);
        
        // Add hover effects if specified
        if (config.hoverEffects) {
            image.on('pointerover', () => {
                image.setScale((config.scale || 1) * 1.1);
            });
            image.on('pointerout', () => {
                image.setScale(config.scale || 1);
            });
        }
        
        return image;
    }
    
    createSprite(x, y, key, frame, config = {}) {
        const sprite = this.scene.add.sprite(x, y, key, frame);
        
        // Apply common configurations
        if (config.origin) sprite.setOrigin(config.origin);
        if (config.scale) sprite.setScale(config.scale);
        if (config.alpha !== undefined) sprite.setAlpha(config.alpha);
        if (config.depth !== undefined) sprite.setDepth(config.depth);
        
        return sprite;
    }
    
    loadSpritesheet(key, path, config) {
        this.scene.load.spritesheet(key, path, config);
        this.spritesheets.set(key, config);
    }
    
    getSpritesheetConfig(key) {
        return this.spritesheets.get(key);
    }
    
    preloadCustomImages(imageList) {
        imageList.forEach(image => {
            this.scene.load.image(image.key, image.path);
        });
    }
} 