export default class ImageManager {
    constructor(scene) {
        this.scene = scene;
        this.images = new Map();
        this.spritesheets = new Map();
    }
    
    preload() {
        // Load tower images
        this.scene.load.image('bluetower', 'assets/towers/bluetower.png');
        this.scene.load.image('redtower', 'assets/towers/redtower.png');
        this.scene.load.image('yellowtower', 'assets/towers/yellowtower.png');
        
        // Load sprite sheet for units
        this.scene.load.spritesheet('spritesheet', 'assets/spritesheet.png', {
            frameWidth: 64,
            frameHeight: 64,
            margin: 0,
            spacing: 0
        });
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