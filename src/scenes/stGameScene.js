
import Phaser from "phaser";
import { getGameConfigParam } from "../utilities/stUtilities";
import stText from "../core/stText";
import { eSERVER_DATA } from "../controllers/stServiceController";

/**
 * @classdesc
 * Game scene. Here we go again, release the kraken!!!!
 *  
 * @class stGameScene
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
    super({ key: "stGameScene" }); 

    /**
     * FPS debug text
     * 
     * @name m_FpsText
     * @type {stText}
     */
    this.m_FpsText = null;

    /**
     * debug flag 
     *
     * @name m_DebugFlag
     * @type {Boolean}
     */
    this.m_DebugFlag = false;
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
    window.stResMngr.setActiveScene(this, "stGameScene");

    // Set current scene in manager
    window.stUIMngr.setActiveScene(this, "stGameScene");

    // Set current scene in manager
    window.stSoundMngr.setActiveScene(this, "stGameScene");

    // Set current scene in game 
    window.stGame.setActiveScene(this, "stGameScene");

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
    // Load aditional data
    window.stSerCtr.setPostloadSettings(window.stResMngr.postload.bind(window.stResMngr));

    // Call the first data callbacks 
    window.stSerCtr.setRefreshData();

    // Call the first data callbacks
    window.stGameCtr.setRefreshData();

    // FPS debug text
    this.m_DebugFlag = getGameConfigParam("debugFPS");
    if(this.m_DebugFlag)
    {
      this.m_FpsText = new stText(this);
      this.m_FpsText.setDepth(1000);
      this.m_FpsText.init("fpsDebug");
      this.m_FpsText.setSettings({ x: 10, y: 10, width: 100 , height: 50 });
      this.m_FpsText.setActive(true);
      this.m_FpsText.setEnable(true);
      this.m_FpsText.bindOnDown(function() 
      {
        console.log(this.children);
      }.bind(this));
    }
  }

  /**
   * Phaser 3 update function
   */
  update()
  {
    // Update game controller
    window.stGameCtr.update();
    
    // FPS debug text
    if(this.m_DebugFlag)
    {
      this.m_FpsText.setString("FPS : " + parseInt(window.stGame.loop.actualFps));
    }

    // Update UI
    window.stUIMngr.update();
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
  /* Private class fn                                                     */
  /************************************************************************/
}
