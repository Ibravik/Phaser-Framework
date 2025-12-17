
import smServiceController from "./smServiceController";
import { eGAME_STATE, eBONUS_KEYS } from './smGameController';
import stGameConfig from '../../../../src/system/config/stGameConfig';
import { getGameConfigParam, rand, getQueryParamValue, clamp, getText, floatToInt } from '../../../../src/utilities/stUtilities';
import { eSERVER_DATA } from "../../../../src/controllers/stServiceController"

/**
 * @classdesc
 * This class manage local signals to pretend be a server.
 *  
 * @class stLocalServer
 */
export default class extends smServiceController 
{
  /**
   * Constructor
   */
  constructor() 
  {
    super();

    // symbol %
    this.m_KK = 100;  // 00
    this.m_JJ = 100;  // 01
    this.m_II = 100;  // 02
    this.m_HH = 100;  // 03
    this.m_GG = 100;  // 04
    this.m_FF = 50;  // 05
    this.m_EE = 50;  // 06
    this.m_DD = 50;  // 07
    this.m_CC = 30;  // 08
    this.m_BB = 30;  // 09
    this.m_AA = 30;  // 10
    this.m_WW = 10;  // 11
    this.m_LL = 10;  // 12
    this.m_FBB = 30; // 13 
    this.m_FCC = 30; // 14
    this.m_FDD = 30; // 15
    this.m_FEE = 50; // 16
    this.m_FFF = 50; // 17
    this.m_FGG = 50; // 18
    this.m_MM = 0; // 19

    // autoplay limits
    this.m_AutoplayLoss = 0;
    this.m_AutoplayWin = 0;
    this.m_AutoplaySingleWin = 0;

    // simulation flags
    this.m_AntOnFlag = false;
    this.m_SmashOnFlag = false;
    this.m_BonusOnFlag = false;
    this.m_WinOnFlag = false;
    this.m_WildOnFlag = false;
    this.m_AutoKOFlag = false;
    this.m_BonusWithAutoKOFlag = false;
    this.m_AvailableLines = [];

    // URL simulation params
    this.m_LagTime = 0;
    this.m_koMeter = 0;
    this.m_BonusTriggerRate = 0;
    this.m_koTriggerRate = 0;
    this.m_AntTriggerRate = 0;
    eSERVER_DATA.KoChances = 0;
    this.m_WinTriggerRate = 0;
    this.m_WildRate = 0;
    this.m_ReturnPercentage = 0;
    this.m_AutoKOTriggerRate = 100;
    this.m_SymbolList = [];
    this.m_BanWinSymbolList = [];
  }

  /************************************************************************/
  /* Public functions                                                     */
  /************************************************************************/
  /**
   * set preload settings to start loading
   * 
   * @param {Function} _Callback
   */
  setPreloadSettings(_Callback)
  {
    let data = getQueryParamValue(getGameConfigParam("urlLanguage"));
    stGameConfig.language = (data != null ? JSON.parse(data) : "en");
    if(_Callback)
    {
      _Callback();
    }
  }

  /**
   * set load settings to start loading
   * 
   * @param {Function} _Callback
   */
  setLoadSettings(_Callback)
  {
    this._getJurisdictionSettings(true);
    if(_Callback)
    {
      _Callback();
    }
  }

  /**
   * Connect to server
   */
  connect()
  {
    /**
     * Connect base fn
     */
    super.connect();

    // Fake refresh
    this._lagSimulation(this._onRefreshSimulation.bind(this));
  }

  /**
   * This call all the subscribed functions in data update event to allow the UI to have all 
   * info at the beigin of the game
   */
  setRefreshData()
  {
    /**
     * setRefreshData base fn
     */
    super.setRefreshData();

    // Search in UI json config
    this._orideConfigUI("autoPlayMenu");
    this._orideConfigUI("eventGame");
    this._orideConfigUI("gameBackground");
    this._orideConfigUI("gameHistory");
    this._orideConfigUI("helpPages");
    this._orideConfigUI("hud");
    this._orideConfigUI("koArea");
    this._orideConfigUI("loadingScreen");
    this._orideConfigUI("lootBoxBonus");
    this._orideConfigUI("onboardingIntro");
    this._orideConfigUI("popUp");
    this._orideConfigUI("settingsMenu");
    this._orideConfigUI("slotMachine");
    this._orideConfigUI("winMessage");

    // parse game history
    eSERVER_DATA.GameHistory = window.stGame.m_CurrentActiveScene.cache.json.get(getGameConfigParam("gameHistoryData"));
    for(let i = 0; i < this.getDataEventValue("GameHistory").length; i++)
    {
      eSERVER_DATA.GameHistory[i]._date = new Date(this.getDataEventValue("GameHistory")[i]._date);
      for(let j = 0; j < this.getDataEventValue("GameHistory")[i]._events.length; j++)
      {
        this.getDataEventValue("GameHistory")[i]._events[j]._date = new Date(this.getDataEventValue("GameHistory")[i]._events[j]._date);
      }
    }
  }

  /**
   * Req the jurisdiction settings from server
   * 
   * @param {Boolean} _sendSignal
   */
  _getJurisdictionSettings(_sendSignal)
  {
    // language
    let data = getQueryParamValue(getGameConfigParam("urlLanguage"));
    eSERVER_DATA.Language = (data != null ? JSON.parse(data) : "en");

    // Jurisdiction setting
    data = getQueryParamValue(getGameConfigParam("urlJurisdiction"));
    eSERVER_DATA.Jurisdiction = (data != null ? data : "");

    // Branding setting
    data = getQueryParamValue(getGameConfigParam("urlBrand"));
    eSERVER_DATA.Branding = (data != null ? JSON.parse(data) : "");
    
    // Show cheats setting
    eSERVER_DATA.EnableCheats = false;

    // autoplay
    eSERVER_DATA.AvailableAutoplay = true;

    // Quick spin Available
    eSERVER_DATA.AvailableQuickSpin = true;

    // slam stop available
    eSERVER_DATA.AvailableSlamStop = true;
      
    // min spin time
    eSERVER_DATA.MinSpinTime = 0;

    // RTP info page 
    eSERVER_DATA.EnableRTP = true;

    // credit page 
    eSERVER_DATA.EnableCreditPage = true;

    // Sweden, Denmark, and Spain
    if(this.getDataEventValue("Jurisdiction") == "SE" || this.getDataEventValue("Jurisdiction") == "DK" || this.getDataEventValue("Jurisdiction") == "ES")
    {
      eSERVER_DATA.AvailableQuickSpin = false;
      eSERVER_DATA.AvailableSlamStop = false;
      eSERVER_DATA.MinSpinTime = 3000;
    }

    // England
    if(this.getDataEventValue("Jurisdiction") == "GB" || this.getDataEventValue("Jurisdiction") == "UK")
    {
      eSERVER_DATA.AvailableQuickSpin = false;
      eSERVER_DATA.AvailableSlamStop = false;
      eSERVER_DATA.MinSpinTime = 3000;

      eSERVER_DATA.EnableLossLimit = true;

      eSERVER_DATA.EnableSingleWinLimit = false;
      eSERVER_DATA.SingleWinLimit = this.this.getDataEventValue("SingleWinLimitArray")[0];
    
      eSERVER_DATA.EnableWinLimit = false;
      eSERVER_DATA.WinLimit = this.getDataEventValue("WinLimitArray")[0];

      eSERVER_DATA.AutoplayArray = [10, 20, 30, 50];

      eSERVER_DATA.EnableAnyWin = false;
    }

    // wm
    if(eSERVER_DATA.Branding == "wm")
    {
      eSERVER_DATA.EnableCreditPage = false;
    }

    // goldenhero
    if(eSERVER_DATA.Branding == "goldenhero")
    {
      eSERVER_DATA.EnableCreditPage = false;
      eSERVER_DATA.EnableRTP = false;

      if(!this.getDataEventValue("RefreshFlag"))
      {
        eSERVER_DATA.Bet = (this.getDataEventValue("BetArray").length > 0 ? this.getDataEventValue("BetArray")[0] : 0);
        eSERVER_DATA.SpinBet = this.getDataEventValue("Bet");
      }
    }

    if(!_sendSignal)
    {
      return;
    }

    // send the update signal
    this._updateEventSignal("EnableRTP");
    this._updateEventSignal("Jurisdiction");
    this._updateEventSignal("Branding");
    this._updateEventSignal("EnableCheats");
    this._updateEventSignal("AvailableAutoplay");
    this._updateEventSignal("AvailableQuickSpin");
    this._updateEventSignal("AvailableSlamStop");
    this._updateEventSignal("MinSpinTime");
    this._updateEventSignal("AutoplayArray");
    this._updateEventSignal("EnableCreditPage");
    this._updateEventSignal("Bet");
    this._updateEventSignal("SpinBet");
    this._updateEventSignal("Language");
    this._updateEventSignal("EnableSingleWinLimit");
    this._updateEventSignal("SingleWinLimit");
    this._updateEventSignal("EnableLossLimit");
    this._updateEventSignal("LossLimit");
    this._updateEventSignal("EnableWinLimit");
    this._updateEventSignal("WinLimit");
    this._updateEventSignal("EnableAnyWin");
  }
  
