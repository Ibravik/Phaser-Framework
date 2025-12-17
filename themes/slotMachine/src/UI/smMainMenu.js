
import Phaser from "phaser";
import smUI from "../system/smUI";
import { eGAME_STATE } from "../controllers/smGameController";

/**
 * @classdesc
 * Game"s main menu.
 *  
 * @class stMainMenu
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
    
    /**
     * Current game state.
     *
     * @name m_GameState
     * @type {eGAME_STATE}
     */
    this.m_GameState = null;

    // ----------------------------Class members--------------------------------
  }

  /************************************************************************/
	/* Public class fn                                                      */
	/************************************************************************/
  /**
   * Main menu init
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

    // Set cheat objects invisible as default
    this.getTextObj("cheats").visible = false;
    this.getButtonObj("cheats").visible = false;

    // turn on bg event handler
    this.setBgEnable(true);

    // local reference 
    this._historyBtn = this.getButtonObj("history");
  }

  /**
   * UI update
   */
  update()
  {
    /**
     * Default class init
     */
    super.update();

    // update only in visible
    if(this.visible)
    {
      this._historyBtn.setEnable(this.m_GameState == eGAME_STATE.kBASEGAME && 
                                 window.stGameCtr.getAlreadyStopFlag()); 
    }
    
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

    // update logo visible
    this._updateBrandLogo();
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update game state data
    window.stGameCtr.__subDataUpdate("GameState", 
                                     this._setGameState.bind(this));

    // Update music volume data
    window.stGameCtr.__subDataUpdate("VolumeMusic",
                                     this._setMusicVolume.bind(this));

    // Update sound FX volume data
    window.stGameCtr.__subDataUpdate("VolumeSoundFX",
                                     this._setSoundFXVolume.bind(this));

    // Update music mute flag data
    window.stGameCtr.__subDataUpdate("MuteMusic",
                                     this._setMusicMuteFlag.bind(this));

    // Update sound FX mute flag data
    window.stGameCtr.__subDataUpdate("MuteSoundFX",
                                     this._setSoundFXMuteFlag.bind(this));

    // Update sound FX mute flag data
    window.stGameCtr.__subDataUpdate("Branding",
                                     this._setBranding.bind(this));
    // Update show cheats flag
    window.stGameCtr.__subDataUpdate("EnableCheats",
                                      this._setShowCheats.bind(this));

    // Menu close btn
    this.getButtonObj("close").bindOnPressed(this._onCloseBtnClick.bind(this));

    // music slider vol
    this.getSliderObj("music1Volume").bindOnDrag(this._onMusicSldrDrag.bind(this));

    // FX slider vol
    this.getSliderObj("soundFX1Volume").bindOnDrag(this._onFXSldrDrag.bind(this));

    // music checkbox btn
    this.getCheckBoxObj("musicVolume").bindOnPressed(this._onMusicCBClick.bind(this));

    // sound fx checkbox btn
    this.getCheckBoxObj("soundFXVolume").bindOnPressed(this._onSoundFXCBClick.bind(this));

    // Pay table btn
    this.getButtonObj("help").bindOnPressed(this._onHelpPagesBtnClick.bind(this));

    // Game history btn
    this.getButtonObj("history").bindOnPressed(this._onGameHistoryBtnClick.bind(this));

    // Cheat btn
    this.getButtonObj("cheats").bindOnPressed(this._onCheatsMenuBtnClick.bind(this));

    // dark mask
    this.bindOnPressedDarkMask(this._onMaskClick.bind(this));
  }

  /**
   * Set game state  
   * 
   * @param {eGAME_STATE} _GameState 
   */
  _setGameState(_GameState)
  {
    this.m_GameState = _GameState;
  }

  /**
   * Set music volume  
   * 
   * @param {number} _NewVolume 
   */
  _setMusicVolume(_NewVolume)
  {
    // Set slider value
    this.getSliderObj("music1Volume").setValue(_NewVolume);

    // Apply volume
    window.stSoundMngr.volumeChanel("music", _NewVolume);
  }

  /**
   * Set Sound fx volume  
   * 
   * @param {number} _NewVolume 
   */
  _setSoundFXVolume(_NewVolume)
  {
    // Set slider value
    this.getSliderObj("soundFX1Volume").setValue(_NewVolume);

    // Apply volume
    window.stSoundMngr.volumeChanel("fx", _NewVolume);
  }

  /**
   * Set music Mute  
   * 
   * @param {boolean} _MuteFlag 
   */
  _setMusicMuteFlag(_MuteFlag)
  {    
    // update slider visibility
    this.getSliderObj("music1Volume").visible = !_MuteFlag;

    // Set checkbox value
    this.getCheckBoxObj("musicVolume").setSwitchFlag(_MuteFlag);

    // Set music mute switch
    window.stSoundMngr.muteChannel("music", _MuteFlag);
  }

  /**
   * Set Sound fx Mute  
   * 
   * @param {number} _MuteFlag 
   */
  _setSoundFXMuteFlag(_MuteFlag)
  {
    // update slider visibility
    this.getSliderObj("soundFX1Volume").visible = !_MuteFlag;

    // Set checkbox value
    this.getCheckBoxObj("soundFXVolume").setSwitchFlag(_MuteFlag);

    // Set music mute switch
    window.stSoundMngr.muteChannel("fx", _MuteFlag);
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
   * Set show cheats param
   * 
   * @param {Boolean} _ShowCheats
   */
  _setShowCheats(_ShowCheats)
  {
    if(_ShowCheats && __DEV_OPT__)
    {      
      this.getTextObj("cheats").setString("cheats");
      this.getTextObj("cheats").visible = true;
      this.getButtonObj("cheats").visible = true;
    }
  }

  /**
   * Click close btn
   */
  _onCloseBtnClick()
  {
    // Comand fn
    window.stGameCtr.__hideUI();
  }

  /**
   * music slider drag
   */
  _onMusicSldrDrag()
  {
    // Update vol
    window.stGameCtr.__changeMusicVolume(this.getSliderObj("music1Volume").getValue());
  }

  /**
   * FX slider drag
   */
  _onFXSldrDrag()
  {
    // Update vol
    window.stGameCtr.__changeSoundFXVolume(this.getSliderObj("soundFX1Volume").getValue());
  }

  /**
   * click music switch
   */
  _onMusicCBClick()
  {
    window.stGameCtr.__muteMusic(this.getCheckBoxObj("musicVolume").getSwitchFlag());
  }

  /**
   * click sound FX switch
   */
  _onSoundFXCBClick()
  {
    window.stGameCtr.__muteSoundFX(this.getCheckBoxObj("soundFXVolume").getSwitchFlag());
  }

  /**
   * on help pages btn click
   */
  _onHelpPagesBtnClick()
  {
    window.stGameCtr.__hideUI();
    window.stGameCtr.__openHelpPagesUI();
  }

  /**
   * on game history btn click
   */
  _onGameHistoryBtnClick()
  {
    window.stGameCtr.__hideUI();    
    window.stUIMngr.getUIObj("gameHistory").startLoading();
    window.stGameCtr.__openGameHistoryUI();
  }
    
  /**
   * on cheats menu btn click
   */
  _onCheatsMenuBtnClick()
  {
    window.stGameCtr.__hideUI();
    window.stGameCtr.__openCheatsMenuUI();
  }

  /**
   * Show/Hide UI
   */
  _onMaskClick()
  {
    window.stGameCtr.__hideUI();
    window.stGameCtr.__endWin();
  }

  /**
   * Update the brand visible settings
   */
  _updateBrandLogo()
  {
    this.getSpriteObj("wmCasinoLogo").visible = (this.m_Branding == "wm");
    this.getSpriteObj("goldenHeroLogo").visible = (this.m_Branding == "goldenhero");
    this.getSpriteObj("gjgLogo").visible = !this.getSpriteObj("wmCasinoLogo").visible && 
                                           !this.getSpriteObj("goldenHeroLogo").visible;
  }
}