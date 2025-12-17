
import Phaser from "phaser";
import smUI from "../system/smUI";
import stSpine from "../../../../src/core/stSpine";

/**
 * @classdesc
 * Game loading screen
 *  
 * @class stLoadingScreen
 */
export default class extends smUI 
{
 /**
   * Constructor.
   *
   * @param {String} _UIKey
   * @param {Phaser.Scene} _Scene 
   */
  constructor(_UIKey, _Scene)
  {
    /**
     * Default class constructor
     */
    super(_UIKey, _Scene);

    // -------------------------------SERVER DATA-------------------------------

    /**
     * 	The brand used for things like displaying logos. If not passed defaults to 'gjg'
     *
     * @name m_Branding
     * @type {String}
     */
    this.m_Branding = "";

    // ----------------------------Class members--------------------------------

    /**
     * Spine tuto anim controller
     * 
     * @name m_TutorialAnim
     * @type {Phaser.GameObjects.spine}
     */
    this.m_TutorialAnim = null;
  }
  
  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Audio menu init
   * 
   * @param {string} _SceneKey
   */
  init(_SceneKey)
  {
    /**
     * Default class init
     */
		super.init(_SceneKey);
    
    // Bind the buttons whit their respective function
    this._bindFunctions();

    // Hide button in game splash screen
    this.getGroup("intro").visible = false;

    // update initial visible settings
    if(this.m_SceneKey == "stSplashScene")
    {
      // hide first play btn
      this.getTextObj("playButtonLoading").visible = false;
      this.getButtonObj("playGameLoading").visible = false;

      // Set specific config for loading fill asset
      this.getSpriteObj("trackFill").setScale(0.0, 1.0);
    }
    else
    {
      // show button in game splash screen
      this.getTextObj("playButtonLoading").visible = true;
      this.getButtonObj("playGameLoading").visible = true;
    }

    // set active
    this._setActiveFlag();
	}

  /**
   * Slot machine update
   */
  update()
  {
    /**
     * Default class update
     */
    super.update();
  }

  /**
   * resize the UI
   */
  resize()
  {
		/**
     * Default class resize
     */
    super.resize(); 
    
    // set correct scale for video
    this._resizeTutoAnim();

    // update game logo
    this._updateGameLogo();

    // hide logo
    this._updateBrandLogo();
    if(this.m_SceneKey == "stSplashScene")
    {
      this.getSpriteObj("trackFill").visible = true;
      this.getSpriteObj("loadingBG").visible = true;
    }
    else
    {
      this.getSpriteObj("trackFill").visible = false;
      this.getSpriteObj("loadingBG").visible = false;
    }
  }
  
  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Creates extra objects the current interface needs
   */
  _playTutoAnim()
  {
    // Create collection anim
    this.m_TutorialAnim = new stSpine(this.m_Scene, "ko_tutorial", this.m_Key);
    this.add(this.m_TutorialAnim);
    this.m_TutorialAnim.play("KO_tutorial", true, true);
    this.addToDynamicArray(this.m_TutorialAnim);

    // first rezize
    this._resizeTutoAnim();
  }

  /**
   * resize the tuto anim video
   */
  _resizeTutoAnim()
  {
    if(this.m_TutorialAnim && this.m_SceneKey == "stGameScene")
    {
      let videoArea = this.getAreaObj("videoIntro");
    
      if(window.stResMngr.m_Res == "1280x720")
      {
        this.m_TutorialAnim.setPosition(videoArea.cx, videoArea.cy + 20);
        this.m_TutorialAnim.setScale(1);
      }
      else
      {
        this.m_TutorialAnim.setPosition(videoArea.cx, videoArea.cy);
        this.m_TutorialAnim.setScale(0.8);
      }
    }
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update sound FX mute flag data
    window.stGameCtr.__subDataUpdate("Branding",
                                     this._setBranding.bind(this));
                                     
    // Update info fn subs
    window.stGameCtr.__subDataUpdate("LoadingProgress",
                                     this._updateFillBar.bind(this));

    // Language settings                  
    window.stGameCtr.__subDataUpdate("Language", 
                                     this._setLanguage.bind(this));

    // Play loading btn 
    this.getButtonObj("playGameLoading").bindOnPressed(this._nextScreen.bind(this));

    // Play btn 
    this.getButtonObj("playGame").bindOnPressed(this._onStartGame.bind(this));
  }

  /**
   * update fill bar  
   * 
   * @param {number} _Progress
   */
  _updateFillBar(_Progress)
  {
    if(this.m_SceneKey == "stSplashScene")
    {
      this.getSpriteObj("trackFill").setScale(_Progress, 1.0);
    }
  }

  /**
   * Set branding param
   * 
   * @param {String} _Branding
   */
  _setBranding(_Branding)
  {
    this.m_Branding = _Branding;
    this._updateBrandLogo();
  }

  /**
   * set available flag for spin control
   * 
   * @param {String} _language
   */
  _setLanguage(_language)
  {
    this.m_Language = _language;
    this._updateGameLogo();
  }
  
  /**
   * Show next screen
   */
  _nextScreen()
  {
    this.getGroup("intro").visible = true;
    this.getGroup("loading").visible = false;

    this._playTutoAnim();
    window.stGameCtr.__gameReady();
  }

  /**
   * Starts the game
   */
  _onStartGame()
  {
    // Finish animations
    this.m_TutorialAnim.stop();

    // change game bg depth
    window.stUIMngr.getUIObj("gameBackground").setDepth(0); 
    window.stGameCtr.__startGame();    
  }

  /**
   * Update the brand visible settings
   */
  _updateBrandLogo()
  {
    this.getSpriteObj("wmCasinoLogo").visible = (this.m_Branding == "wm") && (this.m_SceneKey == "stSplashScene");
    this.getSpriteObj("goldenHeroLogo").visible = (this.m_Branding == "goldenhero") && (this.m_SceneKey == "stSplashScene");
    this.getSpriteObj("gjgLogo").visible = !this.getSpriteObj("wmCasinoLogo").visible && 
                                           !this.getSpriteObj("goldenHeroLogo").visible && (this.m_SceneKey == "stSplashScene");
  }

  /**
   * Update the brand visible settings
   */
  _updateGameLogo()
  {
    this.getSpriteObj("gameLogoJap").visible = (this.m_Language == "ja");
    this.getSpriteObj("gameLogoKor").visible = (this.m_Language == "ko");
    this.getSpriteObj("gameLogoSChin").visible = (this.m_Language == "zh");
    this.getSpriteObj("gameLogoTChin").visible = (this.m_Language == "tw");
    this.getSpriteObj("gameLogoThai").visible = (this.m_Language == "th");
    this.getSpriteObj("gameLogoVie").visible = (this.m_Language == "vi");
    this.getSpriteObj("gameLogo").visible = !this.getSpriteObj("gameLogoJap").visible &&
                                            !this.getSpriteObj("gameLogoKor").visible &&
                                            !this.getSpriteObj("gameLogoSChin").visible &&
                                            !this.getSpriteObj("gameLogoTChin").visible &&
                                            !this.getSpriteObj("gameLogoThai").visible &&
                                            !this.getSpriteObj("gameLogoVie").visible;
  }
}