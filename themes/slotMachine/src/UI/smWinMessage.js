
import Phaser from "phaser";
import smUI from "../system/smUI";
import { getGameConfigParam, showStandardAnim, showNumGrowAnim } from "../../../../src/utilities/stUtilities";
import { eSOUND_PRIORITY } from "../../../../src/managers/stSoundManager";
import { eSLOT_MACHINE_STATE, eGAME_STATE } from '../controllers/smGameController';
import stText from "../../../../src/core/stText";
import { koWinMsg2} from '../../../../src/utilities/stMixAnims';
import stSpine from "../../../../src/core/stSpine";

/**
 * @classdesc
 * This represent the win message feedback system. This allow to show the 
 * different winning type messages like big win, super win or mega win and the 
 * win line amounts
 *  
 * @class stWinMessage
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
     * Current total win showed in HUD panel
     *
     * @name m_Win
     * @type {Object}
     */
    this.m_Win = 0;

    /**
     * Current balance showed in HUD panel
     *
     * @name m_Balance
     * @type {Object}
     */
    this.m_Balance = 0;

    /**
     * Current bet showed in HUD panel
     *
     * @name m_Bet
     * @type {Object}
     */
    this.m_Bet = 0;

    /**
     * Current mute status for music
     *
     * @name m_MusicMuteFlag
     * @type {boolean}
     */
    this.m_MusicMuteFlag = false;

    /**
     * Current game state.
     *
     * @name m_GameState
     * @type {eGAME_STATE}
     */
    this.m_GameState = null;

    // ---------------------------------Others----------------------------------

    /**
     * Anim controller
     *
     * @name m_AnimCtrl
     * @type {Array}
     */
    this.m_AnimCtrl = [];

    /**
     * Win type id to show in countup
     *
     * @name m_WinType
     * @type {Number}
     */
    this.m_WinType = 0;

    /**
     * Win Msg index
     *
     * @name m_WinMsgIndex
     * @type {Number}
     */
    this.m_WinMsgIndex = 0;
  }

  /************************************************************************/
	/* Public class fn                                                      */
	/************************************************************************/
  /**
   * Win message init
   * 
   * @param {string} _SceneKey
   */
  init(_SceneKey)
  {
    /**
     * Default class init
     */
    super.init(_SceneKey);

    // Create extra objects
    this._createExtraObjs();

    // Bind the buttons with their respective function
    this._bindFunctions();

    // turn on bg event handler
    this.setBgEnable(true);

    // set active
    this._setActiveFlag();
  }

  resize()
  {
    super.resize();

    // Take the slot machine to work on
    let slotMachine = window.stUIMngr.getUIObj("slotMachine");

    // avoid errors
    if(!slotMachine)
    {
      return;
    }

    // Set message settings
    this._AllMessages.setPosition(slotMachine.m_ReelArea.x, slotMachine.m_ReelArea.y);
    this._AllMessages.setScale(slotMachine.m_ReelArea.scaleX, slotMachine.m_ReelArea.scaleY);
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
  }

  /**
   * Hide wining objects
   */
  hideWinObj()
  {
    this._finishWinAnim();
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Create extra objects the interface needs
   */
  _createExtraObjs()
  {
    // all handler container
    this._AllMessages = this.m_Scene.make.container();
    this.add(this._AllMessages);

    let textConfig = this.getParam("winMsgSetting");

    // ----------------------------------Nice-----------------------------------

    // Add a screen center relative container
    this._NiceMessage = this.m_Scene.make.container();
    this._AllMessages.add(this._NiceMessage);
    this._NiceMessage.visible = false;

    // Add the glow spine anim
    let glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    glowAnim.setScale(this.getParam("msgGlowScale"));
    glowAnim.setAlpha(this.getParam("msgGlowAlpha"));
    glowAnim.setPosition(0, textConfig.y + (textConfig.height * 0.5));
    this._NiceMessage.add(glowAnim);
    this.addToDynamicArray(glowAnim);
    
    // Add dynamic text 
    let msg = new stText(this.m_Scene);
    msg.init("WM_Nice");
    msg.setSettings(textConfig);
    this._NiceMessage.add(msg);
    this.addToDynamicArray(msg);
    
    // ----------------------------------Big------------------------------------

    // Add a screen center relative container
    this._BigMessage = this.m_Scene.make.container();
    this._AllMessages.add(this._BigMessage);
    this._BigMessage.visible = false;
    
    // Add the glow spine anim
    glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    glowAnim.setScale(this.getParam("msgGlowScale"));
    glowAnim.setAlpha(this.getParam("msgGlowAlpha"));
    glowAnim.setPosition(0, textConfig.y + (textConfig.height * 0.5));
    this._BigMessage.add(glowAnim);
    this.addToDynamicArray(glowAnim);

    // Add dynamic text 
    msg = new stText(this.m_Scene);
    msg.init("WM_Big");
    msg.setSettings(textConfig);
    this._BigMessage.add(msg);
    this.addToDynamicArray(msg);
    
    // ----------------------------------Huge-----------------------------------

    // Add a screen center relative container
    this._HugeMessage = this.m_Scene.make.container();
    this._AllMessages.add(this._HugeMessage);
    this._HugeMessage.visible = false;
    
    // Add the glow spine anim
    glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    glowAnim.setScale(this.getParam("msgGlowScale"));
    glowAnim.setAlpha(this.getParam("msgGlowAlpha"));
    glowAnim.setPosition(0, textConfig.y + (textConfig.height * 0.5));
    this._HugeMessage.add(glowAnim);
    this.addToDynamicArray(glowAnim);

    // Add dynamic text 
    msg = new stText(this.m_Scene);
    msg.init("WM_Huge");
    msg.setSettings(textConfig);
    this._HugeMessage.add(msg);
    this.addToDynamicArray(msg);

    // ---------------------------------Monster---------------------------------

    // Add a screen center relative container
    this._MonsterMessage = this.m_Scene.make.container();
    this._AllMessages.add(this._MonsterMessage);
    this._MonsterMessage.visible = false;
    
    // Add the glow spine anim
    glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    glowAnim.setScale(this.getParam("msgGlowScale"));
    glowAnim.setAlpha(this.getParam("msgGlowAlpha"));
    glowAnim.setPosition(0, textConfig.y + (textConfig.height * 0.5));
    this._MonsterMessage.add(glowAnim);
    this.addToDynamicArray(glowAnim);
    
    // Add dynamic text 
    msg = new stText(this.m_Scene);
    msg.init("WM_Monster");
    msg.setSettings(textConfig);
    this._MonsterMessage.add(msg);
    this.addToDynamicArray(msg);
    
    // ----------------------------------Mega-----------------------------------

    // Add a screen center relative container
    this._MegaMessage = this.m_Scene.make.container();
    this._AllMessages.add(this._MegaMessage);
    this._MegaMessage.visible = false;
    
    // Add the glow spine anim
    glowAnim = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    glowAnim.setScale(this.getParam("msgGlowScale"));
    glowAnim.setAlpha(this.getParam("msgGlowAlpha"));
    glowAnim.setPosition(0, textConfig.y + (textConfig.height * 0.5));
    this._MegaMessage.add(glowAnim);
    this.addToDynamicArray(glowAnim);
    
    // Add dynamic text 
    msg = new stText(this.m_Scene);
    msg.init("WM_Mega");
    msg.setSettings(textConfig);
    this._MegaMessage.add(msg);
    this.addToDynamicArray(msg);

    // ---------------------------------Amount----------------------------------

    // Add a screen center relative container
    this._Amount = this.m_Scene.make.container();
    this._AllMessages.add(this._Amount);
    this._Amount.visible = false;
    
    // Add dynamic text 
    msg = new stText(this.m_Scene);
    msg.init("WM_Amount");
    msg.setSettings(this.getParam("amountWinSetting"));
    this._Amount.add(msg);
    this.addToDynamicArray(msg);

    // ---------------------------------Normal----------------------------------

    // Normal amount container
    this._NormalMessage = this.m_Scene.make.container();
    this._AllMessages.add(this._NormalMessage);
    this._NormalMessage.visible = false;

    // Add a container for the objects
    let textContainer = this.m_Scene.make.container();
    this._NormalMessage.add(textContainer);

    let amount = new stText(this.m_Scene);
    amount.init("WM_Normal");
    amount.setSettings(this.getParam("amountWinSetting"));
    textContainer.add(amount);
    this.addToDynamicArray(amount);

    let amountMask = new stText(this.m_Scene);
    amountMask.init("WM_NormalMask");
    amountMask.setSettings(this.getParam("amountWinSetting"));
    textContainer.add(amountMask);
    this.addToDynamicArray(amountMask);
  }

  /**
   * Play the animation to show the total win feedback
   */
  _playWinAnim()
  { 
    // obtain the trigger amounts
    this.m_WinMsgIndex = 0;
    this.m_WinType = 0;
    this.m_WinType += (this.m_Win >= (getGameConfigParam("trgNice") * this.m_Bet));
    this.m_WinType += (this.m_Win >= (getGameConfigParam("trgBig") * this.m_Bet));
    this.m_WinType += (this.m_Win >= (getGameConfigParam("trgHuge") * this.m_Bet));
    this.m_WinType += (this.m_Win >= (getGameConfigParam("trgMonster") * this.m_Bet));
    this.m_WinType += (this.m_Win >= (getGameConfigParam("trgMega") * this.m_Bet));

    if(this.m_WinType > 0)
    {
      this._playMessageAnim();
    }
    else if(this.m_Win > 0)
    {
      this._showAmount();
    }
    else
    {
      this._finishWinAnim();
    }
  }

  /**
   * Prepares win sequence
   */
  _playMessageAnim()
  {
    // Show message anim
    this._showWinMgs();
    this._showAmountMgs();
  }

  /**
   * prepare big win sequence
   */
  _showWinMgs()
  {
    let msg = this._AllMessages.getAt(this.m_WinMsgIndex++);
    msg.getAt(0).stop();

    // Show standard animation
    let animCfg = { 
      _ShowScale : this.getParam("msgShowScale"), 
      _ShowEase : this.getParam("msgShowEase"),
      _ShowTime : this.getParam("msgShowTime"),
      _GrowScale : this.getParam("msgGrowScale"),
      _GrowEase : this.getParam("msgGrowEase"),
      _GrowTime : this.getParam("msgGrowTime"),
      _HideDelayTime : this.getParam("msgHideDelayTime"),
      _HideScale : this.getParam("msgHideScale"), 
      _HideEase : this.getParam("msgHideEase"), 
      _HideTime : this.m_WinType > this.m_WinMsgIndex ? this.getParam("msgHideTime") : -1,
      _OnComplete : this.m_WinType > this.m_WinMsgIndex ? 
                    this._showWinMgs.bind(this) : this._hideAll.bind(this, msg),
      _OnStart: function()
      { 
        // Change the sound fx
        if(this.m_WinMsgIndex == 1)
        {
          window.stSoundMngr.playSound("fx", "HOFKO_NormalWin");
        }
        else
        {
          window.stSoundMngr.playSound("fx", "HOFKO_BigWinThreshold");
        }

        msg.getAt(0).play(this.getParam("msgGlowAnimKey"), true, true); 
      }.bind(this),
    };
    this.m_AnimCtrl.push(showStandardAnim(msg, animCfg));
  }

  /**
   * Prepare win amount animation sequence
   */
  _showAmountMgs()
  {
    // Obtain the total win animation time
    let amountTime = this.getParam("msgShowTime");
    amountTime += this.getParam("msgGrowTime");
    amountTime += this.getParam("msgHideTime");
    amountTime *= this.m_WinType;

    // Show standard grow amount anim
    let animCfg = { 
      _InitAmount : 0,
      _EndAmount : this.m_Win, 
      _Time : amountTime - this.getParam("msgHideTime"),
      _OnStart : function()
      {
        window.stSoundMngr.playSound("fx", "HOFKO_CountUp", eSOUND_PRIORITY.kLOW, {loop: true})
      }.bind(this),
      _OnComplete : null 
    };
    this.m_AnimCtrl.push(showNumGrowAnim(this._Amount.getAt(0), animCfg));

    // Show standard animation
    animCfg = { 
      _ShowScale: this.getParam("amountMsgShowScale"), 
      _ShowEase: this.getParam("amountMsgShowEase"),
      _ShowTime: this.getParam("amountMsgShowTime"),
      _GrowScale: this.getParam("amountMsgGrowScale"),
      _GrowEase: this.getParam("amountMsgGrowEase"),
      _GrowTime: amountTime - (this.getParam("amountMsgShowTime") + this.getParam("msgHideTime")),
      _HideTime: -1 
    };
    this.m_AnimCtrl.push(showStandardAnim(this._Amount, animCfg));
  }

  /**
   * Play normal win amount animation
   */
  _showAmount()
  {
    // Show interface
    let hud = window.stUIMngr.getUIObj("hud");

    // Set new amount value
    this._NormalMessage.getAt(0).getAt(0).setString(window.stGameCtr.formatToCurrency(this.m_Win));
    this._NormalMessage.getAt(0).getAt(1).setString(window.stGameCtr.formatToCurrency(this.m_Win));

    // Show amoun anim
    let animCfg = {
      _glowInDelay: this.getParam("amountGlowInDelay"),
      _glowInEase: this.getParam("amountGlowInEase"),
      _glowInTime: this.getParam("amountGlowInTime"),
      _glowInScale: this.getParam("amountGlowInScale"),
      _glowInAlpha: this.getParam("amountGlowInAlpha"),
      _glowAnimKey: this.getParam("amountGlowAnimKey"),

      _allInDelay: this.getParam("amountAllInDelay"),
      _allInEase: this.getParam("amountAllInEase"),
      _allInScale: this.getParam("amountAllInScale"),
      _allInTime: this.getParam("amountAllInTime"),

      _showGlow : false,

      _showAmount: false,

      _msgPosY: this.getParam("amountMsgPosY"),
      _amountPosY: this.getParam("amountAmountPosY"),

      _allFitDelay: this.getParam("amountAllFitDelay"),
      _allFitEase: this.getParam("amountAllFitEase"),
      _allFitScale: this.getParam("amountAllFitScale"),
      _allFitTime: this.getParam("amountAllFitTime"), 

      _allOutDelay: this.getParam("amountAllOutDelay"),
      _allOutEase: this.getParam("amountAllOutEase"),
      _allOutAlpha: this.getParam("amountAllOutAlpha"),
      _allOutScale: this.getParam("amountAllOutScale"),
      _allOutTime: this.getParam("amountAllOutTime"),

      _onInStart: function()
      {
        window.stSoundMngr.playSound("fx", "HOFKO_NormalWin");
      }.bind(this),
      _onInComplete: function()
      {
        hud.updateWinBox(true, this.m_Win);
      }.bind(this),
      _onOutFitStart: null, 
      _onOutFitComplete: null, 
      _onOutStart: null, 
      _onOutComplete: this._finishWinAnim.bind(this)
    };
    this.m_AnimCtrl = this.m_AnimCtrl.concat(koWinMsg2(this._NormalMessage, animCfg));
  }

  /**
   * Hide win message anim
   * 
   * @param {Object} _WinMsg
   */
  _hideAll(_WinMsg)
  {
    // Update win box
    window.stUIMngr.getUIObj("hud").updateWinBox(true, this.m_Win);

    // stop sound
    window.stSoundMngr.stopSound("fx", "HOFKO_CountUp");

    // Config hide anim
    let anim = this.m_Scene.tweens.createTimeline();
    anim.add(
    {
      targets : [_WinMsg, this._Amount],
      scaleX : 0,
      scaleY : 0,
      ease : this.getParam("hideAllEase"),
      duration : Math.max(this.getParam("hideAllTime"), 1),
      delay : this.getParam("hideAllDelay"),
      onComplete: this._finishWinAnim.bind(this)
    });
    anim.play();
    this.m_AnimCtrl.push(anim);
  }

  /**
   * Update total win text 
   */
  _finishWinAnim()
  {
    if(this.visible)
    {
      // Erase old controller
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
      this._NormalMessage.visible = false;

      this._NiceMessage.visible = false;
      this._NiceMessage.getAt(0).stop();

      this._BigMessage.visible = false;
      this._BigMessage.getAt(0).stop();

      this._HugeMessage.visible = false;
      this._HugeMessage.getAt(0).stop();

      this._MonsterMessage.visible = false;
      this._MonsterMessage.getAt(0).stop();

      this._MegaMessage.visible = false;
      this._MegaMessage.getAt(0).stop();

      this._Amount.visible = false;

      // Stop count up
      window.stSoundMngr.stopSound("fx", "HOFKO_NormalWin");
      window.stSoundMngr.stopSound("fx", "HOFKO_CountUp");

      // update if needed
      let hud = window.stUIMngr.getUIObj("hud");
      hud.updateWinBox(false, this.m_Win);

      if(this.m_GameState != eGAME_STATE.kBONUSGAME)
      {
        hud.updateHudBalance(this.m_Balance);
      }
    }
    
    // Finish total win messge feedback
    window.stGameCtr.winMessageComplete();
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update total win data                                  
    window.stGameCtr.__subDataUpdate("TotalWin", 
                                     this._setWin.bind(this));

    // Update balance data
    window.stGameCtr.__subDataUpdate("Balance", 
                                     this._setBalance.bind(this));

    // Update bet data                                 
    window.stGameCtr.__subDataUpdate("Bet", 
                                     this._setBet.bind(this));  

    // Update music mute data                                 
    window.stGameCtr.__subDataUpdate("MuteMusic", 
                                     this._setMusicMute.bind(this));  

    // Update game state data
    window.stGameCtr.__subDataUpdate("GameState", 
                                     this._setGameState.bind(this));

    // Mask click
    this.bindOnPressedDarkMask(this._onMaskClick.bind(this), false);

    // Bind hl state fn
    this.bindOnEnterStateFn(this._onWinEnter.bind(this), eSLOT_MACHINE_STATE.kWIN);
  }

  /**
   * set win  
   * 
   * @param {number} _NewTotalWin 
   */
  _setWin(_NewTotalWin)
  {
    this.m_Win = _NewTotalWin;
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
   * set bet  
   * 
   * @param {number} _NewBet
   */
  _setBet(_NewBet)
  {
    // Update config
    this.m_Bet = _NewBet;
  }

  /**
   * set music mute  
   * 
   * @param {boolean} _MuteFlag
   */
  _setMusicMute(_MuteFlag)
  {
    // Update config
    this.m_MusicMuteFlag = _MuteFlag;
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
   * click mask
   */
  _onMaskClick()
  {
    this._finishWinAnim();
  }

  /**
   * hl enter
   */
  _onWinEnter()
  {
    if(this.visible)
    {
      this._playWinAnim();
    }
  }
}
