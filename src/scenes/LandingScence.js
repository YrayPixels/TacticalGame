import Phaser from 'phaser';

export default class LandingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LandingScene' });
    }


    create() {
        this.add.text(100, 100, 'Landing Scene').setPadding(100);
    }
}