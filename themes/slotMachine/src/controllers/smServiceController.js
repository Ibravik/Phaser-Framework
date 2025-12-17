
import stServiceController from "../../../../src/controllers/stServiceController";
import { eSLOT_MACHINE_STATE, eGAME_STATE, eBONUS_KEYS } from "./smGameController";
import { getText, getGameConfigParam, formatToCurrency, clamp } from "../../../../src/utilities/stUtilities";
import { eSERVER_DATA } from "../../../../src/controllers/stServiceController"

/**
 * Add data var to dictionary. This allow the system to know the new params and
 * create their own callback list for all the interested UI that need to update 
 * something from this info
 */
// --------------------------------GAME STATE-------------------------------

eSERVER_DATA.GameState = eGAME_STATE.kBASEGAME;

// ---------------------------------CURRENCY--------------------------------

eSERVER_DATA.CurrencyFormat = "$#,###.##";
  
// -----------------------------------BET-----------------------------------

eSERVER_DATA.BetArray = [];
eSERVER_DATA.SpinBet = 0;
eSERVER_DATA.Bet = 0;

// ---------------------------------BALANCE---------------------------------

eSERVER_DATA.Balance = 0;

// -------------------------------FREE GAMES--------------------------------

// --------------------------------TOTAL WIN--------------------------------

eSERVER_DATA.TotalWin = 0;

// --------------------------------QUICK SPIN-------------------------------

eSERVER_DATA.AvailableSlamStop = false;
eSERVER_DATA.AvailableQuickSpin = false;
eSERVER_DATA.EnableQuickSpin = false;

// ----------------------------------AUDIO----------------------------------

eSERVER_DATA.MuteMusic = false;
eSERVER_DATA.VolumeMusic = 0;
eSERVER_DATA.MuteSoundFX = false;
eSERVER_DATA.VolumeSoundFX = 0;

// -------------------------------SLOT MACHINE------------------------------

eSERVER_DATA.AvailableSpin = false;
eSERVER_DATA.WinLineArray = [];
eSERVER_DATA.MinSpinTime = 0;
eSERVER_DATA.SymbolArray = [];
eSERVER_DATA.SpinResult = [];
eSERVER_DATA.WinResult = [];
eSERVER_DATA.EnableBalanceCapture = false;

// -------------------------------------KO----------------------------------

eSERVER_DATA.KoSmashBuffer = 0;
eSERVER_DATA.KoMeterBuffer = [];
eSERVER_DATA.KoGameData = {
  _reel: null,
  _symbol: null
};
eSERVER_DATA.KoResult = [];
eSERVER_DATA.KoChances = 0;
eSERVER_DATA.EnableKoAlign = false;
eSERVER_DATA.EnableKoCollect = false;
eSERVER_DATA.EnableAutoKo = false;
eSERVER_DATA.AutoKoBuffer = [];
eSERVER_DATA.SmashRequestActive = false;
eSERVER_DATA.KoCount = 0;

// ---------------------------------AUTOPLAY--------------------------------

eSERVER_DATA.EnableAutoplay = false;
eSERVER_DATA.PauseAutoplay = false;
eSERVER_DATA.AvailableAutoplay = false;
eSERVER_DATA.AutoplayArray = [];
eSERVER_DATA.AutoplayData = { 
  _gamesAwarded: 0, 
  _gamesPlayed: 0, 
  _gamesRemaining: 0
};
eSERVER_DATA.EnableSingleWinLimit = false;
eSERVER_DATA.SingleWinLimitArray = [];
eSERVER_DATA.SingleWinLimit = 0;
eSERVER_DATA.EnableLossLimit = false;
eSERVER_DATA.LossLimitArray = [];
eSERVER_DATA.LossLimit = 0;
eSERVER_DATA.EnableWinLimit = false;
eSERVER_DATA.WinLimitArray = [];
eSERVER_DATA.WinLimit = 0;
eSERVER_DATA.EnableAnyWin = false;

// -------------------------------BONUS GAMES-------------------------------

