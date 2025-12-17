
import Phaser from "phaser";
import smUI from "../system/smUI";
import { eSLOT_MACHINE_STATE, eBONUS_KEYS, eGAME_STATE } from "../controllers/smGameController";
import { customFadeInAnim, fadeInAnim, fadeOutAnim, getGameConfigParam } from "../../../../src/utilities/stUtilities";
import { koWinMsg1, koWinMsg2 } from "../../../../src/utilities/stMixAnims";
import stText from "../../../../src/core/stText";
import { eSOUND_PRIORITY } from "../../../../src/managers/stSoundManager";
import stSpine from "../../../../src/core/stSpine";

/**
 * Screen state
 */
const SCREEN_STATE =
{
  kLINE             : 1,
  kLOOT_COMPLETE    : 2,
  kFREE_INTRO       : 3,    
  kFREE_COUNT       : 4,
  kFREE_COMPLETE    : 5,
  kFINISH           : 6,
}

/**
 * @classdesc
 * This class controls the pick cash bonus game
 *  
 * @class PickCash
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
     * Current game state.
     *
     * @name m_GameState
     * @type {eGAME_STATE}
     */
    this.m_GameState = null;

    /**
     * Current bonus game data
     *
     * @name m_BonusGame
     * @type {object}
     */
    this.m_BonusGame = null;

    /**
     * Server win lines result. This is the symbol index array that going to 
     * show in slot machine in win lines and the amount per line
     * { _winLine : [{ _index : 0, _visible : false }], _winAmount : 0 }
     *
     * @name m_BonusGameWinResult
     * @type {Object}
     */
    this.m_BonusGameWinResult = {};

    /**
     * Current available status for quick spin
     *
     * @name m_QuickSpinAvailableFlag
     * @type {boolean}
     */
    this.m_QuickSpinAvailableFlag = false;

    /**
     * Know if the autoplay is available in server
     *
     * @name m_AvailableAutoplayFlag
     * @type {boolean}
     */
    this.m_AvailableAutoplayFlag = false;
    
    /**
     * Current mute status for music
     *
     * @name m_MusicMuteFlag
     * @type {boolean}
     */
    this.m_MusicMuteFlag = false;

    /**
     * Current balance showed in HUD panel
     *
     * @name m_Balance
     * @type {Object}
     */
    this.m_Balance = 0;

    // ---------------------------------Others----------------------------------

    /**
     * Current screen to show during bonus game
     *
     * @name m_ScreenState
     * @type {SCREEN_STATE}
     */
    this.m_ScreenState = null;

    /**
     * complete anim controller
     *
     * @name m_AnimCtrl
     * @type {Array}
     */
    this.m_AnimCtrl = [];

    /**
     * are the bonus win line already showed?
     *
     * @name m_ShowBonusLineFlag
     * @type {boolean}
     */
    this.m_ShowBonusLineFlag = false;

    /**
     * loot complete show
     *
     * @name m_ShowLootCompleteFlag
     * @type {boolean}
     */
    this.m_ShowLootCompleteFlag = false;

    /**
     * Free spin intro show
     *
     * @name m_ShowFreeIntroFlag
     * @type {boolean}
     */
    this.m_ShowFreeIntroFlag = false;

    /**
     * Free spin conplete with win show
     *
     * @name m_ShowFreeCompleteWinFlag
     * @type {boolean}
     */
    this.m_ShowFreeCompleteWinFlag = false;

    /**
     * Free spin conplete with no win show
     *
     * @name m_ShowFreeCompleteNoWinFlag
     * @type {boolean}
     */
    this.m_ShowFreeCompleteNoWinFlag = false;

    /**
     * are the bonus already start?
     *
     * @name m_StartFlag
     * @type {boolean}
     */
    this.m_StartFlag = false;

    /**
     * idle slot machine state flag
     *
     * @name m_IdleFlag 
     * @type {Boolean}
     */
    this.m_IdleFlag = false;

    /**
     * resumen bonus active state flag
     *
     * @name m_ResumeFlag 
     * @type {Boolean}
     */
    this.m_ResumeFlag = false;

    /**
     * Free spin active bonus active state flag
     *
     * @name m_FreeSpinFlag 
     * @type {Boolean}
     */
    this.m_FreeSpinFlag = false;

    /**
     * Smash state
     *
     * @name m_SmashState
     * @type {Array}
     */
    this.m_SmashState = [];
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Game init
   * 
   * @param {string} _SceneKey
   */
  init(_SceneKey) 
  {
    /**
     * Default class init
     */
    super.init(_SceneKey, "lootBoxBonus");
   
    // Init the needed dynamic text for text animations
    this._initDynamicText();

    // Bind the buttons whit their respective function
    this._bindFunctions();

    // Reset all groups
    this._resetAll();

    // turn on bg event handler
    this.setBgEnable(true);

    // set active
    this._setActiveFlag();
  }

  /**
   * Resize
   */
  resize()
  {
    /**
     * Default class resize
     */
    super.resize();

    // Take the slot machine to work on
    let slotMachine = window.stUIMngr.getUIObj("slotMachine");

    // avoid errors
    if(!slotMachine)
    {
      return;
    }

    // get the new position and scale
    let x = slotMachine.m_ReelArea.x;
    let y = slotMachine.m_ReelArea.y;
    let sx = slotMachine.m_ReelArea.scaleX;
    let sy = slotMachine.m_ReelArea.scaleY;

    // set the new transform
    this._lootWinMessage.setPosition(x, y);
    this._lootWinMessage.setScale(sx, sy);

    this._freeIntroMessage.setPosition(x, y);
    this._freeIntroMessage.setScale(sx, sy);

    this._freeCompleteWinMessage.setPosition(x, y);
    this._freeCompleteWinMessage.setScale(sx, sy);

    this._freeCompleteNoWinMessage.setPosition(x, y);
    this._freeCompleteNoWinMessage.setScale(sx, sy);
  }

  /**
   * Update
   */
  update()
  {
    // update visibility
    /*this.visible = window.stGameCtr.getShowBonusGamesFlag() && 
                   this.m_BonusGame &&
                   this.m_BonusGame._id == eBONUS_KEYS.kLOOT_BOX;*/
                   
    /**
     * Default class update
     */
    super.update();

    // update if the bonus is already active
    if(this.visible &&  
       (this.m_BonusGame._active || this.m_BonusGame._complete || this.m_BonusGame._resume))
    {
      // update state machine flag
      this.m_IdleFlag = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                               eSLOT_MACHINE_STATE.kSTOP, 
                                                               eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                               eSLOT_MACHINE_STATE.kINIT, 
                                                               eSLOT_MACHINE_STATE.kWIN]);

      // Show current screen 
      this._showScreen();
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Creates external objects the interface needs
   */
  _initDynamicText()
  {
    // Add a screen center relative container
    this._lootWinMessage = this.m_Scene.add.container();
    this._lootWinMessage.visible = false;
    this.add(this._lootWinMessage);
    
    // Add a container for text center relative container
    let textContainer = this.m_Scene.add.container();
    this._lootWinMessage.add(textContainer);

    // Add the glow spine anim
    let glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    textContainer.add(glowAnim);
    this.addToDynamicArray(glowAnim);
    
    // Add dynamic text 
    let lootMsg = new stText(this.m_Scene);
    lootMsg.init("LB_CompleteMsg");
    lootMsg.setSettings(this.getParam("lootMsgSetting"));
    textContainer.add(lootMsg);
    this.addToDynamicArray(lootMsg);
    
    let lootAmount = new stText(this.m_Scene);
    lootAmount.init("LB_CompleteAmount");
    lootAmount.setSettings(this.getParam("lootAmountSetting"));
    textContainer.add(lootAmount);
    this.addToDynamicArray(lootAmount);
    
    // Add dynamic text masks
    let lootMsgMask = new stText(this.m_Scene);
    lootMsgMask.init("LB_CompleteMsgMask");
    lootMsgMask.setSettings(this.getParam("lootMsgSetting"));
    textContainer.add(lootMsgMask);
    this.addToDynamicArray(lootMsgMask);
    
    let lootAmountMask = new stText(this.m_Scene);
    lootAmountMask.init("LB_CompleteAmountMask");
    lootAmountMask.setSettings(this.getParam("lootAmountSetting"));
    textContainer.add(lootAmountMask);
    this.addToDynamicArray(lootAmountMask);

    // Add a screen center relative container
    this._freeIntroMessage = this.m_Scene.add.container();
    this._freeIntroMessage.visible = false;
    this.add(this._freeIntroMessage);
    
    // Add a container for text center relative container
    textContainer = this.m_Scene.add.container();
    this._freeIntroMessage.add(textContainer);

    // Add the glow spine anim
    glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    textContainer.add(glowAnim);
    this.addToDynamicArray(glowAnim);

    // Add dynamic text 
    lootMsg = new stText(this.m_Scene);
    lootMsg.init("FS_IntroMsg");
    lootMsg.setSettings(this.getParam("freeIntroMsgSetting"));
    textContainer.add(lootMsg);
    this.addToDynamicArray(lootMsg);
    
    lootAmount = new stText(this.m_Scene);
    lootAmount.init("FS_IntroAmount");
    lootAmount.setSettings(this.getParam("freeIntroAmountSetting"));
    textContainer.add(lootAmount);
    this.addToDynamicArray(lootAmount);

    // Add dynamic text masks
    lootMsgMask = new stText(this.m_Scene);
    lootMsgMask.init("FS_IntroMsgMask");
    lootMsgMask.setSettings(this.getParam("freeIntroMsgSetting"));
    textContainer.add(lootMsgMask);
    this.addToDynamicArray(lootMsgMask);
    
    lootAmountMask = new stText(this.m_Scene);
    lootAmountMask.init("FS_IntroAmountMask");
    lootAmountMask.setSettings(this.getParam("freeIntroAmountSetting"));
    textContainer.add(lootAmountMask);
    this.addToDynamicArray(lootAmountMask);

    // Add a screen center relative container
    this._freeCompleteWinMessage = this.m_Scene.add.container();
    this._freeCompleteWinMessage.visible = false;
    this.add(this._freeCompleteWinMessage);
    
    // Add a container for text center relative container
    textContainer = this.m_Scene.add.container();
    this._freeCompleteWinMessage.add(textContainer);

    // Add the glow spine anim
    glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    textContainer.add(glowAnim);
    this.addToDynamicArray(glowAnim);
    
    // Add dynamic text 
    lootMsg = new stText(this.m_Scene);
    lootMsg.init("FS_CompleteWinMsg");
    lootMsg.setSettings(this.getParam("freeWinMsgSetting"));
    textContainer.add(lootMsg);
    this.addToDynamicArray(lootMsg);
    
    lootAmount = new stText(this.m_Scene);
    lootAmount.init("FS_CompleteWinAmount");
    lootAmount.setSettings(this.getParam("freeWinAmountSetting"));
    textContainer.add(lootAmount);
    this.addToDynamicArray(lootAmount);
    
    // Add dynamic text masks
    lootMsgMask = new stText(this.m_Scene);
    lootMsgMask.init("FS_CompleteWinMsgMask");
    lootMsgMask.setSettings(this.getParam("freeWinMsgSetting"));
    textContainer.add(lootMsgMask);
    this.addToDynamicArray(lootMsgMask);
    
    lootAmountMask = new stText(this.m_Scene);
    lootAmountMask.init("FS_CompleteWinAmountMask");
    lootAmountMask.setSettings(this.getParam("freeWinAmountSetting"));
    textContainer.add(lootAmountMask);
    this.addToDynamicArray(lootAmountMask);

    // Add a screen center relative container
    this._freeCompleteNoWinMessage = this.m_Scene.add.container();
    this._freeCompleteNoWinMessage.visible = false;
    this.add(this._freeCompleteNoWinMessage);
    
    // Add a container for text center relative container
    textContainer = this.m_Scene.add.container();
    this._freeCompleteNoWinMessage.add(textContainer);

    // Add the glow spine anim
    glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    textContainer.add(glowAnim);
    this.addToDynamicArray(glowAnim);

    // Add dynamic text 
    lootMsg = new stText(this.m_Scene);
    lootMsg.init("FS_CompleteNoWinMsg");
    lootMsg.setSettings(this.getParam("freeNoWinMsgSetting"));
    textContainer.add(lootMsg);
    this.addToDynamicArray(lootMsg);
    
    // Add dynamic text masks
    lootMsgMask = new stText(this.m_Scene);
    lootMsgMask.init("FS_CompleteNoWinMsgMask");
    lootMsgMask.setSettings(this.getParam("freeNoWinMsgSetting"));
    textContainer.add(lootMsgMask);
    this.addToDynamicArray(lootMsgMask);
  }

  /**
   * Prepare all the ui to show correct info
   */
  _resetAll()
  {
    // reset visibility
    this.m_ShowBonusLineFlag = false;
    this.m_ShowLootCompleteFlag = false;
    this.m_ShowFreeIntroFlag = false;
    this.getGroup("freeSpinsCounter").visible = false;
    this.m_ShowFreeCompleteWinFlag = false;
    this.m_ShowFreeCompleteNoWinFlag = false;

    // reset alphas
    this.m_DarkMask.setAlpha(0);
  }

  /**
   * Start the bonus game
   */
  _end()
  { 
    // update if needed
    if(this.m_BonusGame._sumWinnings > 0)
    {
      let hud = window.stUIMngr.getUIObj("hud");

      hud.updateHudBalance(this.m_Balance);
      hud.updateWinBox(true, this.m_BonusGame._sumWinnings);
    }

    // save if the bonus is a resume one
    this.m_ResumeFlag = this.m_BonusGame._resume;
    this.m_FreeSpinFlag = this.m_BonusGame._freeSpin != null && 
                          this.m_BonusGame._freeSpin != undefined;

    // End bonus games in game controller
    window.stGameCtr.__endBonusGame();

    // reset all to start
    this._resetAll();

    // reset all anims
    this._resetAnimCtrl();

    // Update flag
    this.m_StartFlag = false;

    // return the bg to normal one
    window.stUIMngr.getUIObj("gameBackground").setBackground("normalBG");
    
    // return autoplay btn
    let hud = window.stUIMngr.getUIObj("hud");
    hud.showFreeSpinsWinAmount(false);
    let autoSpin = hud.getButtonObj("autoSpin");
    autoSpin.setAlpha(1);
    autoSpin.visible = true && this.m_AvailableAutoplayFlag;

    // show KO Meter
    window.stGameCtr.setUIActive("koArea", true);

    // update symbol last spin
    this._updateReels();

    // clean smash
    this.m_SmashState = [];
    
    // Set initial state
    this.m_ScreenState = null;
  }

  /**
   * Show current correct screen
   */
  _showScreen() 
  {
    switch (this.m_ScreenState)
    {
      case SCREEN_STATE.kLINE:
      {
        this._showLine();
      }
      break;
      case SCREEN_STATE.kLOOT_COMPLETE:
      {
        this._showLootComplete();
      }
      break;
      case SCREEN_STATE.kFREE_INTRO:
      {
        this._showFreeIntro();
      }
      break;
      case SCREEN_STATE.kFREE_COUNT:
      {
        this._showCount();
      }
      break;
      case SCREEN_STATE.kFREE_COMPLETE:
      {
        this._showComplete();
      }
      break;
    }
  }

  /**
   * Show bonus line
   */
  _showLine()
  {
    // If the animation already start, then get out of here
    if(this.m_ShowBonusLineFlag || !this.m_IdleFlag)
    {
      return;
    }

    // Reset screens
    this._resetAll();

    // Play the symbol anim
    this._playLineAnim();
  }

  /**
   * hide bonus line
   */
  _hideLine()
  {
    // Avoid changes if the screen already change
    if(this.m_ScreenState != SCREEN_STATE.kLINE)
    {
      return;
    }

    // reset anim controllers
    this._resetAnimCtrl();

    // reset smash symbol look
    this._updateToOpenChest();

    // Next screen
    this.m_ScreenState = SCREEN_STATE.kLOOT_COMPLETE;
  }

  /**
   * Show loot complete screen
   */
  _showLootComplete()
  {
    // skip if not loot bonus present
    if(this.m_BonusGame._loot == undefined || this.m_BonusGame._loot == null)
    {
      this._hideLootComplete();
      
      return;
    }

    // If the animation already start, then get out of here
    if(this.m_ShowLootCompleteFlag)
    {
      return;
    }

    // Reset screens
    this._resetAll();

    // Play the loot box complete anim
    this._playLootCompleteAnim();
  }

  /**
   * hide loot complete screen
   */
  _hideLootComplete()
  {
    // Avoid changes if the screen already change
    if(this.m_ScreenState != SCREEN_STATE.kLOOT_COMPLETE)
    {
      return;
    }

    // reset anim controllers
    this._resetAnimCtrl();

    // update if needed
    if(this.m_BonusGame._loot)
    {
      let hud = window.stUIMngr.getUIObj("hud");
      hud.updateWinBox(false, this.m_BonusGame._loot._sumWinnings);
    }

    // Next screen
    this.m_ScreenState = SCREEN_STATE.kFREE_INTRO;
  }

  /**
   * Show loot complete screen
   */
  _showFreeIntro()
  {
    // skip if not loot bonus present
    if(this.m_BonusGame._freeSpin == undefined || this.m_BonusGame._freeSpin == null)
    {
      this._hideFreeIntro();
      
      return;
    }

    // If the animation already start, then get out of here
    if(this.m_ShowFreeIntroFlag)
    {
      return;
    }

    // Reset screens
    this._resetAll();

    // Play the loot box complete anim
    this._playFreeIntroAnim();
  }

  /**
   * hide loot complete screen
   */
  _hideFreeIntro()
  {
    // Avoid changes if the screen already change
    if(this.m_ScreenState != SCREEN_STATE.kFREE_INTRO)
    {
      return;
    }

    if(this.m_BonusGame._freeSpin)
    {
      // Change background
      window.stUIMngr.getUIObj("gameBackground").setBackground("freeSpinsBG");
      
      // Hide KO Meter
      window.stGameCtr.setUIActive("koArea", false);

      let hud = window.stUIMngr.getUIObj("hud");
      hud.updateWinBox(false, 0);
      hud.showFreeSpinsWinAmount(true);
    }
    
    // reset anim controllers
    this._resetAnimCtrl();

    // Next screen
    this.m_ScreenState = SCREEN_STATE.kFREE_COUNT;
  }

  /**
   * Show summary screen in free games UI
   */
  _showCount()
  {
    // skip if not loot bonus present
    if(this.m_BonusGame._freeSpin == undefined || this.m_BonusGame._freeSpin == null)
    {
      this._hideCount();
      
      return;
    }

    if(this.getGroup("freeSpinsCounter").visible)
    {
      return;
    }

    // reset enable mask
    this.setBgEnable(false);

    // Reset screens
    this._resetAll();

    // show screen
    this._playCountAnim();
  }

  /**
   * Show summary screen in free games UI
   */
  _hideCount()
  {
    // Avoid changes if the screen already change
    if(this.m_ScreenState != SCREEN_STATE.kFREE_COUNT || 
       !this.m_BonusGame._complete)
    {
      return;
    }

    // reset anim controllers
    this._resetAnimCtrl();

    // return autoplay btn
    let hud = window.stUIMngr.getUIObj("hud");
    hud.getButtonObj("autoSpin").setAlpha(1);
    hud.getButtonObj("autoSpin").visible = true && this.m_AvailableAutoplayFlag;

    // Next screen
    this.m_ScreenState = SCREEN_STATE.kFREE_COMPLETE;
  }
  
  /**
   * Show standard screen in free games UI
   */
  _showComplete()
  {
    // skip if not loot bonus present
    if(this.m_BonusGame._freeSpin == undefined || this.m_BonusGame._freeSpin == null)
    {
      this._hideComplete();
      
      return;
    }

    // If the animation already start, then get out of here
    if(this.m_ShowFreeCompleteWinFlag || this.m_ShowFreeCompleteNoWinFlag || !this.m_IdleFlag)
    {
      return;
    }
    
    // reset enable mask
    this.setBgEnable(true);

    // Reset screens
    this._resetAll();

    // show screen
    this._playCompleteAnim();
  }

  /**
   * hide standard screen in free games UI
   */
  _hideComplete()
  {
    // Avoid changes if the screen already change
    if(this.m_ScreenState != SCREEN_STATE.kFREE_COMPLETE)
    {
      return;
    }

    // reset anim controllers
    this._resetAnimCtrl();

    // update if needed
    if(this.m_BonusGame._freeSpin)
    {
      let hud = window.stUIMngr.getUIObj("hud");
      hud.updateWinBox(false, this.m_BonusGame._freeSpin._sumWinnings);

      setTimeout(this._end.bind(this), this.getParam("fReturnBaseGame"));
    }
    else
    {
      this._end();
    }    

    // Next screen
    this.m_ScreenState = SCREEN_STATE.kFINISH;
  }

  /**
   * Show bonus win line only
   */
  _playLineAnim()
  {
    window.stSoundMngr.playSound("fx", "HOFKO_LootBoxWin");

    let hud = window.stUIMngr.getUIObj("hud");
    hud.updateWinBox(true, 0);

    // update dark mask config
    let animCfg = {
      _Duration: this.getParam("lineDMFadeInTime"), 
      _OnStart: null,
      _OnComplete: null,
      _AlphaIn: 0,
      _AlphaOut: this.getParam("lineDMFadeInAlpha") 
    };
    this.m_AnimCtrl.push(customFadeInAnim(this.m_DarkMask, animCfg));

    // set the trigger at the end
    setTimeout(this._hideLine.bind(this), this.getParam("lineTotalTime"));

    // Take the slot machine to work on
    let slotMachine = window.stUIMngr.getUIObj("slotMachine");

    // Set all settings for win obj 
    slotMachine.prepareWinSymbols(this.m_BonusGameWinResult);

    // save smash state of the symbols
    for(let i = 0; i < slotMachine.m_ReelContainer.length; i++)
    {
      let reel = slotMachine._getReel(i);
      let smashReel = [];
      for(let j = 0; j < reel.m_SymbolContainer.length; j++)
      {
        let symbol = reel.m_SymbolContainer.getAt(j);
        smashReel.push(symbol._smash);
      }
      this.m_SmashState.push(smashReel);
    }

    //Start anim
    slotMachine.m_ReelIndex = 0;
    this._startReelWin(0);

    // Update visible flag
    this.m_ShowBonusLineFlag = true;
  }

  /**
   * Start the Win per reel behavior
   * 
   * @param {number} _Delay
   */
  _startReelWin(_Delay)
  {
    // Take the slot machine to work on
    let slotMachine = window.stUIMngr.getUIObj("slotMachine");

    // Set the delay for next reel to stop
    setTimeout(function()
    {
      // Get out if all the reels already start
      if(slotMachine.m_ReelIndex >= slotMachine.m_ReelContainer.length || 
         this.m_ScreenState != SCREEN_STATE.kLINE || 
         this.m_GameState != eGAME_STATE.kBONUSGAME)
      {
        return;
      }
     
      // play win line
      slotMachine.m_WinLine.play(slotMachine.m_ReelIndex++, "open");

      // Continue with the next reel
      this._startReelWin(this.getParam("lineTimeOffset"));
    }.bind(this), Math.max(_Delay, 1));
  }

  /**
   * Play loot complete anim with amount
   */
  _playLootCompleteAnim()
  {
    let hud = window.stUIMngr.getUIObj("hud");
   
    // Show message anim
    let animCfg = {
      _glowInDelay: this.getParam("lGlowInDelay"),
      _glowInEase: this.getParam("lGlowInEase"),
      _glowInTime: this.getParam("lGlowInTime"),
      _glowInScale: this.getParam("lGlowInScale"),
      _glowInAlpha: this.getParam("lGlowInAlpha"),
      _glowAnimKey: this.getParam("lGlowAnimKey"),

      _mgsInDelay: this.getParam("lMgsInDelay"),
      _mgsInEase: this.getParam("lMgsInEase"),
      _mgsInPosY: this.getParam("lMgsInPosY"),
      _mgsInScale: this.getParam("lMgsInScale"),
      _mgsInTime: this.getParam("lMgsInTime"),

      _mgsFitDelay: this.getParam("lMgsFitDelay"),
      _mgsFitEase: this.getParam("lMgsFitEase"),
      _mgsFitPosY: this.getParam("lMgsFitPosY"),
      _mgsFitScale: this.getParam("lMgsFitScale"),
      _mgsFitTime: this.getParam("lMgsFitTime"),

      _showGlow: true,

      _showAmount: true,

      _amInDelay: this.getParam("lAmInDelay"),
      _amInEase: this.getParam("lAmInEase"),
      _amInPosY: this.getParam("lAmInPosY"),
      _amInScale: this.getParam("lAmInScale"),
      _amInTime: this.getParam("lAmInTime"),

      _amCountTotal: this.m_BonusGame._loot._sumWinnings,
      _amCountTime: this.getParam("lAmCountTime"),

      _amBounceInEase: this.getParam("lAmBounceInEase"),
      _amBounceInScale: this.getParam("lAmBounceInScale"),
      _amBounceInTime: this.getParam("lAmBounceInTime"),

      _amBounceFitEase: this.getParam("lAmBounceFitEase"),
      _amBounceFitScale: this.getParam("lAmBounceFitScale"),
      _amBounceFitTime: this.getParam("lAmBounceFitTime"),

      _allFitDelay: this.getParam("lAllFitDelay"),
      _allFitEase: this.getParam("lAllFitEase"),
      _allFitScale: this.getParam("lAllFitScale"),
      _allFitTime: this.getParam("lAllFitTime"), 

      _allOutDelay: this.getParam("lAllOutDelay"),
      _allOutEase: this.getParam("lAllOutEase"),
      _allOutAlpha: this.getParam("lAllOutAlpha"),
      _allOutScale: this.getParam("lAllOutScale"),
      _allOutTime: this.getParam("lAllOutTime"),

      _onInStart: function() 
      {
        window.stSoundMngr.playSound("fx", "HOFKO_SpecialWin"); 
        window.stSoundMngr.pauseSound("music", "HOFKO_BaseGameMusic");
        window.stSoundMngr.pauseSound("music", "HOFKO_FreeSpinsMusic");

        this._onStartWin();
      }.bind(this), 
      _onInComplete: null,
      _onInFitStart: function()
      {
        window.stSoundMngr.playSound("fx", "HOFKO_CountUp", eSOUND_PRIORITY.kLOW, {loop: true});
      }.bind(this), 
      _onInFitComplete: null,
      _onAmBounceInStart: function()
      {
        window.stSoundMngr.stopSound("fx", "HOFKO_CountUp");
        window.stSoundMngr.playSound("fx", "HOFKO_CountUp", eSOUND_PRIORITY.kLOW, {loop: false});
        
        hud.updateWinBox(true, this.m_BonusGame._loot._sumWinnings);
      }.bind(this),
      _onAmBounceInComplete: null,
      _onAmBounceOutStart: null,
      _onAmBounceOutComplete: null,
      _onOutFitStart: null, 
      _onOutFitComplete: null,
      _onOutStart: function() 
      {
        window.stSoundMngr.resumeSound("music", "HOFKO_BaseGameMusic");
      }.bind(this), 
      _onOutComplete: this._hideLootComplete.bind(this),
    };
    this.m_AnimCtrl = this.m_AnimCtrl.concat(koWinMsg1(this._lootWinMessage, animCfg));

    // update visible flag
    this.m_ShowLootCompleteFlag = true;
  }

  /**
   * Play free spin intro anim 
   */
  _playFreeIntroAnim()
  {
    // Show message anim
    let animCfg = {
      _glowInDelay: this.getParam("fGlowInDelay"),
      _glowInEase: this.getParam("fGlowInEase"),
      _glowInTime: this.getParam("fGlowInTime"),
      _glowInScale: this.getParam("fGlowInScale"),
      _glowInAlpha: this.getParam("fGlowInAlpha"),
      _glowAnimKey: this.getParam("fGlowAnimKey"),

      _allInDelay: (this.m_BonusGame._loot ? this.getParam("fAllInDelay") : 0),
      _allInEase: this.getParam("fAllInEase"),
      _allInScale: this.getParam("fAllInScale"),
      _allInTime: this.getParam("fAllInTime"),

      _showGlow: true,

      _showAmount: true,

      _amTotal: this.m_BonusGame._freeSpin._gamesRemaining,

      _msgPosY: this.getParam("fMsgPosY"),
      _amountPosY: this.getParam("fAmountPosY"),

      _allFitDelay: this.getParam("fAllFitDelay"),
      _allFitEase: this.getParam("fAllFitEase"),
      _allFitScale: this.getParam("fAllFitScale"),
      _allFitTime: this.getParam("fAllFitTime"), 

      _allOutDelay: this.getParam("fAllOutDelay"),
      _allOutEase: this.getParam("fAllOutEase"),
      _allOutAlpha: this.getParam("fAllOutAlpha"),
      _allOutScale: this.getParam("fAllOutScale"),
      _allOutTime: this.getParam("fAllOutTime"),

      _onInStart: function() 
      {
        window.stSoundMngr.playSound("fx", "HOFKO_NormalWin"); 
        this._onStartWin();
      }.bind(this), 
      _onInComplete: null,
      _onOutStart: null, 
      _onOutComplete: this._hideFreeIntro.bind(this), 
      _onOutFitStart: null, 
      _onOutFitComplete: null 
    };
    this.m_AnimCtrl = this.m_AnimCtrl.concat(koWinMsg2(this._freeIntroMessage, animCfg));
    
    // update visible flag
    this.m_ShowFreeIntroFlag = true;
  }

  /**
   * Fade in count screens elements
   */
  _playCountAnim()
  {
    let animConfig = { 
      _Duration : this.getParam("fCountFadeInTime"), 
      _OnStart : window.stGameCtr.setBonusGameSpinBlockFlag.bind(window.stGameCtr, false), 
      _OnComplete : window.stGameCtr.sendBonusGameSpinSignal.bind(window.stGameCtr), 
    };
    fadeInAnim(this.getGroup("freeSpinsCounter"), animConfig);

    // hide autoplay btn
    if(this.m_AvailableAutoplayFlag)
    {
      let btn = window.stUIMngr.getUIObj("hud").getButtonObj("autoSpin");
      animConfig = { 
        _Duration : this.getParam("fCountFadeInTime"), 
        _OnStart : null, 
        _OnComplete : null };
      fadeOutAnim(btn, animConfig);
    }
  }

  /**
   * Show total win earned in free spins
   */
  _playCompleteAnim()
  {
    let hud = window.stUIMngr.getUIObj("hud");

    if(this.m_BonusGame._freeSpin._sumWinnings > 0)
    {
      // Show message anim
      let animCfg = {
        _glowInDelay: this.getParam("fwGlowInDelay"),
        _glowInEase: this.getParam("fwGlowInEase"),
        _glowInTime: this.getParam("fwGlowInTime"),
        _glowInScale: this.getParam("fwGlowInScale"),
        _glowInAlpha: this.getParam("fwGlowInAlpha"),
        _glowAnimKey: this.getParam("fwGlowAnimKey"),

        _mgsInDelay: this.getParam("fwMgsInDelay"),
        _mgsInEase: this.getParam("fwMgsInEase"),
        _mgsInPosY: this.getParam("fwMgsInPosY"),
        _mgsInScale: this.getParam("fwMgsInScale"),
        _mgsInTime: this.getParam("fwMgsInTime"),

        _mgsFitDelay: this.getParam("fwMgsFitDelay"),
        _mgsFitEase: this.getParam("fwMgsFitEase"),
        _mgsFitPosY: this.getParam("fwMgsFitPosY"),
        _mgsFitScale: this.getParam("fwMgsFitScale"),
        _mgsFitTime: this.getParam("fwMgsFitTime"),

        _showGlow: true,

        _showAmount: true,

        _amInDelay: this.getParam("fwAmInDelay"),
        _amInEase: this.getParam("fwAmInEase"),
        _amInPosY: this.getParam("fwAmInPosY"),
        _amInScale: this.getParam("fwAmInScale"),
        _amInTime: this.getParam("fwAmInTime"),

        _amCountTotal: this.m_BonusGame._freeSpin._sumWinnings,
        _amCountTime: this.getParam("fwAmCountTime"),

        _amBounceInEase: this.getParam("fwAmBounceInEase"),
        _amBounceInScale: this.getParam("fwAmBounceInScale"),
        _amBounceInTime: this.getParam("fwAmBounceInTime"),

        _amBounceFitEase: this.getParam("fwAmBounceFitEase"),
        _amBounceFitScale: this.getParam("fwAmBounceFitScale"),
        _amBounceFitTime: this.getParam("fwAmBounceFitTime"),

        _allFitDelay: this.getParam("fwAllFitDelay"),
        _allFitEase: this.getParam("fwAllFitEase"),
        _allFitScale: this.getParam("fwAllFitScale"),
        _allFitTime: this.getParam("fwAllFitTime"), 

        _allOutDelay: this.getParam("fwAllOutDelay"),
        _allOutEase: this.getParam("fwAllOutEase"),
        _allOutAlpha: this.getParam("fwAllOutAlpha"),
        _allOutScale: this.getParam("fwAllOutScale"),
        _allOutTime: this.getParam("fwAllOutTime"),

        _onInStart: function() 
        {
          window.stSoundMngr.playSound("fx", "HOFKO_SpecialWin"); 
          window.stSoundMngr.pauseSound("music", "HOFKO_BaseGameMusic");
          window.stSoundMngr.pauseSound("music", "HOFKO_FreeSpinsMusic");

          this._onStartWin();
        }.bind(this), 
        _onInComplete: null, 
        _onInFitStart: function(){
          // Play count up
          window.stSoundMngr.playSound("fx", "HOFKO_CountUp", eSOUND_PRIORITY.kLOW, {loop: true});
        }.bind(this),
        _onInFitComplete: null,
        _onAmBounceInStart:  function()
        {
          window.stSoundMngr.stopSound("fx", "HOFKO_CountUp");
          window.stSoundMngr.playSound("fx", "HOFKO_CountUp", eSOUND_PRIORITY.kLOW, {loop: false});
                                        
          hud.updateWinBox(true, this.m_BonusGame._freeSpin._sumWinnings);
        }.bind(this),
        _onAmBounceInComplete: null,
        _onAmBounceOutStart: null,
        _onAmBounceOutComplete: null,
        _onOutFitStart: null, 
        _onOutFitComplete: null,
        _onOutStart: null,
        _onOutComplete: this._hideComplete.bind(this),
      };
      this.m_AnimCtrl = this.m_AnimCtrl.concat(koWinMsg1(this._freeCompleteWinMessage, animCfg));

      // update visible flag
      this.m_ShowFreeCompleteWinFlag = true;
    }
    else
    {
      // Show message anim
      let animCfg = {
        _glowInDelay: this.getParam("fnwGlowInDelay"),
        _glowInEase: this.getParam("fnwGlowInEase"),
        _glowInTime: this.getParam("fnwGlowInTime"),
        _glowInScale: this.getParam("fnwGlowInScale"),
        _glowInAlpha: this.getParam("fnwGlowInAlpha"),
        _glowAnimKey: this.getParam("fnwGlowAnimKey"),

        _allInDelay: this.getParam("fnwAllInDelay"),
        _allInEase: this.getParam("fnwAllInEase"),
        _allInScale: this.getParam("fnwAllInScale"),
        _allInTime: this.getParam("fnwAllInTime"),

        _showGlow: true,
        
        _showAmount: false,

        _amTotal: 0,

        _msgPosY: this.getParam("fnwMsgPosY"),
        _amountPosY: this.getParam("fnwAmountPosY"),

        _allFitDelay: this.getParam("fnwAllFitDelay"),
        _allFitEase: this.getParam("fnwAllFitEase"),
        _allFitScale: this.getParam("fnwAllFitScale"),
        _allFitTime: this.getParam("fnwAllFitTime"), 

        _allOutDelay: this.getParam("fnwAllOutDelay"),
        _allOutEase: this.getParam("fnwAllOutEase"),
        _allOutAlpha: this.getParam("fnwAllOutAlpha"),
        _allOutScale: this.getParam("fnwAllOutScale"),
        _allOutTime: this.getParam("fnwAllOutTime"),

        _onInStart: function() 
        {
          window.stSoundMngr.playSound("fx", "HOFKO_SpecialWin"); 
          window.stSoundMngr.pauseSound("music", "HOFKO_BaseGameMusic");
          window.stSoundMngr.pauseSound("music", "HOFKO_FreeSpinsMusic");

          this._onStartWin();
        }.bind(this), 
        _onInComplete: null,
        _onOutFitStart: null, 
        _onOutFitComplete: null,
        _onOutStart: null,
        _onOutComplete: this._hideComplete.bind(this),
      };
      this.m_AnimCtrl = this.m_AnimCtrl.concat(koWinMsg2(this._freeCompleteNoWinMessage, animCfg));

      // update visible flag
      this.m_ShowFreeCompleteNoWinFlag = true;
    }
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // autoplay available                  
    window.stGameCtr.__subDataUpdate("AvailableAutoplay", 
                                     this._setAvailableAutoplayFlag.bind(this));

    // Update game state data
    window.stGameCtr.__subDataUpdate("GameState", 
                                     this._setGameState.bind(this));

    // Update bonus line data
    window.stGameCtr.__subDataUpdate("BonusGameWinResult", 
                                     this._setBonusWinResult.bind(this));

    // Update bonus game data
    window.stGameCtr.__subDataUpdate("BonusGame", 
                                     this._setBonusGame.bind(this));

    // Update quick spn available flag                                 
    window.stGameCtr.__subDataUpdate("AvailableQuickSpin",
                                     this._setQuickSpin.bind(this));

    // Update balance data
    window.stGameCtr.__subDataUpdate("Balance", 
                                     this._setBalance.bind(this));

    // Set slam stop to btn
    this.getButtonObj("freespins").bindOnPressed(window.stGameCtr.__slamStopSpin.bind(window.stGameCtr));

    // dark mask
    this.bindOnPressedDarkMask(this._onMaskClick.bind(this), false);
  }

  /**
   * set available flag for autoplay
   * 
   * @param {Boolean} _availableAutoplayFlag
   */
  _setAvailableAutoplayFlag(_availableAutoplayFlag)
  {
    this.m_AvailableAutoplayFlag = _availableAutoplayFlag;
  }

  /**
   * Set game state  
   * 
   * @param {eGAME_STATE} _GameState 
   */
  _setGameState(_GameState)
  {
    // update game state
    this.m_GameState = _GameState;
  }
  
  /**
   * Set bonus game line data
   * 
   * @param {Object} _BonusLine 
   */
  _setBonusWinResult(_BonusLine)
  {
    this.m_BonusGameWinResult = _BonusLine;
  }
  
  /**
   * Set bonus game data
   * 
   * @param {Object} _CurrentBonus 
   */
  _setBonusGame(_CurrentBonus)
  {
    this.m_BonusGame = _CurrentBonus;

    if(!this.m_BonusGame)
    {
      return;
    }
    if(this.m_BonusGame._id != eBONUS_KEYS.kLOOT_BOX)
    {
      return;
    }

    // Set counter
    this._updateCounterTxt();

    // not init at all
    if(this.m_BonusGame._active && !this.m_StartFlag)
    {
      this.m_StartFlag = true;
      this.m_ScreenState = SCREEN_STATE.kLINE;
    }
    
    // resume from some point
    else if(this.m_BonusGame._resume && !this.m_StartFlag)
    {
      this.m_StartFlag = true;
      this.m_ScreenState = SCREEN_STATE.kFREE_INTRO;
    }

    else if(this.m_BonusGame._complete)
    {
      this._hideCount();
    }
  }

  /**
   * set quick spin available flag  
   * 
   * @param {boolean} _QuickSpin 
   */
  _setQuickSpin(_QuickSpin)
  {
    this.m_QuickSpinAvailableFlag = _QuickSpin;
    this.getButtonObj("freespins").visible = _QuickSpin;
  }

  /**
   * Set balance  
   * 
   * @param {number} _NewBalance 
   */
  _setBalance(_NewBalance)
  {
    this.m_Balance = _NewBalance;
  }

  /**
   * click plus
   */
  _onMaskClick()
  {
    switch (this.m_ScreenState)
    {
      case SCREEN_STATE.kLINE:
      {
        // stop sounds
        window.stSoundMngr.stopSound("fx", "HOFKO_LootBoxWin");

        this._hideLine();
      }
      break;
      case SCREEN_STATE.kLOOT_COMPLETE:
      {
        // Stop sounds
        window.stSoundMngr.stopSound("fx", "HOFKO_CountUp");
        window.stSoundMngr.stopSound("fx", "HOFKO_SpecialWin");
        window.stSoundMngr.resumeSound("music", "HOFKO_BaseGameMusic");

        this._hideLootComplete();
      }
      break;
      case SCREEN_STATE.kFREE_INTRO:
      {
        // Stop sounds
        window.stSoundMngr.stopSound("fx", "HOFKO_NormalWin");
        
        this._hideFreeIntro();
      }
      break;
      case SCREEN_STATE.kFREE_COUNT:
      {
        
      }
      break;
      case SCREEN_STATE.kFREE_COMPLETE:
      {
        // Stop sounds
        window.stSoundMngr.stopSound("fx", "HOFKO_CountUp");
        window.stSoundMngr.stopSound("fx", "HOFKO_SpecialWin");

        this._hideComplete();
      }
      break;
    }
  }

  /**
   * Reset symbol smash look 
   */
  _updateToOpenChest()
  {
    // Take the slot machine to work on
    let slotMachine = window.stUIMngr.getUIObj("slotMachine");
    for(let i = 0; i < slotMachine.m_ReelContainer.length; ++i)
    {
      if(slotMachine.m_WinLine.m_Symbol.getAt(i).getTypeID() == 
         getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType && 
         this.m_BonusGameWinResult._winLine[i]._visible)
      {
        let symbol = slotMachine._getReel(i).m_WinSymbol;
        symbol.setTypeID(getGameConfigParam("smSpecialSymbolConfig")[0]._openSymbolType);
        symbol.playStateAnim("openIdle");
      }
      slotMachine.m_WinLine.play(i, "openIdle");
    }
  }

  /**
   * Reset symbols to last spin
   */
  _updateReels()
  {
    // Take the slot machine to work on
    let slotMachine = window.stUIMngr.getUIObj("slotMachine");
    let newID = getGameConfigParam("smSpecialSymbolConfig")[0]._openSymbolType;

    // Reset reels
    for(let i = 0; i < slotMachine.m_ReelContainer.length; ++i)
    {
      let reel = slotMachine._getReel(i);
      reel.initSymbolTypes();

      if(this.m_FreeSpinFlag)
      {
        for(let j = 0; j < reel.m_SymbolContainer.length; j++)
        {
          let symbol = reel.m_SymbolContainer.getAt(j);
          symbol._smash = (this.m_SmashState.length > 0 ? this.m_SmashState[i][j] : false);
  
          if(symbol._smash)
          {
            symbol.playStateAnim("disable");
          }
          else
          {
            symbol.playStateAnim("idle");
          }
        }
      }
            
      if(!this.m_ResumeFlag && this.m_BonusGameWinResult._winLine.length > 0)
      {
        let visible = this.m_BonusGameWinResult._winLine[i]._visible;
        let index = this.m_BonusGameWinResult._winLine[i]._index;

        if(visible && reel.m_SymbolContainer.getAt(index).getTypeID() == newID)
        {
          reel.m_SymbolContainer.getAt(index).playStateAnim("win");
        }
      }
    }
  }

  /**
   * Reset all the animation controllers and hide texts
   */
  _resetAnimCtrl()
  {
    // erase old anim controller
    for(let i = 0; i < this.m_AnimCtrl.length; i++)
    {
      if(this.m_AnimCtrl[i])
      {
        this.m_AnimCtrl[i].stop();
        this.m_AnimCtrl[i] = null;
      }
    }
    this.m_AnimCtrl = [];

    // Reset win text
    this._lootWinMessage.visible = false;
    this._lootWinMessage.getAt(0).getAt(0).stop();

    this._freeIntroMessage.visible = false;
    this._freeIntroMessage.getAt(0).getAt(0).stop();

    this._freeCompleteWinMessage.visible = false;
    this._freeCompleteWinMessage.getAt(0).getAt(0).stop();

    this._freeCompleteNoWinMessage.visible = false;
    this._freeCompleteNoWinMessage.getAt(0).getAt(0).stop();
  }

  /**
   * update counter text
   */
  _updateCounterTxt()
  {
    if(this.m_BonusGame._freeSpin)
    {
      this.getTextObj("freeSpinsCounter1").setString(this.m_BonusGame._freeSpin._gamesRemaining.toString());
      this.getTextObj("freeSpinsCounter2").setString("/ " + this.m_BonusGame._freeSpin._gamesAwarded);
    }
  }

  /**
   * Prepare the big win message start
   */
  _onStartWin()
  {
    let hud = window.stUIMngr.getUIObj("hud");
    hud.updateWinBox(false, 0);
  }
}
