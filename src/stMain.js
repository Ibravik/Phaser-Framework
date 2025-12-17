// Set the phaser config and scenes
import stBootScene from "./scenes/stBootScene"
import stSplashScene from "./scenes/stSplashScene"
import stGameScene from "./scenes/stGameScene"
var sceneList = [stBootScene, stSplashScene, stGameScene];

// Set the UI manager config and nedded UI
import stUIManager from "./managers/stUIManager"
var uiList = [
    //{ classRef: , uiKey: "" }
]

// Set the sound manager
import stSoundManager from "./managers/stSoundManager"

// Set the resource manager
import stResourceManager from "./managers/stResourceManager"

// set the game phaser object
import stGame from "./system/stGame"

// set the service controller(server calls)
import stGameController from "./controllers/stGameController"

// set the game controller(game logic)
import stServiceController from "./controllers/stServiceController"

// BASE CORE OBJECT
window.stGame = new stGame(sceneList);
window.stSoundMngr = new stSoundManager();
window.stResMngr = new stResourceManager();
window.stUIMngr = new stUIManager(uiList);
window.stSerCtr = new stServiceController();
window.stGameCtr = new stGameController();