eSERVER_DATA.BonusGame = { 
  _id: "",  
  _resume: false,
  _complete: false,
  _active: false,
  _sumWinnings: 0
};
eSERVER_DATA.BonusGameWinResult = { _winLine : [], _winAmount : 0, _showWinLine : false };
eSERVER_DATA.LastSpinResult = [];
eSERVER_DATA.LastWinResult = [];
eSERVER_DATA.LastTotalWin = 0;

// --------------------------------HELP PAGES-------------------------------

eSERVER_DATA.PayTableArray = [];
eSERVER_DATA.EnableCreditPage = false;
eSERVER_DATA.EnableRTP = false;

// --------------------------------SERVER INFO------------------------------

eSERVER_DATA.GroupID = "";
eSERVER_DATA.GameHistory = {};
eSERVER_DATA.Jurisdiction = "";
eSERVER_DATA.Branding = "";
eSERVER_DATA.Language = {};
eSERVER_DATA.RTP = "";

// ---------------------------------CHEATS----------------------------------

eSERVER_DATA.EnableCheats = false;

/**
 * @classdesc
 * This is a specific service controller for slot machine game. It contain the
 * basic request/signals that any server may need for this kind of game.
 *  
 * @class smServiceController
 */
export default class extends stServiceController 
{
  /**
   * Constructor
   */
  constructor() 
  {
    /**
     * Default class constructor
     */
    super();
  }

  /************************************************************************/
  /* Public functions                                                     */
  /************************************************************************/
  /**
   * Connect to server
   */
  connect()
  {
  }

