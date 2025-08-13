export default class EnvironmentManager {
    constructor(scene) {
        this.scene = scene;
        this.weather = 'clear';
        this.timeOfDay = 'day';
        this.particles = [];
    }
    
    createWeatherEffect(type) {
        switch(type) {
            case 'rain':
                this.createRainParticles();
                break;
            case 'snow':
                this.createSnowParticles();
                break;
            case 'fog':
                this.createFogEffect();
                break;
        }
    }
    
    createRainParticles() {
        const particles = this.scene.add.particles('particle');
        const emitter = particles.createEmitter({
            x: { min: 0, max: 800 },
            y: -10,
            speedY: { min: 200, max: 400 },
            speedX: { min: -20, max: 20 },
            scale: { start: 0.1, end: 0 },
            alpha: { start: 0.6, end: 0 },
            frequency: 50,
            lifespan: 2000
        });
        this.particles.push(emitter);
    }
    
    createDayNightCycle() {
        const overlay = this.scene.add.rectangle(400, 300, 800, 600, 0x000000, 0);
        overlay.setDepth(100);
        
        this.scene.tweens.add({
            targets: overlay,
            alpha: 0.3,
            duration: 10000,
            yoyo: true,
            repeat: -1
        });
    }
    
    createTerrainFeatures() {
        // Add terrain obstacles
        this.createMountain(200, 200);
        this.createForest(500, 400);
        this.createWater(300, 300);
    }
    
    createMountain(x, y) {
        const mountain = this.scene.add.graphics();
        mountain.fillStyle(0x8B4513);
        mountain.fillTriangle(x-30, y+20, x+30, y+20, x, y-30);
        mountain.setDepth(50);
    }
    
    createForest(x, y) {
        for (let i = 0; i < 5; i++) {
            const tree = this.scene.add.graphics();
            tree.fillStyle(0x228B22);
            tree.fillCircle(x + i * 20, y, 15);
            tree.setDepth(50);
        }
    }
    
    createWater(x, y) {
        const water = this.scene.add.graphics();
        water.fillStyle(0x4169E1, 0.6);
        water.fillCircle(x, y, 40);
        water.setDepth(40);
    }
}