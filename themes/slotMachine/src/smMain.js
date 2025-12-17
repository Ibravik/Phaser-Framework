// Set the phaser config and scenes
import stBootScene from "./scenes/stBootScene"
import stSplashScene from "../../../src/scenes/stSplashScene"
import stGameScene from "../../../src/scenes/stGameScene"
var sceneList = [stBootScene, stSplashScene, stGameScene];

// Set the UI manager config and nedded UI
import smUIManager from "./managers/smUIManager"
import smLootBoxBonus from "./UIBonus/smLootBoxBonus";
import smLoadingScreen from "./UI/smLoadingScreen";
import smPopUp from "./UI/smPopUp";
import smSlotMachine from "./UI/smSlotMachine";
import smReelBoard from "./UI/smReelBoard";
import smHUD from "./UI/smHUD";
import smGameBackground from "./UI/smGameBackground";
import smHelpPages from "./UI/smHelpPages";
import smCheatsMenu from "./UI/smCheatsMenu";
import smGameHistory from "./UI/smGameHistory";
import smKO from "./UI/smKO";
import smAutoPlayMenu from "./UI/smAutoPlayMenu";
import smMainMenu from "./UI/smMainMenu";
import smWinMessage from "./UI/smWinMessage";
import smOnboarding from "./UI/smOnboarding";
var uiList = [
    { classRef: smLootBoxBonus, uiKey: "lootBoxBonus" }, 
    { classRef: smLoadingScreen, uiKey: "loadingScreen" },
    { classRef: smPopUp, uiKey: "popUp" },
    { classRef: smSlotMachine, uiKey: "slotMachine" },
    { classRef: smReelBoard, uiKey: "reelsGame" },
    { classRef: smHUD, uiKey: "hud" },
    { classRef: smGameBackground, uiKey: "gameBackground" },
    { classRef: smHelpPages, uiKey: "helpPages" },
    { classRef: smCheatsMenu, uiKey: "cheatsMenu" },
    { classRef: smGameHistory, uiKey: "gameHistory" },
    { classRef: smKO, uiKey: "koArea" },
    { classRef: smAutoPlayMenu, uiKey: "autoPlayMenu" },
    { classRef: smMainMenu, uiKey: "settingsMenu" },
    { classRef: smWinMessage, uiKey: "winMessage" },
    { classRef: smOnboarding, uiKey: "onboardingIntro" }
]

// Set the sound manager
import stSoundManager from "../../../src/managers/stSoundManager"

// Set the resource manager
import smResourceManager from "./managers/smResourceManager"

// set the game phaser object
import stGame from "../../../src/system/stGame"

// set the service controller(server calls)
import smLocalService from "./controllers/smLocalService"

// set the game controller(game logic)
import smGameController from "./controllers/smGameController"

// BASE CORE OBJECT
window.stGame = new stGame(sceneList);
window.stSoundMngr = new stSoundManager();
window.stResMngr = new smResourceManager();
window.stUIMngr = new smUIManager(uiList);
window.stSerCtr = new smLocalService();
window.stGameCtr = new smGameController();