  /************************************************************************/
  /* Private functions                                                    */
  /************************************************************************/
  /**
   * return a valid symbol random ID
   * 
   * @param {number} _index 
   * @param {Array} _AllowSymbol 
   */
  _getAvailableRandom(_index, _AllowSymbol = null, _BanSymbol = null)
  {
    if(!_index)
    {
      _index = 0;
    }
    this.m_SymbolList = [];
    this.m_SymbolList.push(this.m_KK);
    this.m_SymbolList.push(this.m_JJ);
    this.m_SymbolList.push(this.m_II);
    this.m_SymbolList.push(this.m_HH);
    this.m_SymbolList.push(this.m_GG);
    this.m_SymbolList.push(this.m_FF);
    this.m_SymbolList.push(this.m_EE);
    this.m_SymbolList.push(this.m_DD);
    this.m_SymbolList.push(this.m_CC);
    this.m_SymbolList.push(this.m_BB);
    this.m_SymbolList.push(this.m_AA);
    this.m_SymbolList.push(this.m_WW);
    this.m_SymbolList.push(this.m_LL);

    this.m_SymbolList.push(this.m_FBB);
    this.m_SymbolList.push(this.m_FCC);
    this.m_SymbolList.push(this.m_FDD);
    this.m_SymbolList.push(this.m_FEE);
    this.m_SymbolList.push(this.m_FFF);
    this.m_SymbolList.push(this.m_FGG);
    this.m_SymbolList.push(this.m_MM);
    
    // avoid baned symbols
    let banSymbol = getGameConfigParam("smBanSymbols")[_index];
    if(_BanSymbol)
    {
      banSymbol = banSymbol.concat(_BanSymbol);
    }  

    // get total probability
    let allowSymbol = _AllowSymbol ? _AllowSymbol : eSERVER_DATA.SymbolArray;
    let total = 0 ;
    for(let i = 0; i < allowSymbol.length; i++)
    {
      if(banSymbol.indexOf(allowSymbol[i]) == -1) 
      {
        total += this.m_SymbolList[allowSymbol[i]];
      }
    }
    
    // get symbol index
    let result = rand(1, total);
    total = 0;
    let symbolType = 0;
    for(let i = 0; i < allowSymbol.length; i++)
    {
      if(banSymbol.indexOf(allowSymbol[i]) == -1) 
      {
        total += this.m_SymbolList[allowSymbol[i]];
        if(result <= total)
        {
          symbolType = allowSymbol[i];
          break;
        }
      }
    }
    
    return symbolType;
  }

  /**
   * Erase the winines from available win if the given symbol intersect whit one
   * 
   * @param {Number} _reelIndex 
   * @param {Number} _symbolIndex 
   */
  _resetAvailableWinLines(_reelIndex, _symbolIndex)
  {
    // find the intersected lines
    let discardLines = [];
    for(let i = 0; i < this.m_AvailableLines.length; i++)
    {
      let winLine = this.getDataEventValue("WinLineArray")[this.m_AvailableLines[i]];
      if(winLine[_reelIndex] == _symbolIndex)
      {
        discardLines.push(this.m_AvailableLines[i]);
      }
    }

    // erase from availables
    for(let i = 0; i < discardLines.length; i++)
    {
      let index = this.m_AvailableLines.indexOf(discardLines[i]);
      if(index != -1)
      {
        this.m_AvailableLines.splice(index, 1);
      }
    }
  }

  /**
   * Bonus game offers simulation
   * 
   * @param {Number} _numOfChests
   */
  _createBonusOffer(_numOfChests)
  {
    // default object
    eSERVER_DATA.BonusGame = { 
      _id: "",  
      _resume: false,
      _complete: false,
      _active: false,
      _sumWinnings: 0
    };

    let rate = rand(0, 2);
    let spins = rand(1, 2);

    // loot box only
    if(rate == 0)       
    {
      eSERVER_DATA.BonusGame._id = eBONUS_KEYS.kLOOT_BOX;
      eSERVER_DATA.BonusGame._loot = {
        _sumWinnings: 0
      };
    }

    // only free spin
    else if(rate == 1) 
    {
      eSERVER_DATA.BonusGame._id = eBONUS_KEYS.kLOOT_BOX;
      eSERVER_DATA.BonusGame._freeSpin = {
        _sumWinnings: 0,
        _gamesRemaining : spins,
        _gamesPlayed : 0,
        _gamesAwarded : spins
      };
    }

    // loot + free
    else
    {
      eSERVER_DATA.BonusGame._id = eBONUS_KEYS.kLOOT_BOX;
      eSERVER_DATA.BonusGame._loot = {
        _sumWinnings: 0
      };
      eSERVER_DATA.BonusGame._freeSpin = {
        _sumWinnings: 0,
        _gamesRemaining : spins,
        _gamesPlayed : 0,
        _gamesAwarded : spins
      };
    }
  }

  /**
   * override url params in ui config files
   * 
   * @param {String} _UIKey 
   */
  _orideConfigUI(_UIKey)
  {
    let config = window.stResMngr.getJsonUIConfigFile(_UIKey);

    // if the ui have a config file...
    if(config)
    {
      let configKeys = Object.keys(config);
      for(let i = 0; i < configKeys.length; i++)
      {
        let data = getQueryParamValue(_UIKey + "_" + configKeys[i]);
        
        if(data != null)
        {
          data = JSON.parse(data);
          
          if(typeof data == typeof config[configKeys[i]])
          {
            config[configKeys[i]] = data;
          }
        }
      }
    }
  }

