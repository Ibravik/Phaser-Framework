
import Phaser from "phaser";
import smUI from "../system/smUI";
import { getText, showNumGrowAnim } from "../../../../src/utilities/stUtilities";
import { eSLOT_MACHINE_STATE, eGAME_STATE } from "../controllers/smGameController";
import stSpine from "../../../../src/core/stSpine";

/**
 * @classdesc
 * Game"s Head-up display.
 *  
 * @class stHUD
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
     * Current balance showed in HUD panel
     *
     * @name m_Balance
     * @type {Object}
     */
    this.m_Balance = 0;

    /**
     * Balance update captured
     * 
     * @name m_BalanceCaptured
     * @type {Object}
     */
    this.m_BalanceCaptured = true

    /**
     * Current total win showed in HUD panel
     *
     * @name m_Win
     * @type {Number}
     */
    this.m_Win = 0;

    /**
     * Current bet showed in HUD panel
     *
     * @name m_Bet
     * @type {Object}
     */
    this.m_Bet = { _NeedUpdate : false, _OldData : 0, _NewData : 0 };

    /**
     * Autoplay game data, games played and total games setted
     *
     * @name m_AutoplayGameData
     * @type {object}
     */
    this.m_AutoplayGameData = { _gamesAwarded : 0, _gamesPlayed : 0, _gamesRemaining : 0};

    /**
     * Know if the autoplay is enable in the server
     *
     * @name m_AutoplayEnableFlag
     * @type {boolean}
     */
    this.m_AutoplayEnableFlag = false;

    /**
     * Know if the autoplay is paused in the server
     *
     * @name m_AutoplayPauseFlag
     * @type {boolean}
     */
    this.m_AutoplayPauseFlag = false;

    /**
     * Current game state.
     *
     * @name m_GameState
     * @type {eGAME_STATE}
     */
    this.m_GameState = null;

    /**
     * Current available status for quick spin
     *
     * @name m_QuickSpinAvailableFlag
     * @type {boolean}
     */
    this.m_QuickSpinAvailableFlag = false;

    /**
     * Server KO collect opportunity available
     *
     * @name m_koCollectOpportunity
     * @type {Boolean}
     */
    this.m_koCollectOpportunity = false;

    /**
     * Know if the autoplay is available in server
     *
     * @name m_AvailableAutoplayFlag
     * @type {boolean}
     */
    this.m_AvailableAutoplayFlag = false;

    /**
     * Current available status for slam stop
     *
     * @name m_SlamStopAvailableFlag
     * @type {boolean}
     */
    this.m_SlamStopAvailableFlag = false;

    /**
     * 	The current language seted in the game
     *
     * @name m_Language
     * @type {String}
     */
    this.m_Language = "";

    /**
     * 	The brand used for things like displaying logos. If not passed defaults to 'gjg'
     *
     * @name m_Branding
     * @type {String}
     */
    this.m_Branding = "";

    /**
     * The flag that indicate the smash feature are active
     *
     * @name m_SmashRequestActive
     * @type {Boolean}
     */
    this.m_SmashRequestActive = false;
    
    /**
     * Flag to inform if the spin control is enable or not
     *
     * @name m_SpinAvailableFlag
     * @type {Boolean}
     */
    this.m_SpinAvailableFlag = false;
    
    // ---------------------------------Others----------------------------------

    /**
     * Balance amount anim controller
     *
     * @name m_BalanceAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_BalanceAnimCtrl = null;

    /**
     * Win amount anim controller
     *
     * @name m_WinAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_WinAnimCtrl = null;

    /**
     * Win amount anim controller
     *
     * @name m_WinBoxAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_WinBoxAnimCtrl = null;

    /**
     * bet amount anim controller
     *
     * @name m_BetAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_BetAnimCtrl = null;

    /**
     * if the signal to available bonus arrives before the last spin, don't change the 
     * info
     *
     * @name m_LCollectFlag
     * @type {boolean}
     */
    this.m_LCollectFlag = false;

    /**
     * spine with the collect anim info
     *
     * @name m_CollectAnim
     * @type {Phaser.GameObjects.Spine}
     */
    this.m_CollectAnim = null;

    /**
     * spine with the collect anim info
     *
     * @name m_CollectAnim
     * @type {Phaser.GameObjects.Spine}
     */
    this.m_WinBoxRay = null;

    /**
     * collect blue flash anim controller
     *
     * @name m_CollectFlash 
     * @type {Phaser.GameObjects.spine}
     */
    this.m_CollectFlash = null;

    /**
     * Win idle slot machine state flag
     *
     * @name m_WinIdleFlag 
     * @type {Boolean}
     */
    this.m_WinIdleFlag = false;
   
    /**
     * Flag to inform if a free spin is happening
     *
     * @name m_FreeSpinFlag
     * @type {Boolean}
     */
    this.m_FreeSpinFlag = false;
    
    /**
     * The free spin total win
     *
     * @name this.m_FreeSpinTotalWin
     * @type {Number}
     */
    this.m_FreeSpinTotalWin = 0;
  }

  /************************************************************************/
	/* Public class fn                                                      */
	/************************************************************************/
  /**
   * HUD init
   * 
   * @param {string} _SceneKey
   */
  init(_SceneKey)
  {
    /**
     * Default class init
     */
    super.init(_SceneKey);
    
    // Set the text for the free spins tally
    this._totalWin = this.getTextObj("totalWin");
    this._totalWinAmount = this.getTextObj("totalWinAmount");
    this._totalWin.setString(getText("FS_CompleteWinMsg").toUpperCase() + ":");
    this._totalWin.visible = false;
    this._totalWinAmount.visible = false;

    // Bind the buttons whit their respective function
    this._bindFunctions();

    // Create extra objects for this interface
    this._createExtraObjs();

    // enable return to lobby text btn :S
    this.getTextObj("close").setEnable(true);

    // local references to update objects
    this._settings = this.getButtonObj("settings");
    this._minus = this.getButtonObj("minus");
    this._plus = this.getButtonObj("plus");
    this._autoSpin = this.getButtonObj("autoSpin");
    this._spin = this.getButtonObj("spin");
    this._turboSpin = this.getCheckBoxObj("turboSpin");
    this._close = this.getTextObj("close");
    this._timeAmount = this.getTextObj("timeAmount")

    // set active
    this._setActiveFlag();

    // call the clock update
    setInterval(this._updateTime.bind(this), 1000);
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

    // only update if the menu is active
    if(this.visible)
    {
      // update slot machine state flag
      this.m_WinIdleFlag = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                                  eSLOT_MACHINE_STATE.kSTOP, 
                                                                  eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                                  eSLOT_MACHINE_STATE.kINIT]);

      // Update hud btn
      this._updateBtn(); 
    }
  }

  /**
   * UI resize
   */
  resize()
  {
    /**
     * Default class init
     */
    super.resize();

    let collectBtn = this.getButtonObj("collect");
    this.m_CollectAnim.setPosition(collectBtn.x, collectBtn.y);
    this.m_CollectFlash.setPosition(collectBtn.x, collectBtn.y);

    // update obj visibility
    if(window.stResMngr.m_Res == "1280x720")
    {
      this.get9SliceObj("winBarL").visible = true;
      this.get9SliceObj("winBarP").visible = false;

      this.m_CollectAnim.setScale(1.0);
      this.m_CollectFlash.setScale(1.0);

      let cfg = this.getTextObj("winBar").m_Settings;
      this.m_WinBoxRay.setPosition(cfg.x + (cfg.width * 0.5), cfg.y + (cfg.height * 0.5));  
    }
    else
    {
      this.get9SliceObj("winBarL").visible = false;
      this.get9SliceObj("winBarP").visible = true;
      
      this.m_CollectAnim.setScale(1.5);
      this.m_CollectFlash.setScale(1.5);

      let cfg = this.getTextObj("winBar").m_Settings;
      this.m_WinBoxRay.setPosition(cfg.x + (cfg.width * 0.5), cfg.y + (cfg.height * 0.5));
    }

    // update game logo lang
    this._updateGameLogo();
  }

  /**
   * Play grow win anim
   * 
   * @param {Boolean} _ShowLineAnim
   * @param {Number} _Amount
   * 
   */
  updateWinBox(_ShowLineAnim, _Amount)
  {
    // erase old controller
    if(this.m_WinBoxAnimCtrl)
    {
      this.m_WinBoxAnimCtrl.stop();
      this.m_WinBoxAnimCtrl = null;
    }
    
    // show ray anim in win box
    if(_ShowLineAnim)
    {
      this.m_WinBoxAnimCtrl = this.m_Scene.tweens.createTimeline();
      let _Target = this.getTextObj("winBar");

      this.m_WinBoxAnimCtrl.add({
        targets: _Target,
        scaleX: this.getParam("wbBounceInScale"),
        scaleY: this.getParam("wbBounceInScale"),
        ease: this.getParam("wbBounceInEase"),
        duration: Math.max(this.getParam("wbBounceInTime"), 1),
      });
      this.m_WinBoxAnimCtrl.add({
        targets: _Target,
        scaleX: this.getParam("wbBounceFitScale"),
        scaleY: this.getParam("wbBounceFitScale"),
        ease: this.getParam("wbBounceFitEase"),
        duration: Math.max(this.getParam("wbBounceFitTime"), 1),
      });
      this.m_WinBoxAnimCtrl.play();

      this.m_WinBoxRay.play("WinBox", false, false);
    }
    else
    {
      this.m_WinBoxRay.stop();
    }

    // Show amount or text in win box
    if(_Amount > 0)
    {
      this.getTextObj("winBar").setString(window.stGameCtr.formatToCurrency(_Amount)); 
    }
    else
    {
      this.getTextObj("winBar").setString(getText("winBar"));
    }
  }
  
  /**
   * Play grow win anim
   * 
   * @param {Number} _Amount
   */
  updateHudBalance(_Amount)
  {
    // obj to work on
    let txtBalance = this.getTextObj("balanceAmount");

    // erase old controller
    if(this.m_BalanceAnimCtrl)
    {
      this.m_BalanceAnimCtrl.stop();
      this.m_BalanceAnimCtrl = null;

      txtBalance.setString(window.stGameCtr.formatToCurrency(txtBalance._currentAmount)); 
    }

    // update the current amount to the new one
    let animConfig = { 
      _InitAmount: txtBalance._currentAmount,
      _EndAmount: _Amount, 
      _Time: this.getParam("balanceAmountTime"),
      _OnStart: null,
      _OnComplete: function()
        {
          txtBalance._currentAmount = _Amount;
        }.bind(this), 
      _OnUpdate: null
    };
    this.m_BalanceAnimCtrl = showNumGrowAnim(txtBalance, animConfig);
  }
  
  /**
   * Show or hide the free spins win text
   * 
   * @param {Boolean} _FreeSpin
   */
  showFreeSpinsWinAmount(_FreeSpin)
  {
    this.m_FreeSpinFlag = _FreeSpin;
    this._totalWin.visible = this.m_FreeSpinFlag;
    this._totalWinAmount.visible = this.m_FreeSpinFlag;
    this.m_FreeSpinTotalWin = 0;
    this._totalWinAmount.setString("\n");
  }

  /**
   * Plays collect flash anim
   */
  playCollectFlash()
  {
    // play the anim
    this.m_CollectFlash.play("BlueFlash", false, false); 
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Play update bet amount animation in HUD panel
   */
  _playBetAmountAnim()
  {
    // Play anim only if the amount is different
    if(!this.m_Bet._NeedUpdate || !this.m_WinIdleFlag)
    {
      return;
    }
    this.m_Bet._NeedUpdate = false;

    // erase old controller
    if(this.m_BetAnimCtrl)
    {
      this.m_BetAnimCtrl.stop();
      this.m_BetAnimCtrl = null;
    }

    // Update bet amount
    let target = this.getTextObj("amountBet");
    target.setString(window.stGameCtr.formatToCurrency(this.m_Bet._OldData));

    // Show standard grow amount anim
    if(this.m_Bet._OldData != this.m_Bet._NewData)
    {
      let animConfig = { _InitAmount : this.m_Bet._OldData, 
                          _EndAmount : this.m_Bet._NewData, 
                          _Time : this.getParam("betAmountTime"),
                          _OnStart : null,
                          _OnComplete : null };
      this.m_BetAnimCtrl = showNumGrowAnim(target, animConfig);
    }
  }

  /**
   * Update HUD buttons
   */
  _updateBtn()
  {
    // Bet buttons
    let bet = this.m_WinIdleFlag && 
              this.m_GameState == eGAME_STATE.kBASEGAME && 
              !this.m_koCollectOpportunity &&
              (!this.m_AutoplayEnableFlag || this.m_AutoplayPauseFlag);
    this._minus.setEnable(bet && window.stGameCtr.__lowBetAvailable());
    this._plus.setEnable(bet && window.stGameCtr.__highBetAvailable());

    // autoplay btn
    let autoSpin = this.m_WinIdleFlag && 
                   this.m_GameState == eGAME_STATE.kBASEGAME &&
                   !this.m_koCollectOpportunity;       
    this._autoSpin.setEnable(autoSpin);

    // update spin btn
    let spin = this.m_GameState == eGAME_STATE.kBASEGAME;
    if(!this.m_QuickSpinAvailableFlag)
    {
      spin = spin && this.m_WinIdleFlag;
    }   
    this._spin.setEnable(spin);

    // update turbo cb
    let turbo = this.m_WinIdleFlag &&
                !this.m_koCollectOpportunity;    
    this._turboSpin.setEnable(turbo);

    // update X buttext(lol, invented that word :D)
    this._close.setEnable(this.m_WinIdleFlag);
  }

  /**
   * Update local time
   */
  _updateTime()
  {
    let date = new Date();
    let h = date.getHours();
    h = (h < 10 ? "0" + h : h);
    let m = date.getMinutes();
    m = (m < 10 ? "0" + m : m);
    this._timeAmount.setString(h + ":" + m);
  }

  /**
   * Bind the functionality with the respective button and subscriptions
   */
  _bindFunctions()
  {
    // Update game state data
    window.stGameCtr.__subDataUpdate("GameState", 
                                     this._setGameState.bind(this));

    // Update balance data
    window.stGameCtr.__subDataUpdate("Balance", 
                                     this._setBalance.bind(this));
    
    // Update bet data                                 
    window.stGameCtr.__subDataUpdate("Bet", 
                                     this._setBet.bind(this));   

    // Update autoplay game data                            
    window.stGameCtr.__subDataUpdate("AutoplayData", 
                                     this._setAutoSpinGameData.bind(this));

    // Update autoplay enable data                        
    window.stGameCtr.__subDataUpdate("EnableAutoplay", 
                                     this._setAutoplayEnableFlag.bind(this));

    // Update autoplay enable data                        
    window.stGameCtr.__subDataUpdate("PauseAutoplay", 
                                     this._setAutoplayPauseFlag.bind(this));

    // Update balance captured data                        
    window.stGameCtr.__subDataUpdate("EnableBalanceCapture", 
                                     this._setBalanceCapturedFlag.bind(this));               
                         
    // Update quick spn available flag                                 
    window.stGameCtr.__subDataUpdate("AvailableQuickSpin",
                                     this._setQuickSpin.bind(this));

    // Update slam stop available flag                                 
    window.stGameCtr.__subDataUpdate("AvailableSlamStop",
                                     this._setSlamStopAvailableFlag.bind(this));

    // Update quick spn enable flag                                 
    window.stGameCtr.__subDataUpdate("EnableQuickSpin", 
                                     this._setQuickSpinFlag.bind(this));
                      
    // Update bonus line data
    window.stGameCtr.__subDataUpdate("BonusGame", 
                                    this._setBonusWinResult.bind(this));

    // Update bonus game data
    window.stGameCtr.__subDataUpdate("EnableKoCollect", 
                                     this._setkoCollectOpportunity.bind(this));

    // Update total win data                                  
    window.stGameCtr.__subDataUpdate("TotalWin", 
                                     this._setTotalWin.bind(this));

    // group ID                        
    window.stGameCtr.__subDataUpdate("GroupID", 
                                     this._setGroupID.bind(this));

    // autoplay available                  
    window.stGameCtr.__subDataUpdate("AvailableAutoplay", 
                                     this._setAvailableAutoplayFlag.bind(this));

    // Spin control available                  
    window.stGameCtr.__subDataUpdate("AvailableSpin", 
                                     this._setSpinAvailableFlag.bind(this));

    // Language settings                  
    window.stGameCtr.__subDataUpdate("Language", 
                                     this._setLanguage.bind(this));

    // Update sound FX mute flag data
    window.stGameCtr.__subDataUpdate("Branding",
                                     this._setBranding.bind(this));

    // Update Smash request flag
    window.stGameCtr.__subDataUpdate("SmashRequestActive",
                                     this._setSmashRequestActive.bind(this));
               
    // main menu btn
    this.getButtonObj("settings").bindOnPressed(this._onSettingsBtnClick.bind(this));

    // Bet plus btn
    this.getButtonObj("plus").bindOnPressed(this._onPlusBtnClick.bind(this));

    // Bet minus btn
    this.getButtonObj("minus").bindOnPressed(this._onMinusBtnClick.bind(this));

    // autoplay btn
    this.getButtonObj("autoSpin").bindOnPressed(this._onAutoplayBtnClick.bind(this));

    // autoplay btn
    this.getButtonObj("stop").bindOnPressed(this._onStopAutoplayBtnClick.bind(this));

    // Spin btn
    this.getButtonObj("spin").bindOnPressed(this._onSpinClick.bind(this));

    // continue btn
    this.getButtonObj("continue").bindOnPressed(this._onContinueClick.bind(this));

    // Quick spin btn
    this.getCheckBoxObj("turboSpin").bindOnPressed(this._onQuickSpinClick.bind(this));

    // Bind idle state fn
    this.bindOnEnterStateFn(this._onIdleEnter.bind(this), eSLOT_MACHINE_STATE.kIDLE);
    this.bindOnUpdateStateFn(this._onIdleUpdate.bind(this), eSLOT_MACHINE_STATE.kIDLE);

    // Bind spin state fn
    this.bindOnEnterStateFn(this._onSpinEnter.bind(this), eSLOT_MACHINE_STATE.kSPIN);

    // Bind win state fn
    this.bindOnEnterStateFn(this._onWinEnter.bind(this), eSLOT_MACHINE_STATE.kWIN);

    // Bind dummy state fn
    this.bindOnEnterStateFn(this._onInitEnter.bind(this), eSLOT_MACHINE_STATE.kINIT);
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
   * Set balance  
   * 
   * @param {number} _NewBalance 
   */
  _setBalance(_NewBalance)
  {
    if(this.m_BalanceCaptured)
    {
      this.updateHudBalance(_NewBalance);
    }
  }

  /**
   * set bet  
   * 
   * @param {number} _NewBet
   */
  _setBet(_NewBet)
  {
    // Update config
    this.m_Bet._OldData = this.m_Bet._NewData;
    this.m_Bet._NewData = _NewBet;
    this.m_Bet._NeedUpdate = true;

    // Update bet text
    this._playBetAmountAnim();
  }

  /**
   * set autoplay game data
   * 
   * @param {object} _Data 
   */
  _setAutoSpinGameData(_Data)
  {
    this.m_AutoplayGameData = _Data;

    if(this.m_AutoplayEnableFlag)
    {
      this.getTextObj("counter1").setString(this.m_AutoplayGameData._gamesRemaining.toString());
      this.getTextObj("counter2").setString( "/ " + this.m_AutoplayGameData._gamesAwarded);
    }
  }

  /**
   * set autoplay enable data
   * 
   * @param {boolean} _EnableFlag 
   */
  _setAutoplayEnableFlag(_EnableFlag)
  {
    this.m_AutoplayEnableFlag = _EnableFlag;
    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    if(proceed && window.stGameCtr.getAlreadyStopFlag())
    {
      this._updateMainSpin();
      this._updateAutoSpinGroup();
    }
  }

  /**
   * set balance captured data
   * 
   * @param {*} _capturedFlag 
   */
  _setBalanceCapturedFlag(_capturedFlag)
  {
    this.m_BalanceCaptured = _capturedFlag;
  }

  /**
   * set autoplay pause data
   * 
   * @param {boolean} _PauseFlag 
   */
  _setAutoplayPauseFlag(_PauseFlag)
  {
    this.m_AutoplayPauseFlag = _PauseFlag;
    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    if(proceed && window.stGameCtr.getAlreadyStopFlag())
    {
      this._updateMainSpin();
      this._updateAutoSpinGroup();
    }
  }

  /**
   * set slamStop available flag  
   * 
   * @param {boolean} _slamStopAvailableFlag 
   */
  _setSlamStopAvailableFlag(_slamStopAvailableFlag)
  {
    this.m_SlamStopAvailableFlag = _slamStopAvailableFlag;
  }

  /**
   * set quickspin available flag  
   * 
   * @param {boolean} _QuickSpin 
   */
  _setQuickSpin(_QuickSpin)
  {
    this.m_QuickSpinAvailableFlag = _QuickSpin;
    this.getCheckBoxObj("turboSpin").visible = _QuickSpin;
  }

  /**
   * set quickspin enable flag  
   * 
   * @param {boolean} _QuickSpinFlag 
   */
  _setQuickSpinFlag(_QuickSpinFlag)
  {
    this.getCheckBoxObj("turboSpin").setSwitchFlag(_QuickSpinFlag);
  }

  /**
   * Update the current total win during free spins
   * 
   * @param {Number} _bonusWinResult
   */
  _setBonusWinResult(_bonusWinResult)
  {
    if(this.m_FreeSpinFlag && _bonusWinResult && _bonusWinResult._freeSpin)
    {
      this.m_FreeSpinTotalWin = _bonusWinResult._freeSpin._sumWinnings;
    }
    else
    {
      this.m_FreeSpinTotalWin = 0;
    }
  }
  
  /**
   * Update the free spins win text
   */
  _updateBonusWinResult()
  {
    if(this.m_FreeSpinFlag && this.m_FreeSpinTotalWin > 0)
    {
      this._totalWinAmount.visible = true;
      this._totalWinAmount.setString(window.stGameCtr.formatToCurrency(this.m_FreeSpinTotalWin));
    }
    else if(this._totalWinAmount.visible)
    {
      this._totalWinAmount.visible = false;
      this._totalWinAmount.setString("\n");
    }
    else
    {
      this._totalWinAmount.visible = false;
    }
  }

  /**
   * Set bonus game data
   * 
   * @param {Object} _koCollectOpportunity 
   */
  _setkoCollectOpportunity(_koCollectOpportunity)
  {
    this.m_koCollectOpportunity = _koCollectOpportunity;

    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    // update collect btn
    if((proceed && window.stGameCtr.getAlreadyStopFlag()) || 
       !this.m_koCollectOpportunity)
    {
      this._updateMainSpin();
      this._updateAutoSpinGroup();
      this._playCollectionAnim();
      this.m_LCollectFlag = false;
    } 
    else
    {
      this.m_LCollectFlag = true;
    }
  }
  
  /**
   * set total win
   * 
   * @param {number} _NewTotalWin 
   */
  _setTotalWin(_NewTotalWin)
  {
    this.m_Win = _NewTotalWin;
  }

  /**
   * set current group ID
   * 
   * @param {String} _SessionID
   */
  _setGroupID(_SessionID)
  {
    this.getTextObj("roundId").setString(getText("HUD_WagerId") + _SessionID);
  }
  
  /**
   * set available flag for autoplay
   * 
   * @param {Boolean} _availableAutoplayFlag
   */
  _setAvailableAutoplayFlag(_availableAutoplayFlag)
  {
    this.m_AvailableAutoplayFlag = _availableAutoplayFlag;

    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    if(proceed && window.stGameCtr.getAlreadyStopFlag())
    {
      this._updateMainSpin();
      this._updateAutoSpinGroup();
    }
  }

  /**
   * set available flag for spin control
   * 
   * @param {Boolean} _spinAvailableFlag
   */
  _setSpinAvailableFlag(_spinAvailableFlag)
  {
    this.m_SpinAvailableFlag = _spinAvailableFlag;
    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    if(proceed && window.stGameCtr.getAlreadyStopFlag())
    {
      this._updateMainSpin();
    }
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
   * Set branding param
   * 
   * @param {String} _Branding
   */
  _setBranding(_Branding)
  {
    this.m_Branding = _Branding;
  }

  /**
   * Set smash request flag
   * 
   * @param {Boolean} _SmashRequestActive
   */
  _setSmashRequestActive(_SmashRequestActive)
  {
    this.m_SmashRequestActive = _SmashRequestActive;
  }

  /**
   * click menu main
   */
  _onSettingsBtnClick()
  {
    // command fn
    window.stGameCtr.__openSettingsUI();
  }

  /**
   * click plus
   */
  _onPlusBtnClick()
  {
    // command fn
    window.stGameCtr.__betUp();
    window.stGameCtr.__hideUI();
  }

  /**
   * click minus
   */
  _onMinusBtnClick()
  {
    // command fn
    window.stGameCtr.__betDown();
    window.stGameCtr.__hideUI();
  }

  /**
   * click Autoplay
   */
  _onAutoplayBtnClick()
  {
    // command fn
    window.stGameCtr.__openAutoplayUI();
  }

  /**
   * click stop Autoplay
   */
  _onStopAutoplayBtnClick()
  {
    // command fn
    window.stGameCtr.__stopAutoplay();
  }

  /**
   * send spin command to game controller
   */
  _onSpinClick()
  {
    // command fn
    window.stGameCtr.__hideUI(); 
    if(window.stGameCtr.getAlreadyStopFlag() && 
       this.m_BalanceCaptured &&
       !this.m_koCollectOpportunity && !this.m_SmashRequestActive)
    {
      window.stSoundMngr.playSound("fx", "HOFKO_Spin");
      window.stGameCtr.__startSpin();  
    }
    if(this.m_SlamStopAvailableFlag)
    {
      window.stGameCtr.__slamStopSpin();
    }
  }

  /**
   * send command continue to game controller
   */
  _onContinueClick()
  {
    // command fn
    window.stGameCtr.__hideUI(); 
    if(window.stGameCtr.getAlreadyStopFlag() &&
    !this.m_koCollectOpportunity && !this.m_SmashRequestActive)
    {
      window.stGameCtr.__continueAutoplay(); 
    }
  }

  /**
   * on quick spin btn click
   */
  _onQuickSpinClick()
  {
    window.stGameCtr.__hideUI();
    window.stGameCtr.__slamStopSpin(); 
    window.stGameCtr.__switchQuickSpin();
  }

  /**
   * on collect btn click
   */
  _onCollectBtnClick()
  {
    window.stGameCtr.__hideUI();
    window.stGameCtr.__startBonusGame(); 
  }

  /**
   * Idle enter
   */
  _onIdleEnter()
  {
    // Update spin text & auto spin text
    this._updateMainSpin();
    this._updateAutoSpinGroup();

    // Update collect btn
    this._playCollectionAnim();

    // Update bet text
    this._playBetAmountAnim();
    
    // Update the total win panel
    this._updateBonusWinResult();
  }

  /**
   * Idle update
   */
  _onIdleUpdate()
  {
    if(this.m_LCollectFlag && 
       window.stGameCtr.getAlreadyStopFlag() && 
       !window.stGameCtr.isPopUpActive())
    {
      this._updateMainSpin();
      this._updateAutoSpinGroup();
      this._playCollectionAnim();      
      this._autoCollect();
      this.m_LCollectFlag = false;
    }
  }
  
  /**
   * Spinning update
   */
  _onSpinEnter()
  {
    // Update bet text
    this._playBetAmountAnim();

    // update the win box text
    this.updateWinBox(true, 0);    
  }

  /**
   * Win enter
   */
  _onWinEnter()
  {
    // Update spin text & auto spin text
    this._updateMainSpin();
    this._updateAutoSpinGroup();

    // Update collect btn
    this._playCollectionAnim();
    
    // Update bet text
    this._playBetAmountAnim();
  }

  /**
   * set results for first time 
   */
  _onInitEnter()
  {
    this.getTextObj("balanceAmount")._currentAmount = 0;

    this.updateWinBox(false, this.m_Win);   
  }

  /**
   * Starts temps chest collection anim 
   */
  _playCollectionAnim()
  {
    if(!this.m_CollectAnim.isReady())
    {
      return;
    }

    if(this.m_koCollectOpportunity)
    {
      if(this.m_CollectAnim._loop)
      {
        return;
      }

      this.m_CollectAnim.play("Collect_Start", false, true);
      this.m_CollectAnim._loop = true;
      this.m_CollectAnim.m_SpineObj.once("complete", function()
      {
        if(this.m_CollectAnim._loop)
        {
          this.m_CollectAnim.play("Collect_Loop", true, true);
        }
      }.bind(this));
    }
    else
    {
      this.m_CollectAnim.stop();
      this.m_CollectAnim._loop = false;
    }
  }

  /**
   * update main (collect-spin-continue)btn visibility
   */
  _updateMainSpin()
  {
    // spin
    this.getButtonObj("spin").visible = !this.m_AutoplayEnableFlag && 
                                        !this.m_koCollectOpportunity && 
                                        this.m_SpinAvailableFlag;

    // collect
    this.getButtonObj("collect").visible = this.m_koCollectOpportunity;

    // continue
    this.getButtonObj("continue").visible = this.m_AutoplayEnableFlag && 
                                            this.m_AutoplayPauseFlag &&
                                            !this.m_koCollectOpportunity;

    // autospin btn
    this.getButtonObj("autoSpin").visible = !this.m_AutoplayEnableFlag && 
                                            this.m_AvailableAutoplayFlag;

    // autospin counter
    this.getGroup("autoSpinCounter").visible = this.m_AutoplayEnableFlag && 
                                               !this.m_AutoplayPauseFlag &&
                                               !this.m_koCollectOpportunity;
  }

  /**
   * update autospin group visivility
   */
  _updateAutoSpinGroup()
  {
    if(this.m_GameState == eGAME_STATE.kBASEGAME && this.m_BalanceCaptured)
    {
      // autospin UI
      this.getGroup("autoSpin").visible = this.m_AutoplayEnableFlag && 
                                          this.m_AvailableAutoplayFlag;
    }
  }

  /**
   * Creates extra objects the interface needs
   */
  _createExtraObjs()
  {
    // Create collection anim
    this.m_CollectAnim = new stSpine(this.m_Scene, "Collect", this.m_Key);
    this.add(this.m_CollectAnim);
    this.addToDynamicArray(this.m_CollectAnim);

    // Creates win box ray spine anim
    this.m_WinBoxRay = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    this.add(this.m_WinBoxRay);
    this.addToDynamicArray(this.m_WinBoxRay);
   
    // Creates win box ray spine anim
    this.m_CollectFlash = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    this.add(this.m_CollectFlash);
    if(this.m_CollectFlash.isReady())
    {
      this.m_CollectFlash.m_SpineObj.on("complete", function()
      {
        this.m_CollectFlash.stop();
      }.bind(this));
    }
    this.addToDynamicArray(this.m_CollectFlash);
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

  /**
   * Auto Collects the loot boxes won
   */
  _autoCollect()
  {
    // Note: This probably causes issues when there is lag involved, look for a better way
    setTimeout(function()
    {
      this._onCollectBtnClick();
    }.bind(this), Math.max(this.getParam("autocollectTimeout"), 1));
  }
}
