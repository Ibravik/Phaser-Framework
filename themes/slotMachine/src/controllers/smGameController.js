
import stGameController from "../../../../src/controllers/stGameController";
import { eSERVER_DATA } from "../../../../src/controllers/stServiceController";
import { getText, getGameConfigParam } from "../../../../src/utilities/stUtilities";

/**
 * Slot machine states
 */
export const eSLOT_MACHINE_STATE =
{
  kINIT : 1,
  kIDLE : 2,          
  kSPIN : 3,
  kSTOP : 4,
  kSLAMSTOP : 5,
  kWIN : 6,
}

/**
 * Game states
 */
export const eGAME_STATE =
{
  kBASEGAME : 1,
  kBONUSGAME : 2,
  kKOGAME : 3,
}

/**
 * Bonus game keys
 */
export const eBONUS_KEYS =
{
  kLOOT_BOX : "LootBox"     
}

/**
 * @classdesc
 * This is the controller where you can activate all the slot machine basic 
 * functionality like a normal spin, stop, etc. it feeds with the packages sent 
 * by server
 *  
 * @class stGameController
 */
export default class extends stGameController 
{
  /**
   * Constructor.
   */
  constructor() 
  {    
    /**
     * Default class constructor
     */
    super();

    /**
     * Current slot machine state. I save the state in the game controller to 
     * allow to check the buttons behaviors etc.
     *
     * @name m_SlotMachineState
     * @type {Object}
     */
    this.m_SlotMachineState = { _state : null, 
                                _onEnter : null, 
                                _onExit : null, 
                                _onUpdate : null };

    /**
     * State list to dispatch
     *
     * @name m_DispatchStateList
     * @type {Array}
     */
    this.m_DispatchStateList = [];
    
    /**
     * True if the WIN have to disappear in UI
     *
     * @name m_HideWinFlag
     * @type {boolean}
     */
    this.m_HideWinFlag = false;

    /**
     * True if the game already start
     *
     * @name m_GameStartFlag
     * @type {boolean}
     */
    this.m_GameStartFlag = false;

    // ---------------------------Load screen system----------------------------

    // -------------------------Game background system--------------------------

    // ---------------------------Slot machine system---------------------------

    /**
     * Slot machine is ready to stop
     *
     * @name m_ReadyToStopFlag
     * @type {boolean}
     */
    this.m_ReadyToStopFlag = false;

    /**
     * Are the slot machine already stop?
     *
     * @name m_AlreadyStopFlag
     * @type {boolean}
     */
    this.m_AlreadyStopFlag = true;

    /**
     * True if the win lines shows at least once 
     *
     * @name m_WinFeedBackCompleteFlag
     * @type {boolean}
     */
    this.m_WinFeedBackCompleteFlag = false;

    // --------------------------------HUD system-------------------------------

    // ------------------------------Main UI system-----------------------------

    // -------------------------------PopUp system------------------------------

    /**
     * Text and fn callback array to show pop up
     * 
     * @name m_MessageList
     * @type {Array}
     */
    this.m_MessageList = [];

    /**
     * Error Message list from server
     *
     * @name m_ErrorMessageList
     * @type {Array}
     */
    this.m_ErrorMessageList = [];

    // ---------------------------Auto play UI system---------------------------

    // ----------------------------Help pages system----------------------------

    // ----------------------------Cheats menu system----------------------------

    // ----------------------------Win message system---------------------------

    // ----------------------------Bonus Games System---------------------------

    /**
     * Become true if the spin cant start for an opened ui etc
     *
     * @name m_BonusGameSpinBlockFlag
     * @type {boolean}
     */
    this.m_BonusGameSpinBlockFlag = false;

    // --------------------------------KO System--------------------------------

    // ----------------------------Onboarding System----------------------------

    /**
     * Onboarding messages
     *
     * @name m_OnboardingMessages
     * @type {Array}
     */
    this.m_OnboardingMessages = [];

    /**
     * Flag to see if onboarding is needed
     *
     * @name m_NeedToShowOnboarding
     * @type {boolean}
     */
    this.m_NeedToShowOnboarding = true;

    // ------------------------------Game History-------------------------------
     
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * game controller update
   */
  update()
  {
    // try to dispatch state
    this._dispatchStateList();

    // Update current slot machine state
    if(this.m_SlotMachineState._onUpdate)
    {
      this.m_SlotMachineState._onUpdate();
    }

    // Update data and settings from free game/bonus game
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                  eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP,
                                  eSLOT_MACHINE_STATE.kINIT, 
                                  eSLOT_MACHINE_STATE.kWIN]) &&
       this.m_GameStartFlag)
    {
      this._setBonusGameData();
    }
  }
  
  /**
   * Show pop up message 
   * 
   * @param {string} _Text -Text to show in the pop up
   * @param {string} _btnText -Text to show in the pop up
   * @param {Function} _Callback -Text to show in the pop up
   * @param {Boolean} _showBtn -Text to show in the pop up
   */
  setPopUpToShow(_Text, _btnText, _Callback = null, _showBtn = true)
  {
    let data = { _text : _Text, _btn : _btnText, _callback : _Callback, _showBtn : _showBtn };

    this.m_MessageList.push(data);
  }

  /**
   * Show error pop up message 
   * 
   * @param {string} _Text -Text to show in the pop up
   * @param {string} _btnText -Text to show in the pop up
   * @param {Function} _Callback -Text to show in the pop up
   */
  setErrorPopUpToShow(_Text, _btnText, _Callback = null, _showBtn = true)
  {
    let data = { _text : _Text, _btn : _btnText, _callback : _Callback, _showBtn : _showBtn };

    this.m_ErrorMessageList.push(data);
  }

  /**
   * set Ready To Stop Flag
   * 
   * @param {boolean} _ReadyToStopFlag
   */
  setReadyToStopFlag(_ReadyToStopFlag)
  {
    this.m_ReadyToStopFlag = _ReadyToStopFlag;
  }

  /**
   * set Already Stop Flag
   * 
   * @param {boolean} _AlreadyStopFlag
   */
  setAlreadyStopFlag(_AlreadyStopFlag)
  {
    this.m_AlreadyStopFlag = _AlreadyStopFlag;
  }

  /**
   * Set server amounts
   */
  setRefreshData()
  {
    this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kINIT);
  }

  /**
   * Set the block spin flag
   * 
   * @param {Boolean} _BonusGameSpinBlockFlag
   */
  setBonusGameSpinBlockFlag(_BonusGameSpinBlockFlag)
  {
    this.m_BonusGameSpinBlockFlag = _BonusGameSpinBlockFlag;
  }

  /**
   * Set the onboading flag
   * 
   * @param {Boolean} _Flag
   */
  setShowOnboardingFlag(_Flag, _Type)
  {
    this.setUIActive("onboardingIntro", _Flag);

    let data = { type: _Type, show: true };
    this.m_OnboardingMessages.push(data);
  }

  /**
   * set Already Stop Flag
   */
  getAlreadyStopFlag()
  {
    return this.m_AlreadyStopFlag;
  }

  /**
   * Return the onboarding type flags
   */
  getOnboardingMessages()
  {
    return this.m_OnboardingMessages;
  }

  /**
   * Return the CompleteWinFeedbackFlag
   */
  getCompleteWinFeedbackFlag()
  {
    return this.m_WinFeedBackCompleteFlag;
  }

  /**
   * Return the current server message list
   */
  getMessageList()
  {
    let messageList = this.m_MessageList;
    this.m_MessageList = [];
    return messageList;
  }

  /**
   * Return the current server message list
   */
  getErrorMessageList()
  {
    let messageList = this.m_ErrorMessageList;
    this.m_ErrorMessageList = [];
    return messageList;
  }

  /**
   * Return the hide hl flag
   */
  getHideWinFlag()
  {
    return this.m_HideWinFlag;
  }

  /**
   * Delete the first message of the list
   */
  deleteOnboardingMessage()
  {
    this.m_OnboardingMessages.shift();
  }
  
  /**
   * Big win message win feedback complete notification
   */
  winMessageComplete()
  {
    this.setUIActive("winMessage", false);
  }

  /**
   * Win line feedback complete notification
   */
  winLinesComplete()
  {
    this.m_WinFeedBackCompleteFlag = true;
  }

  /**
   * Hide Win objects
   */
  hideWinObj()
  {
    this.m_HideWinFlag = false;
  }

  /**
   * Autoplay spin signal
   */
  sendAutoplaySpinSignal()
  {
    // stop autoplay
    if(window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME || 
       window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kKOGAME ||
       window.stSerCtr.getDataEventValue("EnableKoCollect") || 
       window.stSerCtr.getDataEventValue("EnableKoAlign"))
    {
      window.stSerCtr.pauseAutoplaySignal();

      return;
    }

    // if a bonus is awating, cancel autoplay
    if(window.stSerCtr.getDataEventValue("EnableAutoplay"))
    {
      setTimeout(function()
      {
        // stop autoplay
        if(window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME || 
           window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kKOGAME ||
           window.stSerCtr.getDataEventValue("EnableKoCollect") || 
           window.stSerCtr.getDataEventValue("EnableKoAlign"))
        {
          window.stSerCtr.pauseAutoplaySignal();

          return;
        }

        // Send spin signal
        if(window.stSerCtr.getDataEventValue("EnableAutoplay") && !window.stSerCtr.getDataEventValue("PauseAutoplay"))
        {
          if(window.stSerCtr.getDataEventValue("EnableBalanceCapture") && 
             this.m_SlotMachineState._state == eSLOT_MACHINE_STATE.kIDLE)
          {
            window.stSerCtr.startSpinSignal();
          }
          else
          {
            this.sendAutoplaySpinSignal();
          }
        }
      }.bind(this),  Math.max(getGameConfigParam("spinDelay"), 1));
    }
  }

  /**
   * Loot box game spin signal
   */
  sendBonusGameSpinSignal()
  {
    // no bonus spinable
    if(window.stSerCtr.getDataEventValue("GameState") != eGAME_STATE.kBONUSGAME || 
       (window.stSerCtr.getDataEventValue("BonusGame") && 
        (window.stSerCtr.getDataEventValue("BonusGame")._id != eBONUS_KEYS.kLOOT_BOX || 
         window.stSerCtr.getDataEventValue("BonusGame")._complete)))
    {
      return;
    }

    // if a bonus is awating, cancel autoplay
    setTimeout(function()
    {
      // already in spin
      if(!this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                     eSLOT_MACHINE_STATE.kSTOP, 
                                     eSLOT_MACHINE_STATE.kSLAMSTOP, 
                                     eSLOT_MACHINE_STATE.kINIT]) || 
         !window.stSerCtr.getDataEventValue("BonusGame"))
      {
        return;
      }
      
      if(this._spinAllowed() || !window.stSerCtr.getDataEventValue("BonusGame")._active)
      {
        // if blocked by UI
        this.sendBonusGameSpinSignal();
      }
      else
      {
        // Send spin signal
        window.stSerCtr.startSpinSignal();
      }
    }.bind(this),  Math.max(getGameConfigParam("spinDelay"), 1));
  }

  /**
   * Check if is an apropiate moment to proceed, return true if is. This is to symplify if is
   * secure to continue whit the execution of command
   * 
   * @param {Array} _BanStates 
   */
  secureStateToProceed(_BanStates)
  {
    // Checking
    for(let i = 0; i < _BanStates.length; i++)
    {
      if(this.m_SlotMachineState._state == _BanStates[i])
      {
        return false;
      }

      for(let j = 0; j < this.m_DispatchStateList.length; j++)
      {
        if(this.m_DispatchStateList[j] == _BanStates[i])
        {
          return false;
        }
      }
    }
    
    return true;
  }

  /**
   * Return a string with the current currency format on the amount you enter
   * 
   * @param {Number} _Amount
   */
  formatToCurrency(_Amount)
  {
    return window.stSerCtr.formatToCurrencySignal(_Amount);
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/ 
  /**
   * Update Bonus game data and settings
   */
  _setBonusGameData()
  {
    // Available offer
    let showBonusGameFlag = window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME &&
                            !this.isPopUpActive() &&
                            (window.stSerCtr.bonusGameOfferAvailable() || 
                             window.stSerCtr.bonusGameOfferActive() || 
                             this.getUIActive("lootBoxBonus"));

    this.setUIActive("lootBoxBonus", showBonusGameFlag);
  }

  /************************************************************************/
  /* Class state fn                                                       */
  /************************************************************************/
  /**
   * enter new state in list
   * 
   * @param {eSLOT_MACHINE_STATE} _NewSlotMachineState
   */
  _pushSlotMachineStateOnList(_NewSlotMachineState)
  { 
    if(this.m_DispatchStateList.length <= 0 || 
       this.m_DispatchStateList[this.m_DispatchStateList.length - 1] != _NewSlotMachineState)
    {
      this.m_DispatchStateList.push(_NewSlotMachineState);
    }
  }

  /**
   * Dispatch the next Available state in list. Several conditions needs to be 
   * accepted to dispatch the next Available state
   */
  _dispatchStateList()
  {
    if(this.m_DispatchStateList.length != 0)
    {
      // New possible state to enter
      let newState = this.m_SlotMachineState._state;

      switch(this.m_DispatchStateList[0])
      {
        case eSLOT_MACHINE_STATE.kIDLE:
        {
          newState = this.m_DispatchStateList.shift();
        }
        break;
        case eSLOT_MACHINE_STATE.kSTOP:
        {
          if(this.m_ReadyToStopFlag)
          {
            if(this.m_SlotMachineState._state == eSLOT_MACHINE_STATE.kSLAMSTOP) 
            {
              this.m_DispatchStateList.shift();
            }
            else
            {
              newState = this.m_DispatchStateList.shift();
            }
          }
        }
        break;
        case eSLOT_MACHINE_STATE.kSLAMSTOP:
        {
          if(this.m_ReadyToStopFlag)
          {
            newState = this.m_DispatchStateList.shift();
          }
        }
        break;
        case eSLOT_MACHINE_STATE.kSPIN:
        {
          if(this.m_SlotMachineState._state == eSLOT_MACHINE_STATE.kIDLE ||
             this.m_SlotMachineState._state == eSLOT_MACHINE_STATE.kWIN)
          {
            newState = this.m_DispatchStateList.shift();
            this.__hideUI();
          }
          else
          {
            this.m_DispatchStateList.shift();
          }
        }
        break; 
        case eSLOT_MACHINE_STATE.kWIN:
        {
          if(this.m_SlotMachineState._state != eSLOT_MACHINE_STATE.kLOOT_BOX)
          {
            newState = this.m_DispatchStateList.shift();
          }
          else
          {
            this.m_DispatchStateList.shift();
          }
        }
        break;
        case eSLOT_MACHINE_STATE.kINIT:
        {
          newState = this.m_DispatchStateList.shift();
        }
        break;
        default:
        {
        }
        break;
      }
      
      // Set new state
      this._setSlotMachineState(newState);
    }
  }

  /**
   * Change current slot machine state
   * 
   * @param {eSLOT_MACHINE_STATE} _SlotMachineState
   */
  _setSlotMachineState(_SlotMachineState)
  {
    // Check if the state change
    if(this.m_SlotMachineState._state != _SlotMachineState)
    {
      // exit from current state
      if(this.m_SlotMachineState._onExit)
      {
        this.m_SlotMachineState._onExit();
      }

      // Update state
      this.m_SlotMachineState._state = _SlotMachineState;

      // Update current state settings
      this._updateStateSettings();

      // Enter on new state
      if(this.m_SlotMachineState._onEnter)
      {
        this.m_SlotMachineState._onEnter();
      }

      // set new state in UI
      window.stUIMngr.setSlotMachineState(_SlotMachineState);
    }
  } 

  /**
   * Update state settings to the new state
   */
  _updateStateSettings()
  {
    // Update state fn settings
    this.m_SlotMachineState._onEnter = null;
    this.m_SlotMachineState._onExit = null;
    this.m_SlotMachineState._onUpdate = null;
    
    switch(this.m_SlotMachineState._state)
    {
      case eSLOT_MACHINE_STATE.kIDLE:
      {
        this.m_SlotMachineState._onEnter = this._onIdleEnter.bind(this);
        this.m_SlotMachineState._onUpdate = this._onIdleUpdate.bind(this);
      }
      break;
      case eSLOT_MACHINE_STATE.kSPIN:
      {
        this.m_SlotMachineState._onEnter = this._onSpinEnter.bind(this);
      }
      break; 
      case eSLOT_MACHINE_STATE.kSTOP:
      {
        this.m_SlotMachineState._onUpdate = this._onStopUpdate.bind(this);  
        this.m_SlotMachineState._onExit = this._onStopExit.bind(this); 
      }
      break;
      case eSLOT_MACHINE_STATE.kSLAMSTOP:
      { 
        this.m_SlotMachineState._onUpdate = this._onSlamStopUpdate.bind(this);
        this.m_SlotMachineState._onExit = this._onStopExit.bind(this); 
      }
      break; 
      case eSLOT_MACHINE_STATE.kWIN:
      {
        this.m_SlotMachineState._onEnter = this._onWinEnter.bind(this);
        this.m_SlotMachineState._onUpdate = this._onWinUpdate.bind(this);
      }
      break;
      default:
      {
      }
      break;
    }
  }

  /**
   * Idle enter
   */
  _onIdleEnter()
  {
    // Stop spin signal
    window.stSerCtr.spinEnd();

    // The hl is complete
    this.m_WinFeedBackCompleteFlag = true;

    // Send spin signals if needed
    this.sendAutoplaySpinSignal();
    this.sendBonusGameSpinSignal();
  }

  /**
   * Idle update
   */
  _onIdleUpdate()
  {
    // Check if the bet settings are still available
    if(!window.stSerCtr.validateBet())
    {
      this.setPopUpToShow(getText("BET_Error"), getText("okID"));
    }
  }
  
  /**
   * Spin enter
   */
  _onSpinEnter()
  {
    // Clear the win lines and start the minimum time allowed
    this.m_ReadyToStopFlag = false;
    this.m_AlreadyStopFlag = false;
    this.setUIActive("winMessage", false);
    this.m_WinFeedBackCompleteFlag = false;

    // Send stop signals
    if(window.stSerCtr.getDataEventValue("EnableQuickSpin"))
    {
      this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kSLAMSTOP);
    }
    else
    {
      this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kSTOP);
    }
  }

  /**
   * Stop exit
   */
  _onStopExit()
  {
    if(window.stSerCtr.getDataEventValue("EnableKoAlign") && this.m_NeedToShowOnboarding)
    {
      this.setShowOnboardingFlag(true, "ko");
      this.m_NeedToShowOnboarding = false;
    }
  }

  /**
   * Stop update
   */
  _onStopUpdate()
  {
    // standard update
    this._stopUpdate();
  }

  /**
   * Slam stop update
   */
  _onSlamStopUpdate()
  {
    // standard update
    this._stopUpdate();
  }

  /**
   * Win Enter
   */
  _onWinEnter()
  {
    // Reset flag
    this.m_WinFeedBackCompleteFlag = false;
  }

  /**
   * Win update
   */
  _onWinUpdate()
  {
    // Set again the state to show the next win line
    if((window.stSerCtr.getDataEventValue("EnableAutoplay") || 
        window.stSerCtr.getDataEventValue("EnableKoAlign") || 
        window.stSerCtr.getDataEventValue("EnableKoCollect") || 
        window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME) && 
       this.m_WinFeedBackCompleteFlag)
    {
      // send idle signal to continue
      this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kIDLE);
    }
  }

  /**
   * standard stop update
   */
  _stopUpdate()
  {
    // Set the win line feedback state after the reels enter in secure stop state, if 
    // not just block the slot machine to wait another state
    if(this.m_AlreadyStopFlag)
    {
      // Exit if there is not available win lines to show
      if(window.stSerCtr.getDataEventValue("WinResult").length > 0)
      {
        // Enter HL if there is win to show 
        this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kWIN);
        this.setUIActive("winMessage", true);
      }
      else
      {
        // If you don't want to see all, then this is finish
        this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kIDLE);
        this.setUIActive("winMessage", false);
      }
    }
  }

  /**
   * Update if all in game controller is ready to allow a spin for free spin
   */
  _spinAllowed()
  {
    return this.m_BonusGameSpinBlockFlag || this.getUIActive("popUp") || 
           this.getUIActive("settingsMenu") || this.getUIActive("autoPlayMenu") || 
           this.getUIActive("helpPages") || this.getUIActive("cheatsMenu") ||
           this.getUIActive("onboardingIntro") || this.getUIActive("gameHistory");
  }

  /************************************************************************/
  /* Class Command fn                                                     */
  /************************************************************************/

  // ----------------------------------General----------------------------------

  /**
   * End Win
   */
  __endWin()
  {
    // push idle state and hide hl items
    if(this.m_SlotMachineState._state == eSLOT_MACHINE_STATE.kWIN)
    {
      // If you don't want to see all, then this is finish
      this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kIDLE);

      // Set hide on
      this.m_HideWinFlag = true;
      this.m_WinFeedBackCompleteFlag = true;
    }
  }

  /**
   * Hide all menus
   */
  __hideUI()
  {
    // UI
    this.setUIActive("settingsMenu", false);
    this.setUIActive("autoPlayMenu", false);
    this.setUIActive("helpPages", false);
    this.setUIActive("cheatsMenu", false);
    this.setUIActive("onboardingIntro", false);
    this.setUIActive("gameHistory", false);
  }

  /**
   * Stop autoplay if its running
   */
  __stopAutoplay()
  {
    window.stSerCtr.stopAutoplaySignal();
  }

  /**
   * Subscribe function to update info event. The function param will be always the updated 
   * info
   * 
   * @param {String} _eventKey
   * @param {Function} _callback
   */
  __subDataUpdate(_eventKey, _callback)
  {
    window.stSerCtr.subscribeFunction(_eventKey, _callback);
  }

  // -----------------------------Load screen system----------------------------

  /**
   * close load screen ui
   */
  __gameReady()
  {
    window.stSerCtr.gameReadySignal();
  }

  /**
   * Start the game
   */
  __startGame()
  {
    this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kIDLE);
    if(window.stSerCtr.getDataEventValue("WinResult").length > 0)
    {
      this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kWIN);
    }

    // Update flag
    this.m_GameStartFlag = true;

    // Activate onboarding once per refresh
    if(window.stSerCtr.getDataEventValue("EnableKoAlign") && this.m_NeedToShowOnboarding)
    {
      this.setShowOnboardingFlag(true, "ko");
      this.m_NeedToShowOnboarding = false;
    }

    // ask for start to the server
    window.stSerCtr.startGameSignal();

    // command
    this.setUIActive("loadingScreen", false);
  }

  // --------------------------------HUD system---------------------------------

  /**
   * Increase bet amount
   */
  __betUp()
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.pauseAutoplaySignal();

      // Send update bet signal
      window.stSerCtr.betUp();
    }
  }

  /**
   * Decress bet amount
   */
  __betDown()
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.pauseAutoplaySignal();

      // Send update bet signal
      window.stSerCtr.betDown();
    }
  }

  /**
   * return true if low bet available
   */
  __lowBetAvailable()
  {
    return window.stSerCtr.lowBetAvailable()
  }

  /**
   * return true if high bet available
   */
  __highBetAvailable()
  {
    return window.stSerCtr.highBetAvailable()
  }

  /**
   * open the autoplay UI
   */
  __openAutoplayUI()
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // update jurisdicion settings ti default
      window.stSerCtr._getJurisdictionSettings(true);

      // Update flags
      this.setUIActive("autoPlayMenu", !this.getUIActive("autoPlayMenu"));
      this.setUIActive("settingsMenu", false);
      this.setUIActive("helpPages", false);
      this.setUIActive("cheatsMenu", false);
      this.setUIActive("onboardingIntro", false);
      this.setUIActive("gameHistory", false);
    }
  }

  /**
   * open main menu UI   
   */
  __openSettingsUI()
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.pauseAutoplaySignal();

      // Update flags
      this.setUIActive("settingsMenu", !this.getUIActive("settingsMenu"));
      this.setUIActive("autoPlayMenu", false);
      this.setUIActive("helpPages", false);
      this.setUIActive("cheatsMenu", false);
      this.setUIActive("onboardingIntro", false);
      this.setUIActive("gameHistory", false);
    }
  }

  /**
   * Start spin signal
   */
  __startSpin()
  {
    let proceed = this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                             eSLOT_MACHINE_STATE.kSTOP, 
                                             eSLOT_MACHINE_STATE.kSLAMSTOP,
                                             eSLOT_MACHINE_STATE.kINIT]);

    if(proceed &&                                                   // correct slot machine state
       !window.stSerCtr.getDataEventValue("EnableAutoplay") &&  // No autoplay on
       this.m_ErrorMessageList.length <= 0 &&                       // No error messages to show
       this.m_MessageList.length <= 0 &&                            // No messages to show      
       window.stSerCtr.getDataEventValue("GameState") != eGAME_STATE.kBONUSGAME &&
       window.stSerCtr.getDataEventValue("GameState") != eGAME_STATE.kKOGAME)      // Correct game state
    {
      // Send spin signal
      window.stSerCtr.startSpinSignal();
    }
  }

  /**
   * Stop spin signal
   */
  __slamStopSpin()
  {
    // Spin / Stop
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kIDLE, 
                                  eSLOT_MACHINE_STATE.kWIN, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP,
                                  eSLOT_MACHINE_STATE.kINIT]))
    {
      this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kSLAMSTOP);
    }
  }

  // -----------------------------Autoplay system-------------------------------

  /**
   * Single win limit signal switch on/off
   * 
   * @param {boolean} _EnableFlag
   */
  __enableSingleWinLimit(_EnableFlag)
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // Send signal to server
      window.stSerCtr.setSingleWinLimitFlag(_EnableFlag);
    }
  }

  /**
   * Increase bet amount
   * 
   * @param {Number} _Index
   */
  __singleWinLimit(_Index)
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // Change single in amount
      window.stSerCtr.singleWinLimit(_Index);
    }
  }

  /**
   * Loss limit signal switch on/off
   * 
   * @param {boolean} _EnableFlag
   */
  __enableLossLimit(_EnableFlag)
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // Send signal to server
      window.stSerCtr.setLossLimitFlag(_EnableFlag);
    }
  }

  /**
   * Increase bet amount
   * 
   * @param {Number} _Index
   */
  __lossLimit(_Index)
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // Change amount
      window.stSerCtr.lossLimit(_Index);
    }
  }

  /**
   * Win limit signal switch on/off
   * 
   * @param {boolean} _EnableFlag
   */
  __enableWinLimit(_EnableFlag)
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // Send signal to server
      window.stSerCtr.setWinLimitFlag(_EnableFlag);
    }
  }

  /**
   * Increase bet amount
   * 
   * @param {Number} _Index
   */
  __winLimit(_Index)
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // Change amount
      window.stSerCtr.winLimit(_Index);
    }
  }

  /**
   * Any Win signal switch on/off
   * 
   * @param {boolean} _EnableFlag
   */
  __enableAnyWinLimit(_EnableFlag)
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // Send signal to server
      window.stSerCtr.setAnyWinFlag(_EnableFlag);
    }
  }

  /**
   * Start autoplay
   * 
   * @param {number} _Autoplay
   */
  __startAutoplay(_Autoplay)
  {
    let proceed = this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN,
                                             eSLOT_MACHINE_STATE.kSTOP, 
                                             eSLOT_MACHINE_STATE.kSLAMSTOP,
                                             eSLOT_MACHINE_STATE.kINIT]);
    if(proceed && 
       window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME)
    {
      // Disable autoplay
      window.stSerCtr.stopAutoplaySignal();

      // Send the start autoplay petition to server
      window.stSerCtr.startAutoplaySignal(_Autoplay);

      // Update free game/bonus game  data
      this._setBonusGameData();
    }
  }

  /**
   * Start autoplay
   */
  __continueAutoplay()
  {
    let proceed = this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN,
                                             eSLOT_MACHINE_STATE.kSTOP, 
                                             eSLOT_MACHINE_STATE.kSLAMSTOP,
                                             eSLOT_MACHINE_STATE.kINIT]);
    if(proceed && 
       window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME &&
       (window.stSerCtr.getDataEventValue("EnableAutoplay") &&  // Autoplay w/pause
        window.stSerCtr.getDataEventValue("PauseAutoplay")))
    {
      // Send the start autoplay petition to server
      window.stSerCtr.continueAutoplaySignal();

      // Update free game/bonus game  data
      this._setBonusGameData();
    }
  }

  // -----------------------------Main menu system------------------------------

  /**
   * open pay tables UI
   */
  __openHelpPagesUI()
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.pauseAutoplaySignal();

      // Update flags
      this.setUIActive("helpPages", !this.getUIActive("helpPages"));
      this.setUIActive("cheatsMenu", false);
      this.setUIActive("settingsMenu", false);
      this.setUIActive("autoPlayMenu", false);
      this.setUIActive("onboardingIntro", false);
      this.setUIActive("gameHistory", false);
    }
  }
  
  /**
   * open the cheats menu UI
   */
  __openCheatsMenuUI()
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kINIT]))
    {
      // Disable autoplay
      window.stSerCtr.pauseAutoplaySignal();

      // Update flags
      this.setUIActive("cheatsMenu", !this.getUIActive("cheatsMenu"));
      this.setUIActive("helpPages", false);
      this.setUIActive("settingsMenu", false);
      this.setUIActive("autoPlayMenu", false);
      this.setUIActive("onboardingIntro", false);
      this.setUIActive("gameHistory", false);
    }
  }

  /**
   * open Game history UI
   */
  __openGameHistoryUI()
  {
    if(this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, eSLOT_MACHINE_STATE.kSTOP, 
                                  eSLOT_MACHINE_STATE.kSLAMSTOP, eSLOT_MACHINE_STATE.kINIT]))
    {
      // take the new game history
      window.stSerCtr.getGameHistory();

      // Disable autoplay
      window.stSerCtr.pauseAutoplaySignal();

      // Update flags
      this.setUIActive("gameHistory", !this.getUIActive("gameHistory"));
      this.setUIActive("cheatsMenu", false);
      this.setUIActive("settingsMenu", false);
      this.setUIActive("autoPlayMenu", false);
      this.setUIActive("onboardingIntro", false);
      this.setUIActive("helpPages", false);
    }
  }

  /**
   * Turn off/on quick spin
   */
  __switchQuickSpin()
  {
    // Update enable state to server
    window.stSerCtr.setQuickSpin(!window.stSerCtr.getDataEventValue("EnableQuickSpin"));
  }

  // --------------------------------Audio system-------------------------------

  /**
   * Turn off/on music
   * 
   * @param {boolean} _MuteFlag
   */
  __muteMusic(_MuteFlag)
  {
    // Send mute signal or unmute signal to server
    window.stSerCtr.setMusicMute(_MuteFlag);
  }

  /**
   * Music volume change
   * 
   * @param {number} _NewVolume
   */
  __changeMusicVolume(_NewVolume)
  {
    // Update vol limit
    let vol = Math.min(1.0, Math.max(0.0, _NewVolume));

    // Send volume change signal to server
    window.stSerCtr.setMusicVolume(vol);
  }

  /**
   * Turn OnOff sound fx
   * 
   * @param {boolean} _MuteFlag
   */
  __muteSoundFX(_MuteFlag)
  {
    // Send mute signal or unmute signal
    window.stSerCtr.setSoundFxMute(_MuteFlag);
  }

  /**
   * Sound FX music change
   * 
   * @param {number} _NewVolume
   */
  __changeSoundFXVolume(_NewVolume)
  {
    // Update vol limit
    let vol = Math.min(1.0, Math.max(0.0, _NewVolume));

    // Send volume change signal to server
    window.stSerCtr.setSoundFxVolume(vol);
  }

  // --------------------------------PopUp system-------------------------------

  /**
   * open Popup ui
   */
  __openPopUp()
  {
    // command
    this.setUIActive("popUp", true);
  }

  /**
   * close Popup ui
   */
  __closePopUp()
  {
    // command
    this.setUIActive("popUp", false);
  }

  /**
   * close Popup ui
   */
  isPopUpActive()
  {
    // command
    return (this.m_ErrorMessageList.length > 0 || this.m_MessageList.length > 0 || this.getUIActive("popUp"));
  }

  // --------------------------------Bonus system-------------------------------

  /**
   * Start bonus game 
   */
  __startBonusGame()
  {
    let proceed = this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                             eSLOT_MACHINE_STATE.kSTOP, 
                                             eSLOT_MACHINE_STATE.kSLAMSTOP]);

    if(proceed &&                                                                 // correct slot machine state
       this.m_ErrorMessageList.length <= 0 &&                                     // No error messages to show
       this.m_MessageList.length <= 0 &&                                          // No messages to show  
       window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME && // correct state 
       (!window.stSerCtr.getDataEventValue("EnableAutoplay") ||               // No autoplay on
        (window.stSerCtr.getDataEventValue("EnableAutoplay") &&               // Autoplay w/pause
         window.stSerCtr.getDataEventValue("PauseAutoplay"))))
    {
      // Start bonus game
      window.stUIMngr.getUIObj("hud").playCollectFlash();
      window.stSerCtr.bonusGameOfferStart();
      this.setBonusGameSpinBlockFlag(true);
    }
  }

  /**
   * End bonus game
   */
  __endBonusGame()
  {
    // Send complete signal
    window.stSerCtr.bonusGameOfferFinish();

    // Update state
    if(window.stSerCtr.getDataEventValue("WinResult").length > 0)
    {
      this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kWIN);
    }
    else
    {
      this._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kIDLE);
    }

    // Update free game/bonus game  data
    this._setBonusGameData();

    // hide bonus 
    this.setUIActive("lootBoxBonus", false);
    this.m_HideWinFlag = true;
  }

  // ---------------------------------KO system---------------------------------

  /**
   * Start ko game 
   * 
   * @param {Number} _Reel
   * @param {Number} _Symbol
   */
  __startKOGame(_Reel, _Symbol)
  {
    let proceed = this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                             eSLOT_MACHINE_STATE.kSTOP, 
                                             eSLOT_MACHINE_STATE.kSLAMSTOP,
                                             eSLOT_MACHINE_STATE.kINIT]);

    if(proceed &&                                                                 // correct slot machine state
       this.m_ErrorMessageList.length <= 0 &&                                     // No error messages to show
       this.m_MessageList.length <= 0 &&                                          // No messages to show  
       window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME && // correct state 
       (!window.stSerCtr.getDataEventValue("EnableAutoplay") ||               // No autoplay on
        (window.stSerCtr.getDataEventValue("EnableAutoplay") &&               // Autoplay w/pause
         window.stSerCtr.getDataEventValue("PauseAutoplay"))))
    {
      // Start KO game
      window.stSerCtr.koGameStart(_Reel, _Symbol);
    }
  }

  /**
   * Start auto ko game 
   */
  __startAutoKOGame()
  {
    let proceed = this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                            eSLOT_MACHINE_STATE.kSTOP, 
                                            eSLOT_MACHINE_STATE.kSLAMSTOP,
                                            eSLOT_MACHINE_STATE.kINIT]);

    if(proceed &&                                               // correct slot machine state
      this.m_ErrorMessageList.length <= 0 &&                   // No error messages to show
      this.m_MessageList.length <= 0 &&                        // No messages to show  
      window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME)
    {
      // Start KO game
      window.stSerCtr.autoKOGameStart();
    }
  }
 
  /**
   * Returns true if there is a next ko
   */
  __isNextAutoKo()
  {
    return window.stSerCtr.isNextAutoKo();
  }
 
  /**
   * Start next auto KO
   */
  __nextAutoKO()
  {
    // Send complete signal
    window.stSerCtr.nextKO();
  }

  /**
   * End bonus game
   */
  __endKOGame()
  {
    // Send complete signal
    window.stSerCtr.koGameFinish();
  }

  /**
   * Hide onboarding
   */
  __closeOnboarding()
  {
    this.setUIActive("onboardingIntro", false);
  }

  // ----------------------------Slot machine system----------------------------

  /**
   * update the spin result fron -1(disable) to valid symbol types
   * 
   * @param {Array} _spinResult
   */
  __updateSpinResult(_spinResult)
  {
    let proceed = this.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                             eSLOT_MACHINE_STATE.kSTOP, 
                                             eSLOT_MACHINE_STATE.kSLAMSTOP,
                                             eSLOT_MACHINE_STATE.kIDLE]);

    if(proceed &&                                                                 // correct slot machine state
       this.m_ErrorMessageList.length <= 0 &&                                     // No error messages to show
       this.m_MessageList.length <= 0 &&                                          // No messages to show  
       window.stSerCtr.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME && // correct state 
       (!window.stSerCtr.getDataEventValue("EnableAutoplay") ||               // No autoplay on
        (window.stSerCtr.getDataEventValue("EnableAutoplay") &&               // Autoplay w/pause
         window.stSerCtr.getDataEventValue("PauseAutoplay"))))
    {
      eSERVER_DATA.SpinResult = _spinResult;
    }
  }
}