  /**
   * override currency format
   * 
   * @param {String} _CurrencyKey
   */
  _orideCurrencyFormat(_CurrencyKey)
  {
    let format = "$#,###.##";

    // British Pound
    if(_CurrencyKey == "GBP")
    {
      format = "£#,###.##";
    }

    // Euro
    else if(_CurrencyKey == "EUR")
    {
      format = "€#.###,##";
    }

    // US Dollar
    else if(_CurrencyKey == "USD")
    {
      format = "$#,###.##";
    }

    // Australian Dollar
    else if(_CurrencyKey == "AUD")
    {
      format = "$#,###.##";
    }

    // Swedish Krona
    else if(_CurrencyKey == "SEK")
    {
      format = "#.###,##kr";
    }

    // Norwegian Krone
    else if(_CurrencyKey == "NOK")
    {
      format = "kr# ###,##";
    }

    // Danish Krone
    else if(_CurrencyKey == "DKK")
    {
      format = "kr#.###,##";
    }

    // Brazilian Real
    else if(_CurrencyKey == "BRL")
    {
      format = "#,###.##";
    }

    // Japan, Yen
    else if(_CurrencyKey == "JPY")
    {
      format = "¥#,###";
    }

    // Canadian Dollar
    else if(_CurrencyKey == "CAD")
    {
      format = "$#,###.##";
    }

    // New Zealand Dollar
    else if(_CurrencyKey == "NZD")
    {
      format = "$#,###.##";
    }

    // South Africa, Rand
    else if(_CurrencyKey == "ZAR")
    {
      format = "R#,###.##";
    }

    // Bulgarian Lev
    else if(_CurrencyKey == "BGN")
    {
      format = "#,###.##";
    }

    // Czech Koruna
    else if(_CurrencyKey == "CZK")
    {
      format = "# ###,##Kč";
    }

    // Poland, Zloty
    else if(_CurrencyKey == "PLN")
    {
      format = "# ###,##zł";
    }

    // Hungary, Forint
    else if(_CurrencyKey == "HUF")
    {
      format = "# ###,##Ft";
    }

    // Russian Ruble
    else if(_CurrencyKey == "RUB")
    {
      format = "# ###,##р.";
    }

    // China Yuan Renminbi
    else if(_CurrencyKey == "CNY")
    {
      format = "¥#,###.##";
    }

    // Swiss Franc
    else if(_CurrencyKey == "CHF")
    {
      format = "SFr.#'###.##";
    }

    // Croatian Kuna
    else if(_CurrencyKey == "HRK")
    {
      format = "#.###,##kn";
    }

    // Romania, New Leu
    else if(_CurrencyKey == "RON")
    {
      format = "#,###.##";
    }

    // Argentine Peso
    else if(_CurrencyKey == "ARS")
    {
      format = "#.###,##";
    }

    // Iceland Kroner
    else if(_CurrencyKey == "ISK")
    {
      format = "#.###,##kr.";
    }

    // New Taiwan Dollar
    else if(_CurrencyKey == "TWD")
    {
      format = "NT$#,###.##";
    }

    // Mexican Peso
    else if(_CurrencyKey == "MXN")
    {
      format = "$#,###.##";
    }

    // Malaysian Ringgit
    else if(_CurrencyKey == "MYR")
    {
      format = "RM#,###.##";
    }

    // Singapore Dollar
    else if(_CurrencyKey == "SGD")
    {
      format = "$#,###.##";
    } 

    // Thailand, Baht
    else if(_CurrencyKey == "THB")
    {
      format = "฿#,###.##";
    } 

    // Hong Kong Dollar
    else if(_CurrencyKey == "HKD")
    {
      format = "HK$#,###.##";
    } 

    // Georgia, Lari
    else if(_CurrencyKey == "GEL")
    {
      format = "#.###,##";
    } 

    // Burundi Franc
    else if(_CurrencyKey == "BIF")
    {
      format = "FBu#,###";
    } 

    // Franc de la Communaute fnanci
    else if(_CurrencyKey == "XAF")
    {
      format = "#.###,##";
    } 

    // Zambia Kwacha
    else if(_CurrencyKey == "ZMW")
    {
      format = "K#,###.##";
    } 

    // Armenian Dram
    else if(_CurrencyKey == "AMD")
    {
      format = "#,###.##";
    } 

    // Nigeria, Naira
    else if(_CurrencyKey == "NGN")
    {
      format = "#.###,##";
    } 

    // Venezuela Bolivares Fuertes
    else if(_CurrencyKey == "VEF")
    {
      format = "#.###,##";
    } 

    // South Korea, Won
    else if(_CurrencyKey == "KRW")
    {
      format = "₩#,###";
    } 

    // Peru, Nuevo Sol
    else if(_CurrencyKey == "PEN")
    {
      format = "S/.#,###.##";
    } 

    // Indonesia, Rupiah
    else if(_CurrencyKey == "IDR")
    {
      format = "#,###.##";
    } 

    // Philippine Peso
    else if(_CurrencyKey == "PHP")
    {
      format = "Php#,###.##";
    } 

    // Viet Nam, Dong
    else if(_CurrencyKey == "VND")
    {
      format = "#,###.##";
    } 

    // Colombian Peso
    else if(_CurrencyKey == "COP")
    {
      format = "$#.###,##";
    } 

    // Peso Uruguayo
    else if(_CurrencyKey == "UYU")
    {
      format = "#.###,##";
    }
    
    // default
    else
    {
      format = "$#,###.##";
    }

    eSERVER_DATA.CurrencyFormat = format;
  }

