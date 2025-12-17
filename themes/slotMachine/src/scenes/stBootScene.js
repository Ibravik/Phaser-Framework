
import Phaser from "phaser";
import { eSERVER_DATA } from "../../../../src/controllers/stServiceController";
import { getGameConfigParam, fadeOutAnim } from "../../../../src/utilities/stUtilities";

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

    /**
     * Present creative anim logo
     * 
     * @name m_LogoAnim
     * @type {Object}
     */
    this.m_LogoAnim = { obj: null, play: false, complete: false };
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
    // create and set the anim obj
    this.m_LogoAnim.obj = this.add.sprite();
    this.m_LogoAnim.obj.on("animationcomplete", function() {

      let animConfig = { 
        _Duration: getGameConfigParam("introFadeTime"), 
        _OnStart: null, 
        _OnComplete: function()
        {
          window.stGameCtr.setUIActive("loadingScreen", true);
          window.stGameCtr.setUIActive("gameBackground", true);
          window.stGameCtr.setUIActive("slotMachine", true);
          window.stGameCtr.setUIActive("reelsGame", true);
          window.stGameCtr.setUIActive("hud", true);
          window.stGameCtr.setUIActive("koArea", true);
          this.m_LogoAnim.complete = true;
          this.m_LogoAnim.obj.visible = false;

          document.getElementById("splash").style.opacity = 1;
        }.bind(this) 
      };
      fadeOutAnim(this.m_LogoAnim.obj, animConfig);
    }.bind(this));
    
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
    // play anim
    if (!this.m_LogoAnim.play && window.stResMngr.m_DataReady)
    {
      this.m_LogoAnim.play = true;
      this.m_LogoAnim.obj.play("PC_LogoIntro");
    }

    if(window.stResMngr.m_DataReady && 
       window.stResMngr.m_FontReady &&
       this.m_LogoAnim.complete)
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
    // set correct position
    this.m_LogoAnim.obj.setPosition(window.stGame.m_SceneSize.x * 0.5, 
                                    window.stGame.m_SceneSize.y * 0.5)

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
