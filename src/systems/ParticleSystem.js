export default class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
    }
    
    createExplosion(x, y, color = 0xFF0000) {
        const particles = this.scene.add.particles('particle');
        const emitter = particles.createEmitter({
            x: x,
            y: y,
            speed: { min: 100, max: 300 },
            scale: { start: 0.5, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: color,
            frequency: 50,
            lifespan: 1000,
            quantity: 20
        });
        
        this.scene.time.delayedCall(1000, () => {
            emitter.stop();
            particles.destroy();
        });
    }
    
    createTowerCaptureEffect(tower) {
        const particles = this.scene.add.particles('particle');
        const emitter = particles.createEmitter({
            x: tower.x,
            y: tower.y,
            speed: { min: 50, max: 150 },
            scale: { start: 0.3, end: 0 },
            alpha: { start: 0.8, end: 0 },
            frequency: 100,
            lifespan: 2000,
            quantity: 10
        });
        
        this.scene.time.delayedCall(2000, () => {
            emitter.stop();
            particles.destroy();
        });
    }
}