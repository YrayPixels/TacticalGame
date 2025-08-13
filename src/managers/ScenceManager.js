export default class SceneManager {
    constructor(game) {
        this.game = game;
        this.currentScene = null;
    }
    
    loadScene(sceneKey, data = {}) {
        this.game.scene.start(sceneKey, data);
    }
    
    addScene(sceneClass) {
        this.game.scene.add(sceneClass.KEY, sceneClass, false);
    }
}