  /**
   * This call all the subscribed functions in data update event to allow the UI to have all 
   * info at the beigin of the game
   */
  setRefreshData()
  {
    // Refresh flag
    this._updateEventSignal("RefreshFlag");

    // game state
    this._updateEventSignal("GameState");

    // Currency format
    this._updateEventSignal("CurrencyFormat");

    // Balance
    this._updateEventSignal("Balance");

    // Bet amount
    this._updateEventSignal("Bet");

    // Last Bet amount
    this._updateEventSignal("SpinBet");

    // Available bet array
    this._updateEventSignal("BetArray");

    // Total win amount
    this._updateEventSignal("TotalWin");

    // Quick spin Available
    this._updateEventSignal("AvailableSlamStop");
    
    // Quick spin Available
    this._updateEventSignal("AvailableQuickSpin");

    // Quick spin Enable
    this._updateEventSignal("EnableQuickSpin");

    // Music Mute
    this._updateEventSignal("MuteMusic");

    // Music volume
    this._updateEventSignal("VolumeMusic");

    // sound FX Mute
    this._updateEventSignal("MuteSoundFX");

    // sound FX volume
    this._updateEventSignal("VolumeSoundFX");

    // Win lines
    this._updateEventSignal("WinLineArray");
    
    // Min spin time
    this._updateEventSignal("MinSpinTime");
    
    // Allow symbol array
    this._updateEventSignal("SymbolArray");
    
    // Win result
    this._updateEventSignal("WinResult");

    // Spin available flag
    this._updateEventSignal("AvailableSpin");

    // Balance captured flag
    this._updateEventSignal("EnableBalanceCapture");

    // Spin result 
    this._updateEventSignal("SpinResult");
  
    // Current bonus game offer
    this._updateEventSignal("BonusGame");

    // Bonus game win line
    this._updateEventSignal("BonusGameWinResult");
    
    // KO smash buffer 
    this._updateEventSignal("KoSmashBuffer");

    // KO meter buffer 
    this._updateEventSignal("KoMeterBuffer");

    // KO meter buffer 
    this._updateEventSignal("KoChances");

    // KO align op
    this._updateEventSignal("EnableKoAlign");

    // KO collect op
    this._updateEventSignal("EnableKoCollect");

    // auto KO flag
    this._updateEventSignal("EnableAutoKo");

    // autoplay available flag
    this._updateEventSignal("AvailableAutoplay");
    
    // Autoplay enable flag
    this._updateEventSignal("EnableAutoplay");

    // Autoplay paused flag
    this._updateEventSignal("PauseAutoplay");
    
    // Autoplay chances
    this._updateEventSignal("AutoplayArray");

    // Single win limit flag
    this._updateEventSignal("EnableSingleWinLimit");
    
    // Single win limit amounts
    this._updateEventSignal("SingleWinLimitArray");

    // single win limit amount
    this._updateEventSignal("SingleWinLimit");
    
    // Loss limit flag
    this._updateEventSignal("EnableLossLimit");
    
    // Loss limit amounts
    this._updateEventSignal("LossLimitArray");

    // Loss limit amount
    this._updateEventSignal("LossLimit");
    
    // win limit flag
    this._updateEventSignal("EnableWinLimit");
    
    // win limit amounts
    this._updateEventSignal("WinLimitArray");

    // win limit amount
    this._updateEventSignal("WinLimit");

    // Any win flag
    this._updateEventSignal("EnableAnyWin");

    // pay table info
    this._updateEventSignal("PayTableArray");

    // Show/ hide credit page from help pages
    this._updateEventSignal("EnableCreditPage");

    // Show/ hide RTP info from help pages
    this._updateEventSignal("EnableRTP");

    // Session ID
    this._updateEventSignal("GroupID");

    // Game history ID
    this._updateEventSignal("GameHistory");

    // Jurisdiction
    this._updateEventSignal("Jurisdiction");

    // Branding
    this._updateEventSignal("Branding");

    // Language
    this._updateEventSignal("Language");

    // RTP
    this._updateEventSignal("RTP");

    // For parameters only available in development
    if(__DEV_OPT__)
    {
      // Show cheats
      this._updateEventSignal("EnableCheats");
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/ 
  
  /**
   * Return a string with the current currency format on the amount you enter
   * 
   * @param {Number} _Amount
   */
  formatToCurrencySignal(_Amount)
  {
    return formatToCurrency(_Amount);
  }

  /************************************************************************/
  /* Update Signal functions                                              */
  /************************************************************************/
  /**
   * send game ready signal to the server
   */
  gameReadySignal()
  {
  }

  /**
   * send start game signal to the server
   */
  startGameSignal()
  {
    if(this.getDataEventValue("BonusGame")._resume)
    {
      window.stGameCtr.__startBonusGame();
    }
  }

  /**
   * send start spin signal
   */
  startSpinSignal()
  {
    // First the bonus game offer must show
    if(this.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME)
    {
      // Not offered/Expired/complte
      if(this.getDataEventValue("BonusGame")._complete || 
         !this.getDataEventValue("BonusGame")._active)
      {
        return false;
      }
    }

    // Check valid balance && not response block
    if(this._validateBalance())
    {
      // add log to know the request 
      this._serverRequestLog("START SPIN", "--------------------------");

      // update local data base game
      if(this.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME)
      {
        this._updateEvent("Balance", this.getDataEventValue("Balance") - this.getDataEventValue("Bet"));
        this._updateEvent("SpinBet", this.getDataEventValue("Bet"));
      }

      // Update local data auto play
      if(this.getDataEventValue("EnableAutoplay") && !this.getDataEventValue("PauseAutoplay"))
      {
        eSERVER_DATA.AutoplayData._gamesPlayed++; 
        eSERVER_DATA.AutoplayData._gamesRemaining--; 
        this._updateEvent("AutoplayData", eSERVER_DATA.AutoplayData);
      }

      // Update local data auto play
      if(this.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME)
      {
        if(this.getDataEventValue("BonusGame")._id == eBONUS_KEYS.kLOOT_BOX && 
           this.getDataEventValue("BonusGame")._freeSpin)
        {
          eSERVER_DATA.BonusGame._freeSpin._gamesPlayed++;
          eSERVER_DATA.BonusGame._freeSpin._gamesRemaining--;
        }
        this._updateEvent("BonusGame", eSERVER_DATA.BonusGame);
      }

      // disable allowed capture
      this._updateEvent("EnableBalanceCapture", false);

      // send spin state to slot machine
      window.stGameCtr._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kSPIN);

      return true;
    }
    else
    {
      this.stopAutoplaySignal();
      window.stGameCtr.setErrorPopUpToShow(getText("PU_Insufficient_funds"), getText("okID"), 
                                           this.addFundsOpenSignal.bind(this));

      return false;
    }
  }

  /**
   * send stop spin signal
   */
  spinEnd()
  {
    this._updateEvent("EnableBalanceCapture", true);
  }

  /**
   * send start autoplay signal
   * 
   * @param {number} _Number
   */
  startAutoplaySignal(_Number)
  {
    // Bad game state
    if(this.getDataEventValue("GameState") != eGAME_STATE.kBASEGAME)
    {
      return;
    }

    // add log to know the request 
    this._serverRequestLog("START AUTOPLAY", "--------------------------");

    // Send update data signals 
    this._updateEvent("AutoplayData", { 
      _gamesAwarded: _Number, 
      _gamesPlayed: 0, 
      _gamesRemaining: _Number
    });
    this._updateEvent("EnableAutoplay", true);
    this._updateEvent("PauseAutoplay", false);
  }

  /**
   * send start autoplay signal
   */
  continueAutoplaySignal()
  {
    // Bad game state
    if(this.getDataEventValue("GameState") != eGAME_STATE.kBASEGAME)
    {
      return;
    }

    // Send update data signals
    this._updateEvent("PauseAutoplay", false);
  }

  /**
   * send stop autoplay signal
   */
  stopAutoplaySignal()
  {
    if(!this.getDataEventValue("EnableAutoplay"))
    {
      return;
    }

    // Send update data signals 
    this._updateEvent("EnableAutoplay", false);
    this._updateEvent("PauseAutoplay", false);
  }

  /**
   * send pause autoplay signal
   */
  pauseAutoplaySignal()
  {
    if(!this.getDataEventValue("EnableAutoplay") || this.getDataEventValue("PauseAutoplay"))
    {
      return;
    }

    // update local data
    this._updateEvent("PauseAutoplay", true);
  }

  /**
   * Req the last 100 game history entraces from server
   */
  getGameHistory()
  {
    // add log to know the request 
    this._serverRequestLog("GAME HISTORY", "--------------------------");
  }

  /**
   * Req the jurisdiction settings from server
   * 
   * @param {Boolean} _sendSignal
   */
  _getJurisdictionSettings(_sendSignal)
  {
    // add log to know the request 
    this._serverRequestLog("JURISDICTION SETTINGS", "--------------------------");
  }
 
  /************************************************************************/
  /* Bet fn                                                               */
  /************************************************************************/
  /**
   * Change in bet to high one, then inform the change with _betUpdateSignal() to the server
   */
  betUp()
  {
    let betArray = this.getDataEventValue("BetArray");

    // Find if there is a high bet available
    for(let i = 0; i < betArray.length; i++)
    {
      if(this.getDataEventValue("Bet") < betArray[i])
      {
        this._updateEvent("Bet", betArray[i]);
        return;
      }  
    }
  }

  /**
   * Change in bet to low one, then inform the change with _betUpdateSignal() to the server
   */
  betDown()
  {
    let betArray = this.getDataEventValue("BetArray");
    
    // Find if there is a low bet available
    for(let i = betArray.length; i >= 0; i--)
    {
      if(this.getDataEventValue("Bet") > betArray[i])
      {
        this._updateEvent("Bet", betArray[i]);
        return;
      }
    } 
  }

  /**
   * Ask if there is a low bet available
   */
  lowBetAvailable()
  {
    return this.getDataEventValue("Bet") > this.getDataEventValue("BetArray")[0];
  }

  /**
   * Ask if there is a high bet available
   */
  highBetAvailable()
  {
    return this.getDataEventValue("Bet") < this.getDataEventValue("BetArray")[this.getDataEventValue("BetArray").length - 1];
  }

  /** 
   * Check if current bet is a valid one inside the available bet array
   */
  validateBet()
  {
    // Only in base game
    if(this.getDataEventValue("GameState") != eGAME_STATE.kBASEGAME)
    {
      return true;
    }

    // Check if the last bet is in the available array
    for(let i = 0; i < this.getDataEventValue("BetArray").length; i++)
    {
      if(this.getDataEventValue("BetArray")[i] == this.getDataEventValue("Bet"))
      {
        return true;
      }
    }

    // If not, change for lowest one in array and notify server
    this._updateEvent("Bet", this.getDataEventValue("BetArray")[0]);

    return false;
  }

  /************************************************************************/
  /* Balance fn                                                           */
  /************************************************************************/
  /** 
   * Check if current balance is a valid one to start new spin
   */
  _validateBalance()
  {
    // Game must be in base game and witout free games offer
    if(this.getDataEventValue("GameState") != eGAME_STATE.kBASEGAME)
    {
      return true;
    }
    return this.getDataEventValue("Balance") >= this.getDataEventValue("Bet");
  }

  /************************************************************************/
  /* Quick spin fn                                                        */
  /************************************************************************/
  /**
   * Set new enable state to quick spin
   * 
   * @param {boolean} _Flag
   */
  setQuickSpin(_Flag)
  {
    this._updateEvent("EnableQuickSpin", _Flag);
  }

  /************************************************************************/
  /* Open Links fn                                                        */
  /************************************************************************/
  /**
   * Inform server to open add funds link
   */
  addFundsOpenSignal()
  {
  }

  /************************************************************************/
  /* Audio fn                                                             */
  /************************************************************************/
  /**
   * Change to mute-unmute the current music mute status
   * 
   * @param {boolean} _Flag
   */
  setMusicMute(_Flag)
  {
    this._updateEvent("MuteMusic", _Flag);
  }

  /**
   * Change the current volume amount for music
   * 
   * @param {number} _Number
   */
  setMusicVolume(_Number)
  {
    this._updateEvent("VolumeMusic", _Number);
  }

  /**
   * Change to mute-unmute the current SoundFx mute status
   * 
   * @param {boolean} _Flag
   */
  setSoundFxMute(_Flag)
  {
    this._updateEvent("MuteSoundFX", _Flag);
  }

  /**
   * Change the current volume amount for sound fx
   * 
   * @param {number} _Number
   */
  setSoundFxVolume(_Number)
  {
    this._updateEvent("VolumeSoundFX", _Number);
  }

  /************************************************************************/
  /* Autoplay fn                                                          */
  /************************************************************************/
  /**
   * Set single win limit enable status
   * 
   * @param {boolean} _Flag
   */
  setSingleWinLimitFlag(_Flag)
  {
    this._updateEvent("EnableSingleWinLimit", _Flag);
  }

  /**
   * Change in single win limit amount to one in the given index
   * 
   * @param {Number} _Index
   */
  singleWinLimit(_Index)
  {
    let index = clamp(_Index, 0, this.getDataEventValue("SingleWinLimitArray").length - 1);
    this._updateEvent("SingleWinLimit", this.getDataEventValue("SingleWinLimitArray")[index]);
  }

  /**
   * Set loss limit enable status
   * 
   * @param {boolean} _Flag
   */
  setLossLimitFlag(_Flag)
  {
    this._updateEvent("EnableLossLimit", _Flag);
  }

  /**
   * Change in single win limit amount to one in the given index
   * 
   * @param {Number} _Index
   */
  lossLimit(_Index)
  {
    let index = clamp(_Index, 0, this.getDataEventValue("LossLimitArray").length - 1);
    this._updateEvent("LossLimit", this.getDataEventValue("LossLimitArray")[index]);
  }

  /**
   * Set win limit enable status
   * 
   * @param {boolean} _Flag
   */
  setWinLimitFlag(_Flag)
  {
    this._updateEvent("EnableWinLimit", _Flag);
  }

  /**
   * Change in single win limit amount to one in the given index
   * 
   * @param {Number} _Index
   */
  winLimit(_Index)
  {
    let index = clamp(_Index, 0, this.getDataEventValue("WinLimitArray").length - 1);
    this._updateEvent("WinLimit", this.getDataEventValue("WinLimitArray")[index]);
  }

  /**
   * Ask if there is a low bet available
   */
  lowWinLimitAvailable()
  {
    return this.getDataEventValue("WinLimit") > this.getDataEventValue("WinLimitArray")[0];
  }

  /**
   * Ask if there is a high bet available
   */
  highWinLimitAvailable()
  {
    return this.getDataEventValue("WinLimit") < this.getDataEventValue("WinLimitArray")[this.getDataEventValue("WinLimitArray").length - 1];
  }

  /**
   * Set Any win enable status
   * 
   * @param {boolean} _Flag
   */
  setAnyWinFlag(_Flag)
  {
    this._updateEvent("EnableAnyWin", _Flag);
  }

  /************************************************************************/
  /* Bonus games fn                                                       */
  /************************************************************************/
  /**
   * Set available offer and return true if found new one
   */
  bonusGameOfferAvailable()
  {
    // Need to start
    if((!this.getDataEventValue("BonusGame")._active || 
        this.getDataEventValue("BonusGame")._resume) &&
       !this.getDataEventValue("BonusGame")._complete)   
    {
      return true;
    }

    return false;
  }

  /**
   * Return true if the current offer is active
   */
  bonusGameOfferActive()
  {
    if((this.getDataEventValue("BonusGame")._active || 
        this.getDataEventValue("BonusGame")._complete) &&
        this.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME)
    {
      return true;
    }
    return false;
  }

  /**
   * Play offer from available offers list
   */
  bonusGameOfferStart()
  {
    // add log to know the request 
    this._serverRequestLog("START BONUS", "--------------------------");

    // only for no resumen case
    if(this.getDataEventValue("BonusGame")._resume)
    {
      eSERVER_DATA.LastSpinResult = []; 
      eSERVER_DATA.LastTotalWin = 0;
    }
    else
    {
      // update to open symbol in spin result
      for(let i = 0; i < this.getDataEventValue("BonusGameWinResult")._winLine.length; i++)
      {
        let visible = this.getDataEventValue("BonusGameWinResult")._winLine[i]._visible;
        let index = this.getDataEventValue("BonusGameWinResult")._winLine[i]._index;
        let oldID = getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType;
        let newID = getGameConfigParam("smSpecialSymbolConfig")[0]._openSymbolType;

        if(visible && this.getDataEventValue("SpinResult")[i][index] == oldID)
        {
          eSERVER_DATA.SpinResult[i][index] = newID;
        }
      }
      eSERVER_DATA.LastSpinResult = this.getDataEventValue("SpinResult").slice(0); 
      eSERVER_DATA.LastTotalWin = this.getDataEventValue("TotalWin");
    }
    
    // update last win result before bonus start
    eSERVER_DATA.LastWinResult = [];

    // send changes
    this._updateEvent("SpinResult", eSERVER_DATA.SpinResult);
    this._updateEvent("GameState", eGAME_STATE.kBONUSGAME);
    this._updateEvent("EnableKoCollect", false);
    this._updateEvent("EnableKoAlign", false);
  }

  /**
   * Complete offer available
   */
  bonusGameOfferFinish()
  {
    // only for no resumen case
    if(this.getDataEventValue("BonusGame")._resume)
    {
      eSERVER_DATA.LastWinResult = [];
      eSERVER_DATA.LastSpinResult = this.getDataEventValue("SpinResult").slice(0);
    }
    else
    {
      // spin result and bonus line update 
      if(this.getDataEventValue("BonusGame")._sumWinnings > 0)
      {
        eSERVER_DATA.BonusGameWinResult._winAmount = this.getDataEventValue("BonusGame")._sumWinnings;
        eSERVER_DATA.LastWinResult.push(this.getDataEventValue("BonusGameWinResult"));
        eSERVER_DATA.LastWinResult.sort(function(a, b){ return b._winAmount - a._winAmount; });
      }
    }
    
    this._updateEvent("SpinResult", eSERVER_DATA.LastSpinResult.slice(0));
    this._updateEvent("WinResult", eSERVER_DATA.LastWinResult);
    this._updateEvent("TotalWin", this.getDataEventValue("BonusGame")._sumWinnings + eSERVER_DATA.LastTotalWin);
    this._updateEvent("BonusGame", { 
      _id: "",  
      _resume: false,
      _complete: false,
      _active: false,
      _sumWinnings: 0
    });
    this._updateEvent("KoChances", 0);

    // Update state
    window.stGameCtr._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kIDLE);
    if(this.getDataEventValue("WinResult").length > 0)
    {
      window.stGameCtr._pushSlotMachineStateOnList(eSLOT_MACHINE_STATE.kWIN);
    }
  }