  /**
   * override url params in Game config
   */
  _orideGameConfig()
  {
    // set url local config params
    let data = getQueryParamValue(getGameConfigParam("urlLagTime"));
    this.m_LagTime = Math.max((data != null ? JSON.parse(data) : this.m_LagTime), 300);

    data = getQueryParamValue(getGameConfigParam("urlCurrency"));
    this._orideCurrencyFormat((data != null ? data : ""));

    data = getQueryParamValue(getGameConfigParam("urlRTP"));
    this.m_ReturnPercentage = (data != null && (data == 93 || data == 95 || data == 97) ? JSON.parse(data) : 93);
    eSERVER_DATA.RTP = this.m_ReturnPercentage.toString();
    
    data = getQueryParamValue(getGameConfigParam("urlWinRate"));
    this.m_WinTriggerRate = clamp((data != null ? JSON.parse(data) : this.m_WinTriggerRate), 0, 100);

    data = getQueryParamValue(getGameConfigParam("urlAntRate"));
    this.m_AntTriggerRate = clamp((data != null ? JSON.parse(data) : this.m_AntTriggerRate), 0, 100);

    data = getQueryParamValue(getGameConfigParam("urlWildRate"));
    this.m_WildRate = clamp((data != null ? JSON.parse(data) : this.m_WildRate), 0, 100);
  
    data = getQueryParamValue(getGameConfigParam("urlBonusRate"));
    this.m_BonusTriggerRate = clamp((data != null ? JSON.parse(data) : this.m_BonusTriggerRate), 0, 100);

    data = getQueryParamValue(getGameConfigParam("urlkoRate"));
    this.m_koTriggerRate = clamp((data != null ? JSON.parse(data) : this.m_koTriggerRate), 0, 100);

    data = getQueryParamValue(getGameConfigParam("urlkoMeter"));
    eSERVER_DATA.KoChances = clamp((data != null ? JSON.parse(data) : this.getDataEventValue("KoChances")), 0, 10);
    
    data = getQueryParamValue(getGameConfigParam("urlkoFill"));
    stGameConfig.koMeterFull = clamp((data != null ? JSON.parse(data) : 1), 1, 100);
    this.m_koMeter = this.getDataEventValue("KoChances") * getGameConfigParam("koMeterFull");

    data = getQueryParamValue(getGameConfigParam("urlautoKORate"));
    this.m_AutoKOTriggerRate = clamp((data != null ? JSON.parse(data) : this.m_AutoKOTriggerRate), 0, 100);

    data = getQueryParamValue(getGameConfigParam("urlKK"));
    this.m_KK = clamp((data != null ? JSON.parse(data) : this.m_KK), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlJJ"));
    this.m_JJ = clamp((data != null ? JSON.parse(data) : this.m_JJ), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlII"));
    this.m_II = clamp((data != null ? JSON.parse(data) : this.m_II), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlHH"));
    this.m_HH = clamp((data != null ? JSON.parse(data) : this.m_HH), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlGG"));
    this.m_GG = clamp((data != null ? JSON.parse(data) : this.m_GG), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlFF"));
    this.m_FF = clamp((data != null ? JSON.parse(data) : this.m_FF), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlEE"));
    this.m_EE = clamp((data != null ? JSON.parse(data) : this.m_EE), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlDD"));
    this.m_DD = clamp((data != null ? JSON.parse(data) : this.m_DD), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlCC"));
    this.m_CC = clamp((data != null ? JSON.parse(data) : this.m_CC), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlBB"));
    this.m_BB = clamp((data != null ? JSON.parse(data) : this.m_BB), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlAA"));
    this.m_AA = clamp((data != null ? JSON.parse(data) : this.m_AA), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlFBB"));
    this.m_FBB = clamp((data != null ? JSON.parse(data) : this.m_FBB), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlFCC"));
    this.m_FCC = clamp((data != null ? JSON.parse(data) : this.m_FCC), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlFDD"));
    this.m_FDD = clamp((data != null ? JSON.parse(data) : this.m_FDD), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlFEE"));
    this.m_FEE = clamp((data != null ? JSON.parse(data) : this.m_FEE), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlFFF"));
    this.m_FFF = clamp((data != null ? JSON.parse(data) : this.m_FFF), 0, 100);
    data = getQueryParamValue(getGameConfigParam("urlFGG"));
    this.m_FGG = clamp((data != null ? JSON.parse(data) : this.m_FGG), 0, 100);
  }

  /**
   * Random spin result simulation
   */
  _spinReset()
  {
    // reset flags
    this.m_AntOnFlag = false;
    this.m_SmashOnFlag = false;
    this.m_AutoKOFlag = false;
    eSERVER_DATA.EnableKoAlign = false;
    eSERVER_DATA.EnableKoCollect = false;
    this.m_BonusWithAutoKOFlag = false;

    // reset chances according to settings
    this.m_AutoKOFlag = rand(1, 100) > (100 - this.m_AutoKOTriggerRate) && this.getDataEventValue("GameState") != eGAME_STATE.kBONUSGAME;
    this.m_SmashOnFlag = rand(1, 100) > (100 - this.m_koTriggerRate) && !this.m_AutoKOFlag && this.getDataEventValue("GameState") != eGAME_STATE.kBONUSGAME;
    this.m_BonusOnFlag = rand(1, 100) > (100 - this.m_BonusTriggerRate) && this.getDataEventValue("GameState") != eGAME_STATE.kBONUSGAME && !this.m_SmashOnFlag;
    this.m_AntOnFlag = rand(1, 100) > (100 - this.m_AntTriggerRate) && !this.m_SmashOnFlag && !this.m_AutoKOFlag && !this.m_BonusOnFlag && this.getDataEventValue("GameState") != eGAME_STATE.kBONUSGAME;
    this.m_WinOnFlag = rand(1, 100) > (100 - this.m_WinTriggerRate);
    this.m_WildOnFlag = rand(1, 100) > (100 - this.m_WildRate);

    if(this.m_AutoKOFlag && this.m_BonusOnFlag)
    {
      this.m_AutoKOFlag = false;
      this.m_BonusOnFlag = false;

      this.m_BonusWithAutoKOFlag = true;
    }

    // reset spin result 
    eSERVER_DATA.SpinResult = [];
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {
      let reel = [];
      for(let j = 0; j < getGameConfigParam("smSlotReelConfig")[0] + getGameConfigParam("SymbolExtra"); j++)
      {
        reel.push(-1);
      }
      eSERVER_DATA.SpinResult.push(reel);
    }
    
    // reset ban win list 
    this.m_BanWinSymbolList = [];
    
    // reset available win lines
    this.m_AvailableLines = [];
    for(let i = 0; i < this.getDataEventValue("WinLineArray").length; i++)
    {
      this.m_AvailableLines.push(i);
    }

    // reset smash buffer
    eSERVER_DATA.KoSmashBuffer = [];
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {
      let reel = [];
      for(let j = 0; j < getGameConfigParam("KoSmashBuffer"); j++)
      {
        reel.push({ _id : this._getAvailableRandom(i, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), _available : true });
      }
      eSERVER_DATA.KoSmashBuffer.push(reel);
    }

    // reset ko metter 
    eSERVER_DATA.KoMeterBuffer = [];

    // Reset win result 
    eSERVER_DATA.WinResult = []; 

    // update bonus game
    if(this.getDataEventValue("GameState") != eGAME_STATE.kBONUSGAME)
    {
      eSERVER_DATA.BonusGameWinResult = { _winLine : [], _winAmount : 0, _showWinLine : false };
    }
    
    // Add anticipation to spin 
    if(this.m_AntOnFlag)
    {
      let consecutive = rand(0, 1);
      let ant = rand(0, getGameConfigParam("smSpecialSymbolConfig").length - 1); 
      let startX = rand(0, getGameConfigParam("smSlotReelConfig")[1] - getGameConfigParam("smSpecialSymbolConfig")[ant]._minToShow);
      let startY = rand(1, getGameConfigParam("smSlotReelConfig")[0] - 2);
 
      for(let i = 0; i < getGameConfigParam("smSpecialSymbolConfig")[ant]._minCoincidences - 1; i++)
      {
        let reelIndex = startX + i;
        let symbolIndex = startY;
        if(consecutive)
        {
          eSERVER_DATA.SpinResult[reelIndex][symbolIndex] = getGameConfigParam("smSpecialSymbolConfig")[ant]._symbolType;
        }
        else
        {
          symbolIndex = rand(1, getGameConfigParam("smSlotReelConfig")[0] - 2);
          eSERVER_DATA.SpinResult[reelIndex][symbolIndex] = getGameConfigParam("smSpecialSymbolConfig")[ant]._symbolType;
        }
        this._resetAvailableWinLines(reelIndex, symbolIndex);
      }
    }
  }

  /**
   * Random spin result simulation
   */
  _koMeterResult()
  {
    // Ko chances update
    if(this.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME)
    {
      this.m_koMeter = clamp(this.m_koMeter + 1, 0, 
                             getGameConfigParam("koMeter") * getGameConfigParam("koMeterFull"));
      
      eSERVER_DATA.KoChances = (this.m_koMeter / getGameConfigParam("koMeterFull")) | 0;
    }

    let current = new Number(this.m_koMeter);
    for(let i = 0; i < getGameConfigParam("koMeter"); i++)
    {
      if(current >= getGameConfigParam("koMeterFull"))
      {
        eSERVER_DATA.KoMeterBuffer.push({ _current : getGameConfigParam("koMeterFull") });
      }
      else if(current > 0)
      {
        eSERVER_DATA.KoMeterBuffer.push({ _current : current });
      }
      else
      {
        eSERVER_DATA.KoMeterBuffer.push({ _current : 0 });
      }

      current -= getGameConfigParam("koMeterFull");
    }
  }

  /**
   * Random spin result simulation
   */
  _koSmashResult()
  {
    // Include bonus chest
    if(this.m_SmashOnFlag)
    {
      // update flag
      eSERVER_DATA.EnableKoAlign = true;
      
      // set the ko settings
      let symbolType = getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType;
      let coincidences = 2;
      let reel = rand(0, getGameConfigParam("smSlotReelConfig")[1] - 1);
      let index = rand(0, getGameConfigParam("koChestMax") - 1);
      eSERVER_DATA.KoSmashBuffer[reel][index]._id = symbolType;

      // change the spine result
      let leftIndex = 1;
      let rightIndex = 1;
      for(let i = 0; i < coincidences; i++)
      {
        let left = false;
        let right = false;
        let reelIndex = -1;
        let symbolIndex = rand(0, getGameConfigParam("smSlotReelConfig")[0] - 1) + (getGameConfigParam("SymbolExtra") * 0.5);
        if(i % 2 == 0)
        {
          left = ((reel - leftIndex) >= 0);
          right = !left;
        }
        else
        {
          right = ((reel + rightIndex) < getGameConfigParam("smSlotReelConfig")[1]);
          left = !right;
        }

        if(left)
        {
          reelIndex = reel - leftIndex++;
        }
        else if(right)
        {
          reelIndex = reel + rightIndex++;
        }
        eSERVER_DATA.SpinResult[reelIndex][symbolIndex] = symbolType;
        this._resetAvailableWinLines(reelIndex, symbolIndex);
      }
    }
  }

  /**
   * Auto KO result simulation
   */
  _autoKOResult()
  {
    // Include bonus chest
    if(this.m_AutoKOFlag)
    {
      // update flags
      eSERVER_DATA.EnableAutoKo = true;
      
      // set the ko settings
      let symbolType = getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType;
      let coincidences = 2;
      let reel = rand(0, getGameConfigParam("smSlotReelConfig")[1] - 1);
      let index = getGameConfigParam("koChestMax") - 1; // Always 3 smash to get chest
      eSERVER_DATA.KoSmashBuffer[reel][index]._id = symbolType;

      // Set auto ko smashes array
      eSERVER_DATA.AutoKoBuffer = [
        {_reel : reel, _symbol : 2}, 
        {_reel : reel, _symbol : 2}, 
        {_reel : reel, _symbol : 2}, 
        {_reel : reel, _symbol : 2}
      ];

      // change the spin result
      let leftIndex = 1;
      let rightIndex = 1;
      for(let i = 0; i < coincidences; i++)
      {
        let left = false;
        let right = false;
        let reelIndex = -1;
        let symbolIndex = 1 + (getGameConfigParam("SymbolExtra") * 0.5);
        if(i % 2 == 0)
        {
          left = ((reel - leftIndex) >= 0);
          right = !left;
        }
        else
        {
          right = ((reel + rightIndex) < getGameConfigParam("smSlotReelConfig")[1]);
          left = !right;
        }

        if(left)
        {
          reelIndex = reel - leftIndex++;
        }
        else if(right)
        {
          reelIndex = reel + rightIndex++;
        }
        eSERVER_DATA.SpinResult[reelIndex][symbolIndex] = symbolType;
        this._resetAvailableWinLines(reelIndex, symbolIndex);
      }
    }
  }
   
  /**
   * Bonus with auto KO simulation
   */
  _bonusWithAutoKOResult()
  {
    // Include bonus chest
    if(this.m_BonusWithAutoKOFlag)
    {
      // update flags
      eSERVER_DATA.EnableAutoKo = false;
      eSERVER_DATA.EnableKoCollect = true;
      
      // set the ko settings
      let symbolType = getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType;
      let coincidences = 3;
      let reel = 3;
      let index = getGameConfigParam("koChestMax") - 1; // Always 3 smash to get chest
      eSERVER_DATA.KoSmashBuffer[reel][index]._id = symbolType; // smash symbol

      // Set auto ko smashes array
      eSERVER_DATA.AutoKoBuffer = [
        {_reel : reel, _symbol : 2}, 
        {_reel : reel, _symbol : 2}, 
        {_reel : reel, _symbol : 2}, 
        {_reel : reel, _symbol : 2}
      ];
                      
      // Set bonus win line
      let symbolIndex = 1 + (getGameConfigParam("SymbolExtra") * 0.5);
      eSERVER_DATA.BonusGameWinResult = { _winLine : [], _winAmount : 0, _showWinLine : false };
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false });
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false });
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false });
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false });
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false }); 
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false }); 

      // change the spin result
      let leftIndex = 1;
      for(let i = 0; i < coincidences; i++)
      {
        let reelIndex = -1;
        reelIndex = reel - leftIndex++;
        eSERVER_DATA.SpinResult[reelIndex][symbolIndex] = symbolType;
        eSERVER_DATA.BonusGameWinResult._winLine[reelIndex]._visible = true;
        this._resetAvailableWinLines(reelIndex, symbolIndex);
      }

      // Create offer
      if(this.getDataEventValue("KoChances") >= this.getDataEventValue("AutoKoBuffer").length)
      {
        this._createBonusOffer(4); // 3 chests + 1 more of autoko
      }
      else
      {
        this._createBonusOffer(3);
      }
    }
  }

  /**
   * Update bonus game status
   */
  _bonusResult()
  {
    // Bonus game enter
    if(this.m_BonusOnFlag)
    {
      // update flag
      eSERVER_DATA.EnableKoCollect = true;

      // Set bonus win line
      let symbolIndex = rand(0, getGameConfigParam("smSlotReelConfig")[0] - 1) + (getGameConfigParam("SymbolExtra") * 0.5);

      eSERVER_DATA.BonusGameWinResult = { _winLine : [], _winAmount : 0, _showWinLine : false };
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false });
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false });
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false });
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false });
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false }); 
      eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : symbolIndex, _visible : false }); 

      // update reel result
      let box = rand(3, getGameConfigParam("smSlotReelConfig")[1]);
      let reel = rand(0, getGameConfigParam("smSlotReelConfig")[1] - box);
      let symbolType = getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType;
      for(let i = reel; i < reel + box; i++)
      {
        eSERVER_DATA.SpinResult[i][symbolIndex] = symbolType;
        eSERVER_DATA.BonusGameWinResult._winLine[i]._visible = true;

        this._resetAvailableWinLines(i, symbolIndex);
      }
      this._createBonusOffer(box);
    }
  }

  /**
   * Random win result simulation
   */
  _winResult()
  {
    // include win lines
    if(this.m_WinOnFlag)
    {
      // set total win for the current bet
      eSERVER_DATA.TotalWin = (rand(1, getGameConfigParam("trgMega")) * this.getDataEventValue("Bet") * (this.m_ReturnPercentage / 100)) | 0;
      let win = this.getDataEventValue("TotalWin");
      let rate = 99;

      // How many win lines to show (0 - 5)
      let lines = rand(1, this.m_AvailableLines.length);

      // Info for all lines
      for(let i = 0; i < lines; i++)
      {
        // no more available win lines
        if(this.m_AvailableLines.length == 0)
        {
          lines = i - 1;
          break;
        }

        let index = rand(0, this.m_AvailableLines.length - 1);
        let winLine = this.m_AvailableLines[index];
        this.m_AvailableLines.splice(index, 1);
        let winSymbol = this._getAvailableRandom(null, null, this.m_BanWinSymbolList);
        let winCoincidences = rand(2, getGameConfigParam("smSlotReelConfig")[1] - 1);
        let winResult = { _winLine : [], _winAmount : 0, _showWinLine : true };
        let wildIndex = rand(0, winCoincidences);
        this.m_BanWinSymbolList.push(winSymbol);

        // Info for each line
        for(let j = 0; j < getGameConfigParam("smSlotReelConfig")[1]; j++)
        {
          let winReelObj = { _index : this.getDataEventValue("WinLineArray")[winLine][j], _visible : false };

          // change the spin result to put the fake win line...
          if(j <= winCoincidences)
          {
            eSERVER_DATA.SpinResult[j][winReelObj._index] = winSymbol;
            winReelObj._visible = true;
          }
          else
          {
            eSERVER_DATA.SpinResult[j][winReelObj._index] = -1;
          }
          this._resetAvailableWinLines(j, winReelObj._index);
          winResult._winLine.push(winReelObj);
        }
        let lineRate = rand(1, rate / lines);
        winResult._winAmount = ((lineRate * this.getDataEventValue("TotalWin")) / 100) | 0;

        // Update total win
        win -= winResult._winAmount;
        rate -= lineRate;

        // Push info per win line
        eSERVER_DATA.WinResult.push(winResult);

        // add wild symbol
        if(this.m_WildOnFlag)
        {
          eSERVER_DATA.SpinResult[wildIndex][winResult._winLine[wildIndex]._index] = 11;
        }
      }
      eSERVER_DATA.WinResult[rand(0, lines - 1)]._winAmount += win;

      // Sort win lines
      eSERVER_DATA.WinResult.sort(function(a, b){ return b._winAmount - a._winAmount; });
    }
    
    // Bonus game win update
    if(this.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME)
    {
      // for free spins
      if(this.getDataEventValue("BonusGame")._freeSpin && this.getDataEventValue("BonusGame")._active)
      {
        eSERVER_DATA.BonusGame._freeSpin._sumWinnings += this.getDataEventValue("TotalWin");
        eSERVER_DATA.BonusGame._sumWinnings += this.getDataEventValue("TotalWin");

        if(this.getDataEventValue("BonusGame")._freeSpin._gamesPlayed >= this.getDataEventValue("BonusGame")._freeSpin._gamesAwarded)
        {
          eSERVER_DATA.BonusGame._complete = true;
          eSERVER_DATA.BonusGame._active = false;
        }
      }
    }
  }

  /**
   * Update autoplay status
   */
  _autoPlayResult()
  {
    // Autoplay update if enable
    if(this.getDataEventValue("EnableAutoplay"))
    {
      if(!this.getDataEventValue("PauseAutoplay"))
      {
        this.m_AutoplayLoss += this.getDataEventValue("TotalWin");
        this.m_AutoplayWin -= this.getDataEventValue("TotalWin");
      }
      else if(this.getDataEventValue("GameState") == eGAME_STATE.kBONUSGAME)
      {
        this.m_AutoplayLoss += this.getDataEventValue("TotalWin");
        this.m_AutoplayWin -= this.getDataEventValue("TotalWin");
      }
      
      if(this.getDataEventValue("PauseAutoplay"))
      {
        return;
      }

      // Stop because a possible ko apear
      if(this.m_SmashOnFlag)
      {
        eSERVER_DATA.PauseAutoplay = true;
      }
      
      // Game complete
      if(this.getDataEventValue("AutoplayData")._gamesPlayed >= this.getDataEventValue("AutoplayData")._gamesAwarded)
      {
        eSERVER_DATA.EnableAutoplay = false;
      }

      // Any Win limit reach
      else if(this.getDataEventValue("EnableAnyWin") && this.getDataEventValue("TotalWin") > 0)
      {
        eSERVER_DATA.PauseAutoplay = true;
        window.stGameCtr.setPopUpToShow("EnableAnyWin = true", getText("okID"));
      }

      // single Win limit reach
      else if(this.getDataEventValue("EnableSingleWinLimit") && this.getDataEventValue("TotalWin") >= this.m_AutoplaySingleWin)
      {
        eSERVER_DATA.PauseAutoplay = true;
        window.stGameCtr.setPopUpToShow("EnableSingleWinLimit = true", getText("okID"));
      }

      // Loss limit reach
      else if(this.getDataEventValue("EnableLossLimit") && this.m_AutoplayLoss <= 0)
      {
        eSERVER_DATA.PauseAutoplay = true;
        window.stGameCtr.setPopUpToShow("EnableLossLimit = true", getText("okID"));
      }

      // Win limit reach
      else if(this.getDataEventValue("EnableWinLimit") && this.m_AutoplayWin <= 0)
      {
        eSERVER_DATA.PauseAutoplay = true;
        window.stGameCtr.setPopUpToShow("EnableWinLimit = true", getText("okID"));
      }
    }
  }

  /**
   * Random spin result simulation
   */
  _spinResult()
  {
    // reset spin result 
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {
      let reel = this.getDataEventValue("SpinResult")[i];
      for(let j = 0; j < getGameConfigParam("smSlotReelConfig")[0] + getGameConfigParam("SymbolExtra"); j++)
      {
        if(reel[j] == -1)
        {
          if(this.m_BanWinSymbolList.length == eSERVER_DATA.SymbolArray.length)
          {
            this.m_BanWinSymbolList = [];
          }
          let symbol = this._getAvailableRandom(i, null, this.m_BanWinSymbolList);
          this.m_BanWinSymbolList.push(symbol);
          reel[j] = symbol;
        }
      }
    }
  }

  /************************************************************************/
  /* FAKE SIMULATE SERVER RESPONSES                                       */
  /************************************************************************/
  /**
   * LAG SIMULATOR :D
   * 
   * @param {Function} _Callback 
   */
  _lagSimulation(_Callback)
  {
    setTimeout(function()
    {
      _Callback();
    }, Math.max(Math.floor(Math.random() * this.m_LagTime), 1));
  }

  /**
   * Refresh callback simulation
   */
  _onRefreshSimulation()
  {
    // -------------------------------URL SETTINGS---------------------------------------------

    this._orideGameConfig();

    // -------------------------------HARDCODED SETTINGS---------------------------------------

    // buffer length
    stGameConfig.KoSmashBuffer = 10;

    // spin control enable
    eSERVER_DATA.AvailableSpin = true;

    // Win line template 4x5
    eSERVER_DATA.WinLineArray = [[1,1,1,1,1,1], [2,2,2,2,2,2], [3,3,3,3,3,3], [4,4,4,4,4,4], [1,2,3,3,2,1],
                                 [2,3,4,4,3,2], [3,2,1,1,2,3], [4,3,2,2,3,4], [2,1,2,1,2,1], [3,2,3,2,3,2], 
                                 [4,3,4,3,4,3], [1,2,1,2,1,2], [2,3,2,3,2,3], [3,4,3,4,3,4], [1,1,2,2,3,3],
                                 [2,2,3,3,4,4], [4,4,3,3,2,2], [3,3,2,2,1,1], [2,2,1,1,2,2], [3,3,4,4,3,3],
                                 [1,2,2,2,2,1], [2,3,3,3,3,2], [3,4,4,4,4,3], [2,1,1,1,1,2], [3,2,2,2,2,3],
                                 [4,3,3,3,3,4], [1,3,1,3,1,3], [2,4,2,4,2,4], [3,1,3,1,3,1], [4,2,4,2,4,2],
                                 [1,1,3,3,1,1], [2,2,4,4,2,2], [3,3,1,1,3,3], [4,4,2,2,4,4], [2,1,3,2,4,3],
                                 [3,4,2,3,1,2], [1,3,2,2,3,1], [2,4,3,3,4,2], [3,1,2,2,1,3], [4,2,3,3,2,4],
                                 [1,4,1,4,1,4], [4,1,4,1,4,1], [1,3,3,2,2,4], [4,2,2,3,3,1], [3,2,1,4,3,2],
                                 [4,3,2,3,2,1], [2,3,4,1,2,3], [1,2,3,2,3,4], [2,1,2,3,4,3], [3,4,3,2,1,2]];

    // default symbol allowed
    eSERVER_DATA.SymbolArray = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

    // Autoplay enable flag
    eSERVER_DATA.EnableAutoplay = false;
  
    // Autoplay pause flag
    eSERVER_DATA.PauseAutoplay = false;
  
    // Autoplay chances
    eSERVER_DATA.AutoplayArray = [10, 20, 30, 50, 60, 70, 80, 100];

    // Single win limit flag
    eSERVER_DATA.EnableSingleWinLimit = false;
  
    // Single win limit amounts
    eSERVER_DATA.SingleWinLimitArray = [0, 1, 2, 5, 10, 20, 50, 100];

    // Current single win limit
    eSERVER_DATA.SingleWinLimit = this.getDataEventValue("SingleWinLimitArray")[0];

    // Loss limit flag
    eSERVER_DATA.EnableLossLimit = false;
  
    // Loss limit amounts
    eSERVER_DATA.LossLimitArray = [1, 2, 5, 10, 20, 50, 100];

    // Current loss limit
    eSERVER_DATA.LossLimit = this.getDataEventValue("LossLimitArray")[0];

    // Win limit flag
    eSERVER_DATA.EnableWinLimit = false;
  
    // Loss limit amounts
    eSERVER_DATA.WinLimitArray = [0, 1, 2, 5, 10, 20, 50, 100];

    // Current Win limit amount
    eSERVER_DATA.WinLimit = this.getDataEventValue("WinLimitArray")[0];

    // Any win flag
    eSERVER_DATA.EnableAnyWin = false;

    // Music Mute
    eSERVER_DATA.MuteMusic = false;

    // Music volume
    eSERVER_DATA.VolumeMusic = 0.75;

    // sound FX Mute
    eSERVER_DATA.MuteSoundFX = false;
  
    // sound FX volume
    eSERVER_DATA.VolumeSoundFX = 0.75;

    // Quick spin Enable
    eSERVER_DATA.EnableQuickSpin = false;

    // Paytable info
    eSERVER_DATA.PayTableArray = [];
    let payObj = { _symbolType: 0, _info: [{ _coincidence: 3, _pay: 35 },
                                           { _coincidence: 4, _pay: 60 },
                                           { _coincidence: 5, _pay: 100 }, 
                                           { _coincidence: 6, _pay: 150 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 1, _info: [{ _coincidence: 3, _pay: 35 },
                                       { _coincidence: 4, _pay: 60 },
                                       { _coincidence: 5, _pay: 100 }, 
                                       { _coincidence: 6, _pay: 150 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 2, _info: [{ _coincidence: 3, _pay: 35 },
                                       { _coincidence: 4, _pay: 60 },
                                       { _coincidence: 5, _pay: 100 }, 
                                       { _coincidence: 6, _pay: 150 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 3, _info: [{ _coincidence: 3, _pay: 35 },
                                       { _coincidence: 4, _pay: 60 },
                                       { _coincidence: 5, _pay: 100 }, 
                                       { _coincidence: 6, _pay: 150 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 4, _info: [{ _coincidence: 3, _pay: 45 },
                                       { _coincidence: 4, _pay: 80 },
                                       { _coincidence: 5, _pay: 150 }, 
                                       { _coincidence: 6, _pay: 400 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 5, _info: [{ _coincidence: 3, _pay: 50 },
                                       { _coincidence: 4, _pay: 100 },
                                       { _coincidence: 5, _pay: 200 }, 
                                       { _coincidence: 6, _pay: 500 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 6, _info: [{ _coincidence: 3, _pay: 60 },
                                       { _coincidence: 4, _pay: 120 },
                                       { _coincidence: 5, _pay: 300 }, 
                                       { _coincidence: 6, _pay: 600 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 7, _info: [{ _coincidence: 3, _pay: 70 },
                                       { _coincidence: 4, _pay: 150 },
                                       { _coincidence: 5, _pay: 400 }, 
                                       { _coincidence: 6, _pay: 700 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 8, _info: [{ _coincidence: 3, _pay: 80 },
                                       { _coincidence: 4, _pay: 200 },
                                       { _coincidence: 5, _pay: 500 }, 
                                       { _coincidence: 6, _pay: 800 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 9, _info: [{ _coincidence: 3, _pay: 100 },
                                       { _coincidence: 4, _pay: 300 },
                                       { _coincidence: 5, _pay: 700 }, 
                                       { _coincidence: 6, _pay: 1000 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 10, _info: [{ _coincidence: 3, _pay: 200 },
                                        { _coincidence: 4, _pay: 500 },
                                        { _coincidence: 5, _pay: 1000 }, 
                                        { _coincidence: 6, _pay: 2000 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 13, _info: [{ _coincidence: 3, _pay: 50 },
                                        { _coincidence: 4, _pay: 100 },
                                        { _coincidence: 5, _pay: 200 }, 
                                        { _coincidence: 6, _pay: 500 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 14, _info: [{ _coincidence: 3, _pay: 60 },
                                        { _coincidence: 4, _pay: 120 },
                                        { _coincidence: 5, _pay: 300 }, 
                                        { _coincidence: 6, _pay: 600 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 15, _info: [{ _coincidence: 3, _pay: 70 },
                                        { _coincidence: 4, _pay: 150 },
                                        { _coincidence: 5, _pay: 400 }, 
                                        { _coincidence: 6, _pay: 700 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 16, _info: [{ _coincidence: 3, _pay: 80 },
                                        { _coincidence: 4, _pay: 200 },
                                        { _coincidence: 5, _pay: 500 }, 
                                        { _coincidence: 6, _pay: 800 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 17, _info: [{ _coincidence: 3, _pay: 100 },
                                        { _coincidence: 4, _pay: 300 },
                                        { _coincidence: 5, _pay: 700 }, 
                                        { _coincidence: 6, _pay: 1000 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    payObj = { _symbolType: 18, _info: [{ _coincidence: 3, _pay: 200 },
                                        { _coincidence: 4, _pay: 500 },
                                        { _coincidence: 5, _pay: 1000 }, 
                                        { _coincidence: 6, _pay: 2000 }] };
    eSERVER_DATA.PayTableArray.push(payObj);

    eSERVER_DATA.BonusGame = { 
      _id: "",  
      _resume: false,
      _complete: false,
      _active: false,
      _sumWinnings: 0
    };

    // -------------------------------$$$$$$$$$ SETTINGS---------------------------------------

    // Available bet array
    eSERVER_DATA.BetArray = [floatToInt("0.1"), floatToInt("0.2"), floatToInt("0.5"), floatToInt("0.7"), floatToInt("1.0"),
                             floatToInt("1.5"), floatToInt("2.0"), floatToInt("2.5"), floatToInt("5.0"), floatToInt("7.5")];

    // Bet amount
    eSERVER_DATA.Bet = this.getDataEventValue("BetArray")[3];

    // Bet amount
    eSERVER_DATA.SpinBet = this.getDataEventValue("Bet");

    // Balance
    eSERVER_DATA.Balance = floatToInt("10000.00");

    // -------------------------------GAME SETTINGS--------------------------------------------    

    // current game state
    eSERVER_DATA.GameState = eGAME_STATE.kBASEGAME;

    // current session ID
    eSERVER_DATA.GroupID = "V07041997-R13071992-L17031990";

    // -------------------------------JURISDICTION SETTINGS--------------------------------

    // Set jurisdiction settings
    this._getJurisdictionSettings(false);

    // -------------------------------SIMULATION-----------------------------------------------

    // Reset all the Simulating var 
    this._spinReset();

    // ko result in last session
    this._koMeterResult();

    // ko result in last session
    this._koSmashResult();

    // Win result 
    this._winResult();

    // set the spin result
    this._spinResult();

    // -------------------------------END SETTINGS--------------------------------

    // update from server
    eSERVER_DATA.RefreshFlag = true;
  }

  /**
   * Response callback simulation
   */
  _onResponseSimulation()
  {
    // Spin result 
    this._spinReset();

    // ko result 
    this._koMeterResult();

    // auto ko result
    this._autoKOResult();

    // ko smash buffer result
    this._koSmashResult();

    // bonus result
    this._bonusResult();

    // bonus with KO result
    this._bonusWithAutoKOResult();

    // Win result 
    this._winResult();

    // autoplay status
    this._autoPlayResult();

    // set the spin result
    this._spinResult();

    // update new balance
    eSERVER_DATA.Balance += eSERVER_DATA.TotalWin

    // server data update
    this._updateEventSignal("SpinResult");
    this._updateEventSignal("KoChances");
    this._updateEventSignal("KoMeterBuffer");
    this._updateEventSignal("KoSmashBuffer");
    this._updateEventSignal("EnableAutoKo");
    this._updateEventSignal("EnableKoAlign");
    this._updateEventSignal("EnableKoCollect");
    this._updateEventSignal("WinResult");
    this._updateEventSignal("TotalWin");
    this._updateEventSignal("BonusGame");
    this._updateEventSignal("BonusGameWinResult");
    this._updateEventSignal("EnableAutoplay");
    this._updateEventSignal("PauseAutoplay");
    this._updateEventSignal("AutoplayData");
    this._updateEventSignal("Balance");
  }

  /**
   * Autoplay start Response
   */
  _autoplayStartSimulation()
  {
    // Autoplay fake loss counter
    this.m_AutoplayLoss = this.getDataEventValue("LossLimit") * this.getDataEventValue("Bet");

    // Autoplay fake Win counter
    this.m_AutoplayWin = this.getDataEventValue("WinLimit") * this.getDataEventValue("Bet");

    // Autoplay fake single Win counter
    this.m_AutoplaySingleWin = this.getDataEventValue("SingleWinLimit") * this.getDataEventValue("Bet");

    // send spin signal
    this.startSpinSignal();
  }

  /**
   * Autoplay start Response
   */
  _autoplayContinueSimulation()
  {
    eSERVER_DATA.EnableAutoplay = true;
    eSERVER_DATA.PauseAutoplay = false;

    // server data update
    this._updateEventSignal("EnableAutoplay");
    this._updateEventSignal("PauseAutoplay");
    this._autoplayStartSimulation();
  }

  /**
   * start bonus game simulation
   */
  _bonusStartSimulation()
  {
    // update flags
    eSERVER_DATA.EnableKoAlign = false;
    eSERVER_DATA.EnableKoCollect = false;

    // update bonus data
    eSERVER_DATA.BonusGame._resume = false;
    eSERVER_DATA.BonusGame._complete = false;
    eSERVER_DATA.BonusGame._active = true;
    if(this.getDataEventValue("BonusGame")._id == eBONUS_KEYS.kLOOT_BOX)
    {
      let complete = false;
      if(this.getDataEventValue("BonusGame")._loot)
      {
        complete = true;
        eSERVER_DATA.BonusGame._loot._sumWinnings = parseInt(rand(1, getGameConfigParam("trgMega")) * this.getDataEventValue("Bet") * (this.m_ReturnPercentage / 100));
        eSERVER_DATA.BonusGame._sumWinnings += this.getDataEventValue("BonusGame")._loot._sumWinnings;
        eSERVER_DATA.Balance += this.getDataEventValue("BonusGame")._loot._sumWinnings;
        this._updateEventSignal("Balance");
      }
      
      if(this.getDataEventValue("BonusGame")._freeSpin)
      {
        complete = false;
        eSERVER_DATA.SymbolArray = [0,1,2,3,4,13,14,15,16,17,18];
      }
      eSERVER_DATA.BonusGame._complete = complete;
    }

    // Calculate the smash result for each reel
    eSERVER_DATA.KoSmashBuffer = [];
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {
      let reel = [];
      for(let j = 0; j < getGameConfigParam("KoSmashBuffer"); j++)
      {
        reel.push({ _id : this._getAvailableRandom(i, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), 
                    _available : true });
      }
      eSERVER_DATA.KoSmashBuffer.push(reel);
    }

    // server data update 
    this._updateEventSignal("SymbolArray");  
    this._updateEventSignal("BonusGame");  
    this._updateEventSignal("KoSmashBuffer");  
    this._updateEventSignal("EnableKoAlign");  
    this._updateEventSignal("EnableKoCollect");  
  }

  /**
   * end bonus game simulation
   */
  _bonusEndSimulation()
  {
    // update available symbol
    eSERVER_DATA.SymbolArray = [0,1,2,3,4,5,6,7,8,9,10,11,12];
    
    // check the autoplay again to send msj
    this._autoPlayResult();

    // update last to last game state
    eSERVER_DATA.GameState = eGAME_STATE.kBASEGAME;

    // server data update
    this._updateEventSignal("SymbolArray");  
    this._updateEventSignal("GameState");
  }

  /**
   * ko game simulation
   */
  _koGameSimulation()
  {
    // check available chances
    if(this.m_koMeter < getGameConfigParam("koMeterFull"))
    {
      window.stGameCtr.setPopUpToShow("Local server test message : No KO chances left", getText("okID"));

      return;
    }

    // Flag to prevent spin when the smash response don't arrive yet
    eSERVER_DATA.SmashRequestActive = true;

    this.m_koMeter -= getGameConfigParam("koMeterFull");
    eSERVER_DATA.KoChances--;
    eSERVER_DATA.KoMeterBuffer = [];
    this._koMeterResult();
    
    // reset ko result 
    eSERVER_DATA.KoResult = this.getDataEventValue("SpinResult");

    // get the new symbol in buffer
    let newSymbol;
    if(this.getDataEventValue("KoSmashBuffer"))
    {
      for(let i = 0; i < this.getDataEventValue("KoSmashBuffer")[this.getDataEventValue("KoGameData")._reel].length; i++)
      {
        if(this.getDataEventValue("KoSmashBuffer")[this.getDataEventValue("KoGameData")._reel][i]._available)
        {
          eSERVER_DATA.KoSmashBuffer[this.getDataEventValue("KoGameData")._reel][i]._available = false;
          newSymbol = this.getDataEventValue("KoSmashBuffer")[this.getDataEventValue("KoGameData")._reel][i]._id;
  
          break;
        }
      }
    }
    else
    {
      newSymbol = this._getAvailableRandom(0, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
    
    // update ko result
    let oldReel = this.getDataEventValue("KoResult")[this.getDataEventValue("KoGameData")._reel];
    oldReel.splice(this.getDataEventValue("KoGameData")._symbol, 1);
    let newReel = [];
    for(let i = 0; i < getGameConfigParam("SymbolExtra") * 0.5; i++)
    {
      newReel.push(this._getAvailableRandom(this.getDataEventValue("KoGameData")._reel));
    }
    newReel.push(newSymbol);
    for(let i = 1; i < getGameConfigParam("smSlotReelConfig")[0] + (getGameConfigParam("SymbolExtra") * 0.5); i++)
    {
      newReel.push(oldReel[i]);
    }
    eSERVER_DATA.KoResult[this.getDataEventValue("KoGameData")._reel] = newReel;

    // check if we have at least 3 in line
    for(let j = 0; j < getGameConfigParam("smSlotReelConfig")[0] + 
        getGameConfigParam("SymbolExtra"); j++)
    {
      let coincidences = 0;
      let block = false;
      let symbolType = getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType;
      eSERVER_DATA.BonusGameWinResult = { _winLine : [], _winAmount : 0, _showWinLine : false };

      for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
      {
        if(this.getDataEventValue("KoResult")[i][j] == symbolType && !block)
        {
          coincidences++;
          eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : j, _visible : true });
        }
        else
        {
          if(coincidences < 3)
          {
            coincidences = 0;
            for(let k = 0; k < eSERVER_DATA.BonusGameWinResult._winLine.length; k++)
            {
              eSERVER_DATA.BonusGameWinResult._winLine[k]._visible = false;
            }
          }
          else
          {
            block = true;
          }
          eSERVER_DATA.BonusGameWinResult._winLine.push({ _index : j, _visible : false });
        }
      }

      if(coincidences >= 3 && this.getDataEventValue("KoSmashBuffer"))
      {
        this._createBonusOffer(coincidences);
        eSERVER_DATA.EnableKoCollect = true;

        break;
      }

      eSERVER_DATA.BonusGame = { 
        _id: "",  
        _resume: false,
        _complete: false,
        _active: false,
        _sumWinnings: 0
      };
      eSERVER_DATA.BonusGameWinResult = { _winLine : [], _winAmount : 0, _showWinLine : false };
    }
    
    // server data update
    this._updateEventSignal("KoChances");
    this._updateEventSignal("KoMeterBuffer");
    this._updateEventSignal("KoSmashBuffer");
    this._updateEventSignal("KoGameData");
    this._updateEventSignal("KoResult");
    this._updateEventSignal("EnableKoCollect");
    this._updateEventSignal("BonusGame");
    this._updateEventSignal("BonusGameWinResult");

    // Reset flag once all the smash data is ready
    eSERVER_DATA.SmashRequestActive = false;
  }

  /**
   * complete ko game
   */
  _koGameCompleteSimulation()
  {
    // update last to last game state
    eSERVER_DATA.GameState = eGAME_STATE.kBASEGAME;

    // server data update
    this._updateEventSignal("GameState");
  }

  /**
   * complete free games simulation
   */
  _getGameHistorySimulation()
  {
    // game history ID
    this._updateEventSignal("GameHistory");
  }
  
  /************************************************************************/
  /* Update Signal functions                                              */
  /************************************************************************/
  /**
   * send start spin signal
   */
  startSpinSignal()
  {
    // Call the base fn
    if(super.startSpinSignal())
    {
      if(this.getDataEventValue("GameState") == eGAME_STATE.kBASEGAME)
      {
        // Autoplay fake loss counter
        this.m_AutoplayLoss -= this.getDataEventValue("Bet");

        // Autoplay fake win counter
        this.m_AutoplayWin += this.getDataEventValue("Bet");
      }

      // Simulate server response 
      this._lagSimulation(this._onResponseSimulation.bind(this));
    }
  }

  /**
   * send start autoplay signal
   * 
   * @param {number} _Number
   */
  startAutoplaySignal(_Number)
  { 
    // Call the base fn
    super.startAutoplaySignal(_Number);

    // Simulate server response 
    this._lagSimulation(this._autoplayStartSimulation.bind(this));
  }

  /**
   * send start autoplay signal
   */
  continueAutoplaySignal()
  {
    // Call the base fn
    super.continueAutoplaySignal();

    // Simulate server response 
    this._lagSimulation(this._autoplayContinueSimulation.bind(this));
  }

  /**
   * Start a ko game session
   * 
   * @param {Number} _Reel
   * @param {Number} _Symbol
   */
  koGameStart(_Reel, _Symbol)
  {
    // Call the base fn
    super.koGameStart(_Reel, _Symbol);

    // Simulate server response 
    this._lagSimulation(this._koGameSimulation.bind(this));
  }

  /**
   * Complete KO game
   */
  koGameFinish()
  {
    // Simulate server response 
    if(this.getDataEventValue("KoGameData")._reel != null && this.getDataEventValue("KoGameData")._symbol != null)
    { 
      this._lagSimulation(this._koGameCompleteSimulation.bind(this));
      
      // Call the base fn
      super.koGameFinish();
    }
  }

  /**
   * Play offer from available offers list
   */
  bonusGameOfferStart()
  {
    // Call the base fn
    super.bonusGameOfferStart();

    // Simulate server response 
    this._lagSimulation(this._bonusStartSimulation.bind(this));
  }

  /**
   * Complete offer available
   */
  bonusGameOfferFinish()
  {
    super.bonusGameOfferFinish();
    
    // Simulate server response 
    this._lagSimulation(this._bonusEndSimulation.bind(this));
  }

  /**
   * Req the last 100 game history entraces from server
   */
  getGameHistory()
  {
    // Call the base fn
    super.getGameHistory();

    // Simulate server response 
    this._getGameHistorySimulation();
  }
}
