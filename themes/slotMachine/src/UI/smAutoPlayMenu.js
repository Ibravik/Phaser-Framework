
import Phaser from "phaser";
import smUI from "../system/smUI";

/**
 * @classdesc
 * Game"s auto play menu.
 *  
 * @class stAutoPlayMenu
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

    /**
     * Single win limit index
     *
     * @name m_SingleWinIndex
     * @type {Number}
     */
    this.m_SingleWinIndex = undefined;

    /**
     * Loss limit index
     *
     * @name m_LossIndex
     * @type {Number}
     */
    this.m_LossIndex = undefined;
    
    /**
     * The bet to multiply the loss limit
     *
     * @name m_Bet
     * @type {Number}
     */
    this.m_Bet = undefined;

    /**
     * Win limit index
     *
     * @name m_WinIndex
     * @type {Number}
     */
    this.m_WinIndex = undefined;

    /**
     * Cash decreased text anim boolean
     * 
     * @name m_CashDecreasedTextAnimOn
     * @type {Boolean}
     */
    this.m_CashDecreasedTextAnimOn = false

    // -------------------------------SERVER DATA-------------------------------

    /**
     * Autoplay chances allowed in server
     *
     * @name m_AvailableAutoplay
     * @type {Array}
     */
    this.m_AvailableAutoplay = [];

    /**
     * Single win limit amounts allowed in server 
     *
     * @name m_AvailableSingleWinLimit
     * @type {Array}
     */
    this.m_AvailableSingleWinLimit = [];

    /**
     * Loss limit amounts allowed in server
     *
     * @name m_AvailableLossLimit
     * @type {Array}
     */
    this.m_AvailableLossLimit = [];

    /**
     * Win limit amounts allowed in server
     *
     * @name m_AvailableWinLimit
     * @type {Array}
     */
    this.m_AvailableWinLimit = [];

    /**
     * Auto play spins enable flag
     * 
     * @name m_AutoPlaySpinsEnableFlag
     * @type {Boolean}
     */
    this.m_AutoPlaySpinsEnableFlag = true;
  }

  /************************************************************************/
	/* Public class fn                                                      */
	/************************************************************************/
  /**
   * Auto play menu init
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

    // turn on bg event handler
    this.setBgEnable(true);
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update the current selected bet amount
    window.stGameCtr.__subDataUpdate("Bet", 
                                     this._setBet.bind(this));

    // Update available autoplay chances data
    window.stGameCtr.__subDataUpdate("Jurisdiction", 
                                     this._setJurisdiction.bind(this));

    // Update available autoplay chances data
    window.stGameCtr.__subDataUpdate("AutoplayArray", 
                                     this._setAvailableAutoplay.bind(this));

    // Update single win limit enable data
    window.stGameCtr.__subDataUpdate("EnableSingleWinLimit", 
                                     this._setSingleWinFlag.bind(this));

    // Update available autoplay chances data
    window.stGameCtr.__subDataUpdate("SingleWinLimitArray", 
                                     this._setAvailableSingleWinLimit.bind(this));

    // Update single win limit amounts
    window.stGameCtr.__subDataUpdate("SingleWinLimit", 
                                     this._setSingleWinLimit.bind(this));

    // Update loss limit enable data
    window.stGameCtr.__subDataUpdate("EnableLossLimit", 
                                     this._setLossLimitFlag.bind(this));

    // Update available autoplay chances data
    window.stGameCtr.__subDataUpdate("LossLimitArray", 
                                     this._setAvailableLossLimit.bind(this));

    // Update single win limit amounts
    window.stGameCtr.__subDataUpdate("LossLimit", 
                                     this._setLossLimit.bind(this));
    
    // Update win limit enable data
    window.stGameCtr.__subDataUpdate("EnableWinLimit", 
                                     this._setWinLimitFlag.bind(this));

    // Update available autoplay chances data
    window.stGameCtr.__subDataUpdate("WinLimitArray", 
                                     this._setAvailableWinLimit.bind(this));

    // Update single win limit amounts
    window.stGameCtr.__subDataUpdate("WinLimit", 
                                     this._setWinLimit.bind(this));

    // Update any win enable data
    window.stGameCtr.__subDataUpdate("EnableAnyWin", 
                                     this._setAnyWinFlag.bind(this));

    // autoplay available                  
    window.stGameCtr.__subDataUpdate("AvailableAutoplay", 
                                     this._setAvailableAutoplayFlag.bind(this));                                 

    // Menu close btn
    this.getButtonObj("close").bindOnPressed(this._onCloseBtnClick.bind(this));

    // win limit checkbox btn
    this.getCheckBoxObj("singleWins").bindOnPressed(this._onSingleWinCbClick.bind(this));

    // win limit slider pos update
    this.getSliderObj("singleWins1").bindOnUp(this._updateSingleWin.bind(this));
    this.getSliderObj("singleWins1").bindOnOut(this._updateSingleWin.bind(this));

    // win limit slider
    this.getSliderObj("singleWins1").bindOnDrag(this._onSingleWinsSldrDrag.bind(this));

    // loss limit checkbox btn
    this.getCheckBoxObj("cashDecreased").bindOnPressed(this._onLossCbClick.bind(this));

    // loss limit slider pos update
    this.getSliderObj("cashDecreased1").bindOnUp(this._updateCashDecreased.bind(this));
    this.getSliderObj("cashDecreased1").bindOnOut(this._updateCashDecreased.bind(this));

    // loss limit slider
    this.getSliderObj("cashDecreased1").bindOnDrag(this._onCashDecreasedSldrDrag.bind(this));

    // Win limit checkbox btn
    this.getCheckBoxObj("cashIncreased").bindOnPressed(this._onWinCbClick.bind(this));

    // Win limit slider pos update
    this.getSliderObj("cashIncreased1").bindOnUp(this._updateCashIncreased.bind(this));
    this.getSliderObj("cashIncreased1").bindOnOut(this._updateCashIncreased.bind(this));

    // Win limit slider
    this.getSliderObj("cashIncreased1").bindOnDrag(this._onCashIncreasedSldrDrag.bind(this));

    // any checkbox btn
    this.getCheckBoxObj("anyWins").bindOnPressed(this._onAnyWinCbClick.bind(this));

    // Repeater 1 btn
    this.getButtonObj("spinsAmount1").bindOnPressed(this._onSpinAmountClick.bind(this, 0));

    // Repeater 2 btn
    this.getButtonObj("spinsAmount2").bindOnPressed(this._onSpinAmountClick.bind(this, 1));

    // Repeater 3 btn
    this.getButtonObj("spinsAmount3").bindOnPressed(this._onSpinAmountClick.bind(this, 2));

    // Repeater 4 btn
    this.getButtonObj("spinsAmount4").bindOnPressed(this._onSpinAmountClick.bind(this, 3));

    // Repeater 5 btn
    this.getButtonObj("spinsAmount5").bindOnPressed(this._onSpinAmountClick.bind(this, 4));

    // Repeater 6 btn
    this.getButtonObj("spinsAmount6").bindOnPressed(this._onSpinAmountClick.bind(this, 5));

    // Repeater 7 btn
    this.getButtonObj("spinsAmount7").bindOnPressed(this._onSpinAmountClick.bind(this, 6));

    // Repeater 8 btn
    this.getButtonObj("spinsAmount8").bindOnPressed(this._onSpinAmountClick.bind(this, 7));

    // dark mask
    this.bindOnPressedDarkMask(this._onMaskClick.bind(this));
  }

  /**
   * Set available autoplay chances  
   * 
   * @param {String} _jurisdiction
   */
  _setJurisdiction(_jurisdiction)
  {
    let englandJusrisdictionFlag = _jurisdiction.includes("GB") || _jurisdiction.includes("UK");
    this.m_AutoPlaySpinsEnableFlag = !englandJusrisdictionFlag;
    this.getCheckBoxObj("cashDecreased").setEnable(!englandJusrisdictionFlag);
  }

  /**
   * Set available autoplay chances  
   * 
   * @param {Array} _Autoplay
   */
  _setAvailableAutoplay(_Autoplay)
  {
    // Save autoplay chances
    this.m_AvailableAutoplay = _Autoplay;

    // update btn visibility
    for(let i = 0; i < 8; i++)
    {
      if(i < this.m_AvailableAutoplay.length)
      {
        this.getTextObj("spinsAmount" + (i + 1)).setString(this.m_AvailableAutoplay[i].toString());
      }
      else
      {
        this.getTextObj("spinsAmount" + (i + 1)).visible = false;
        this.getButtonObj("spinsAmount" + (i + 1)).visible = false;
      }
    }
  }

  /**
   * Set single win enable
   * 
   * @param {boolean} _EnableFlag
   */
  _setSingleWinFlag(_EnableFlag)
  {
    // Update check box flag
    this.getCheckBoxObj("singleWins").setSwitchFlag(_EnableFlag);

    // Update btn visibility
    this.getSliderObj("singleWins1").visible = _EnableFlag;

    // Update txt visibility
    this.getTextObj("amountSingleWin").visible = _EnableFlag;
  }

  /**
   * Set available singe win chances  
   * 
   * @param {Array} _SingleWin
   */
  _setAvailableSingleWinLimit(_SingleWin)
  {
    // Save autoplay chances
    this.m_AvailableSingleWinLimit = _SingleWin;
  }
  
  /**
   * Set current single win limit amount
   * 
   * @param {Array} _Amount
   */
  _setSingleWinLimit(_Amount)
  {
    // Update text
    this.getTextObj("amountSingleWin").setString(window.stGameCtr.formatToCurrency(_Amount*this.m_Bet));

    // update slider pos
    for(let i = 0; i < this.m_AvailableSingleWinLimit.length; i++)
    {
      if(_Amount == this.m_AvailableSingleWinLimit[i])
      {
        this.m_SingleWinIndex = i;
        this._updateSliderPos(this.getSliderObj("singleWins1"), 
                              this.m_AvailableSingleWinLimit.length - 1, 
                              this.m_SingleWinIndex);
        
        return;
      }
    }
  }

  /**
   * Set loss enable
   * 
   * @param {boolean} _EnableFlag
   */
  _setLossLimitFlag(_EnableFlag)
  {
    // Update check box flag
    this.getCheckBoxObj("cashDecreased").setSwitchFlag(_EnableFlag);

    // Update btn visibility
    this.getSliderObj("cashDecreased1").visible = _EnableFlag;

    // Update txt visibility
    this.getTextObj("amountCashDecreased").visible = _EnableFlag;
  }

  /**
   * Set available singe win chances  
   * 
   * @param {Array} _LossLimit
   */
  _setAvailableLossLimit(_LossLimit)
  {
    // Save autoplay chances
    this.m_AvailableLossLimit = _LossLimit;
  }

  /**
   * Set current single win limit amount
   * 
   * @param {Array} _Amount
   */
  _setLossLimit(_Amount)
  {
    // Update text
    this.getTextObj("amountCashDecreased").setString(window.stGameCtr.formatToCurrency(_Amount*this.m_Bet));

    // update slider pos
    for(let i = 0; i < this.m_AvailableLossLimit.length; i++)
    {
      if(_Amount == this.m_AvailableLossLimit[i])
      {
        this.m_LossIndex = i;
        this._updateSliderPos(this.getSliderObj("cashDecreased1"), 
                              this.m_AvailableLossLimit.length - 1, 
                              this.m_LossIndex);
        
        return;
      }
    }
  }

  /**
   * Set Win enable
   * 
   * @param {boolean} _EnableFlag
   */
  _setWinLimitFlag(_EnableFlag)
  {
    // Update check box flag
    this.getCheckBoxObj("cashIncreased").setSwitchFlag(_EnableFlag);

    // Update btn visibility
    this.getSliderObj("cashIncreased1").visible = _EnableFlag;

    // Update txt visibility
    this.getTextObj("amountCashIncreased").visible = _EnableFlag;
  }

  /**
   * Set available singe win chances  
   * 
   * @param {Array} _WinLimit
   */
  _setAvailableWinLimit(_WinLimit)
  {
    // Save autoplay chances
    this.m_AvailableWinLimit = _WinLimit;
  }

  /**
   * Set current single win limit amount
   * 
   * @param {Array} _Amount
   */
  _setWinLimit(_Amount)
  {
    // Update text
    this.getTextObj("amountCashIncreased").setString(window.stGameCtr.formatToCurrency(_Amount*this.m_Bet));

    // update slider pos
    for(let i = 0; i < this.m_AvailableWinLimit.length; i++)
    {
      if(_Amount == this.m_AvailableWinLimit[i])
      {
        this.m_WinIndex = i;
        this._updateSliderPos(this.getSliderObj("cashIncreased1"), 
                              this.m_AvailableWinLimit.length - 1, 
                              this.m_WinIndex);
        
        return;
      }
    }
  }

  /**
   * Set any Win enable
   * 
   * @param {boolean} _EnableFlag
   */
  _setAnyWinFlag(_EnableFlag)
  {
    // Update check box flag
    this.getCheckBoxObj("anyWins").setSwitchFlag(_EnableFlag);
  }

  /**
   * Set the current bet
   * 
   * @param {number} _bet
   */
  _setBet(_bet)
  {
    this.m_Bet = _bet;
  }
  
  /**
   * set current session ID
   * 
   * @param {Boolean} _availableAutoplayFlag
   */
  _setAvailableAutoplayFlag(_availableAutoplayFlag)
  {
    if(!_availableAutoplayFlag)
    {
      window.stGameCtr.setUIActive("autoPlayMenu", _availableAutoplayFlag)
    }
  }

  /**
   * Click close btn
   */
  _onCloseBtnClick()
  {
    if(this.m_CashDecreasedTextAnimOn)
    {
      this._enableCashDecreasedTextAnim(false);
    }
    // Comand fn
    window.stGameCtr.__hideUI();
  }

  /**
   * Click single win CB
   */
  _onSingleWinCbClick()
  {
    // Comand fn
    window.stGameCtr.__enableSingleWinLimit(this.getCheckBoxObj("singleWins").getSwitchFlag());
  }

  /**
   * update single win slider pos
   */
  _updateSingleWin()
  {
    let slider = this.getSliderObj("singleWins1");
    slider.setValue(this.m_SingleWinIndex / (this.m_AvailableSingleWinLimit.length - 1));
  }

  /**
   * drag single win slider
   */
  _onSingleWinsSldrDrag()
  {
    let slider = this.getSliderObj("singleWins1");
    this.m_SingleWinIndex = (((this.m_AvailableSingleWinLimit.length - 1) * slider.getValue()) | 0);
    window.stGameCtr.__singleWinLimit(this.m_SingleWinIndex);
  }

  /**
   * Click loss CB
   */
  _onLossCbClick()
  {
    // Command fn
    window.stGameCtr.__enableLossLimit(this.getCheckBoxObj("cashDecreased").getSwitchFlag());
  }

  /**
   * update single win slider pos
   */
  _updateCashDecreased()
  {
    let slider = this.getSliderObj("cashDecreased1");
    slider.setValue(this.m_LossIndex / (this.m_AvailableLossLimit.length - 1));
  }

  /**
   * drag loss slider
   */
  _onCashDecreasedSldrDrag()
  {
    this.m_AutoPlaySpinsEnableFlag = true;
    if(this.m_CashDecreasedTextAnimOn)
    {
      this._enableCashDecreasedTextAnim(false);
    }
    let slider = this.getSliderObj("cashDecreased1");
    this.m_LossIndex = (((this.m_AvailableLossLimit.length - 1) * slider.getValue()) | 0);
    window.stGameCtr.__lossLimit(this.m_LossIndex);
  }

  /**
   * Click loss CB
   */
  _onWinCbClick()
  {
    // Comand fn
    window.stGameCtr.__enableWinLimit(this.getCheckBoxObj("cashIncreased").getSwitchFlag());
  }

  /**
   * update single win slider pos
   */
  _updateCashIncreased()
  {
    let slider = this.getSliderObj("cashIncreased1");
    slider.setValue(this.m_WinIndex / (this.m_AvailableWinLimit.length - 1));
  }

  /**
   * drag loss slider
   */
  _onCashIncreasedSldrDrag()
  {
    let slider = this.getSliderObj("cashIncreased1");
    this.m_WinIndex = (((this.m_AvailableWinLimit.length - 1) * slider.getValue()) | 0);
    window.stGameCtr.__winLimit(this.m_WinIndex);
  }

  /**
   * Click any win CB
   */
  _onAnyWinCbClick()
  {
    // Comand fn
    window.stGameCtr.__enableAnyWinLimit(this.getCheckBoxObj("anyWins").getSwitchFlag());
  }
  
  /**
   * Click repeater 1
   * @param {Number} _indexOffset
   */
  _onSpinAmountClick(_indexOffset)
  {
    if(this.m_AutoPlaySpinsEnableFlag)
    {
      // Comand fn
      window.stGameCtr.__hideUI();
      window.stGameCtr.__startAutoplay(this.m_AvailableAutoplay[_indexOffset]);
    }
    else if(!this.m_CashDecreasedTextAnimOn)
    {
      this._enableCashDecreasedTextAnim(true);
    }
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
   * Update current slider position to correct index pos 
   * 
   * @param {stSlider} _Slider
   * @param {Number} _Max
   * @param {Number} _Current
   */
  _updateSliderPos(_Slider, _Max, _Current)
  {
    if(!_Slider.isDragging())
    {
      _Slider.setValue(_Current / _Max);
    }
  }  

  /**
   * Turns on or off the animation for the decreased text, this is only for specific jurisdictions
   * 
   * @param {boolean} _EnableFlag
   */
  _enableCashDecreasedTextAnim(_EnableFlag)
  {
    this.m_CashDecreasedTextAnimOn = _EnableFlag;
    if(_EnableFlag)
    {
      this._createCashDecreaseTextAnim();
    }
    else
    {
      this.m_CashDecreseTextTween.stop();
      this.m_CashDecreseTextTween = undefined;
    }
  }

  /**
   * Crates the animation for the cash decreased text
   */
  _createCashDecreaseTextAnim()
  {
    // txt visibility
    let amountCashDecreasedText = this.getTextObj("amountCashDecreased");
    this.m_CashDecreseTextTween = this.scene.tweens.add({
      targets: amountCashDecreasedText,
      alpha: 0,
      duration: 750,
      yoyo: true,
      ease: 'Sine',
      loop: -1,
      onStop: () => {amountCashDecreasedText.alpha = 1;}
    });
  }

}