  /************************************************************************/
  /* KO games fn                                                          */
  /************************************************************************/
  /**
   * Start a ko game session
   * 
   * @param {Number} _Reel
   * @param {Number} _Symbol
   */
  koGameStart(_Reel, _Symbol)
  {
    // add log to know the request 
    this._serverRequestLog("START KO", "--------------------------");

    // Check if we are in base game
    if(this.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME)
    {
      if(this.getDataEventValue("KoChances") > 0)
      {
        this._updateEvent("GameState", eGAME_STATE.kKOGAME);
        this._updateEvent("KoGameData", {
          _reel: _Reel,
          _symbol: _Symbol
        });
        this._updateEvent("EnableKoCollect", false);
      }
      else
      {
        window.stGameCtr.setErrorPopUpToShow(getText("KO_Insuficient"), getText("okID"));
      }
    }
  }
 
  /**
   * Start auto ko game session
   */
  autoKOGameStart()
  {
    // Check if we are in base game
    if(this.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME)
    {
      if(this.getDataEventValue("KoChances") >= this.getDataEventValue("AutoKoBuffer").length)
      {
        eSERVER_DATA.KoCount = 0;
        
        this._updateEvent("EnableAutoKo", eSERVER_DATA.EnableAutoKo);
        this._updateEvent("KoGameData", {
          _reel: this.getDataEventValue("AutoKoBuffer")[this.getDataEventValue("KoCount")]._reel,
          _symbol: this.getDataEventValue("AutoKoBuffer")[this.getDataEventValue("KoCount")]._symbol
        });
      }
      else
      {
        this.autoKOGameFinish();
      }
    }
  }
 
