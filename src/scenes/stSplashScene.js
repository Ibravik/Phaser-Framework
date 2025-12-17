
import Phaser from "phaser";
import { eSERVER_DATA } from "../controllers/stServiceController";

/**
 * @classdesc
 * Game loading scene. Here we are just going to load the necessary assets for 
 * game screen. 
 *  
 * @class stSplashScene
 */
export default class extends Phaser.Scene 
{
  /************************************************************************/
  /* Default class fn                                                     */
  /************************************************************************/
  /**
   * Constructor
   */
  constructor () 
  {
    /**
     * Default class constructor
     */
    super({ key: "stSplashScene" }); 
  }

  /**
   * Phaser 3 init function  
   */
  init()
  {
  }

  /**
   * Phaser 3 preload function
   */
  preload () 
  {
    // Set current scene in manager
    window.stResMngr.setActiveScene(this, "stSplashScene");

    // Set current scene in manager
    window.stUIMngr.setActiveScene(this, "stSplashScene");

    // Set current scene in manager
    window.stSoundMngr.setActiveScene(this, "stSplashScene");

    // Set current scene in game 
    window.stGame.setActiveScene(this, "stSplashScene");

    // Show the progress of download items
    this.load.on("progress", function (_progress)
    {
      eSERVER_DATA.LoadingProgress = _progress;
      window.stSerCtr._updateEventSignal("LoadingProgress");
    }.bind(window.stSerCtr));
            
    // Show the progress of one item
    this.load.on("fileprogress", function (_fileprogress)
    {
      eSERVER_DATA.LoadingFile = _fileprogress.src;
      window.stSerCtr._updateEventSignal("LoadingFile");
    }.bind(window.stSerCtr));
  }

  /**
   * Phaser 3 create function
   */
  create()
  {
    // Load additional data
    window.stSerCtr.setLoadSettings(window.stResMngr.load.bind(window.stResMngr));
  }

  /**
   * Phaser 3 update function
   */
  update()
  {
    if(window.stSerCtr.getDataEventValue("RefreshFlag") && 
       window.stResMngr.m_DataReady && 
       window.stResMngr.m_FontReady)
    { 
      // go to next scene
      this.scene.start("stGameScene");
    }
    else
    {
      // Update UI
      window.stUIMngr.update();
    }
  }

  /**
   * Resize scene fn
   */
  resize()
  {
    // Resize UI
    window.stUIMngr.resize();
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
}
