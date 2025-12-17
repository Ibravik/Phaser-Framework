
import Phaser from "phaser";
import { eSERVER_DATA } from "../controllers/stServiceController";

/**
 * @classdesc
 * First loading scene. Here we are just going to load the necessary assets for game 
 * loading screen. 
 *  
 * @class stBootScene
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
    super({ key: "stBootScene" }); 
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
    // Assign the current scene to resource manager
    window.stResMngr.setActiveScene(this, "stBootScene");

    // Set current scene in manager
    window.stUIMngr.setActiveScene(this, "stBootScene");

    // Set current scene in manager
    window.stSoundMngr.setActiveScene(this, "stBootScene");

    // Set current scene as active in game
    window.stGame.setActiveScene(this, "stBootScene");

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
    // Load scene data
    window.stSerCtr.setPreloadSettings(window.stResMngr.preload.bind(window.stResMngr));
  }

  /**
   * Phaser 3 update function
   */
  update()
  {
    if(window.stResMngr.m_DataReady && 
       window.stResMngr.m_FontReady)
    { 
      window.stSerCtr.connect();
      this.scene.start("stSplashScene");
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