  /**
   * Returns true if there is a next ko
   */
  isNextAutoKo()
  {
    // If there's a next ko
    if(this.getDataEventValue("KoCount") < this.getDataEventValue("AutoKoBuffer").length)
    {
      // Update smash symbol data
      this._updateEvent("KoGameData", {
        _reel: this.getDataEventValue("AutoKoBuffer")[this.getDataEventValue("KoCount")]._reel,
        _symbol: this.getDataEventValue("AutoKoBuffer")[this.getDataEventValue("KoCount")]._symbol
      });
      
      return true;
    }
    else
    {
      return false;
    }
  }
 
  /**
   * Start next auto ko in the buffer
   */
  nextKO()
  {
    if(this.getDataEventValue("KoCount") < this.getDataEventValue("AutoKoBuffer").length)
    {
      // Change state internally to avoid spins or events between autoko game
      eSERVER_DATA.GameState = eGAME_STATE.kBASEGAME;
      this.koGameStart(this.getDataEventValue("AutoKoBuffer")[this.getDataEventValue("KoCount")]._reel, 
                       this.getDataEventValue("AutoKoBuffer")[this.getDataEventValue("KoCount")]._symbol);
      eSERVER_DATA.KoCount++;
    }
    else
    {
      this.autoKOGameFinish();
    }
  }
 
  /**
   * Complete KO game
   */
  koGameFinish()
  {
    this._updateEvent("KoGameData", {
      _reel: null,
      _symbol: null
    });
  }
 
  /**
   * Start auto ko game session
   * 
   * @param {Array} _Array
   */
  autoKOGameFinish()
  {
    this._updateEvent("EnableAutoKo", false);

    // Finish ko game
    this.koGameFinish();
  }
}
