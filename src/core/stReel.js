
import Phaser from "phaser";
import stSymbol from "../../src/core/stSymbol";
import { getGameConfigParam, rand } from "../utilities/stUtilities";

/**
 * @classdesc
 * This represent a reel, or in other words a vertical array of symbol type 
 * objects. The main purpose of this interface is handle the spin and another 
 * behaviors like that.
 *  
 * @class stReel
 */
export default class extends Phaser.GameObjects.Container 
{
  /**
   * Constructor.
   *
   * @param {Phaser.Scene} _Scene
   */
  constructor(_Scene) 
  {
    /**
     * Default class constructor
     */
    super(_Scene, 0, 0, null);
    _Scene.add.existing(this);
    
    /**
     * Save instance of assigned scenne to future var declarations
     *
     * @name m_Scene
     * @type {Phaser.Scene}
     */
    this.m_Scene = _Scene;

    /**
     * This array have all the current valid symbols to show in reels. If a bonus enter and 
     * symbols are added or changed, the list must be updated
     *
     * @name m_AllowSymbol
     * @type {Array}
     */
    this.m_AllowSymbol = [];

    /**
     * The current Win line to show in next Win enter state
     *
     * @name m_WinResult
     * @type {object}
     */
    this.m_WinResult = null;

    /**
     * The result symbols array to show in reel send by slot machine
     *
     * @name m_SpinResult
     * @type {Array}
     */
    this.m_SpinResult = [];

    /**
     * Reel result index
     *
     * @name m_SymbolIndex
     * @type {number}
     */
    this.m_SymbolIndex = 0;

    /**
     * Initial bounce animation controller for spin
     *
     * @name m_StartSpinAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_StartSpinAnimCtrl = null;

    /**
     * Spin animation controller
     *
     * @name m_SpinAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_SpinAnimCtrl = null;

    /**
     * Final bounce animation controller for spin
     *
     * @name m_StopSpinAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_StopSpinAnimCtrl = null;

    /**
     * reference to current Win symbol
     *
     * @name m_WinSymbol
     * @type {stSymbol}
     */
    this.m_WinSymbol = null;

    /**
     * Dummy anim object
     *
     * @name m_Dummy
     * @type {object}
     */
    this.m_Dummy = null;
    
    /**
     * Symbol container
     *
     * @name m_SymbolContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_SymbolContainer = null;

    /**
     * Reel index given by slot machine
     *
     * @name m_Index
     * @type {number}
     */
    this.m_Index = null;

    /**
     * Spin config oject
     *
     * @name m_SpinConfig
     * @type {Object}
     */
    this.m_SpinConfig = { _onFirstBounceStart : null, 
                          _onFirstBounceEnd : null, 
                          _onSpinStart : null, 
                          _startBounceOffsetY : 0, 
                          _startBounceTime : 0, 
                          _startBounceEase : null,
                          _spinTime : 0, 
                          _spinEase : 0 };
    
    /**
     * Stop spin config oject
     *
     * @name m_StopSpinConfig
     * @type {Object}
     */
    this.m_StopSpinConfig = { _onLastBounceStart : null, 
                              _onLastBounceEnd : null, 
                              _onStopStart : null, 
                              _onStopEnd : null,
                              _onSpinEnd : null,
                              _stopBounceOffsetY : 0, 
                              _stopBounceTime : 0, 
                              _stopBounceEase : null };

    /**
     * are the reel already in stable spin process?
     *
     * @name m_ReadyToStopFlag
     * @type {boolean}
     */
    this.m_ReadyToStopFlag = false;

    /**
     * are the reel already full stop?
     *
     * @name m_AlreadyStopFlag
     * @type {boolean}
     */
    this.m_AlreadyStopFlag = true;

    /**
     * Start the stop proces in reel
     *
     * @name m_StartStopFlag
     * @type {boolean}
     */
    this.m_StartStopFlag = false;

    /**
     * Start the slam stop proces in reel
     *
     * @name m_StartSlamStopFlag
     * @type {boolean}
     */
    this.m_StartSlamStopFlag = false;

    /**
     * hight symbol position for current reel configuration
     *
     * @name m_PosY
     * @type {Number}
     */
    this.m_PosY = 0;

    /**
     * the ban symbol list in this reel
     *
     * @name m_BanSymbol
     * @type {Array}
     */
    this.m_BanSymbol = [];
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Reel init
   */
  init() 
  {
    // Symbol objects array creation
    this._initSymbolArray();

    // start in lowest position
    this.m_PosY = this.m_SymbolContainer.length * 
                  getGameConfigParam("smRelativeSymbolSize")[1];
    this.m_PosY += (this.m_SymbolContainer.length - 1) * 
                    getGameConfigParam("smSymbolOffset")[1];
    this.m_PosY *= -0.5;
    this.m_PosY += getGameConfigParam("smRelativeSymbolSize")[1] * 0.5;
  }

  /**
   * Set symbol types for first time
   */
  initSymbolTypes()
  {
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      // Set ID to visible symbols 
      this.m_SymbolContainer.getAt(i).setTypeID(this.m_SpinResult[i]);
    }
  }

  /**
   * Set the symbol result to show in reel sent by slot machine
   *
   * @param {[SymbolTypeID]} _SpinResult
   */
  setSpinResult(_SpinResult)
  {
    this.m_SpinResult = _SpinResult;
  }

  /**
   * Set the current Win line to show in next Win enter state. It takes 
   * the symbol index to put in Win.
   *
   * @param {object} _WinResult
   */
  setWinResult(_WinResult)
  {
    this.m_WinResult = _WinResult;
    this.m_WinSymbol = this.m_SymbolContainer.getAt(this.m_WinResult._index);
  }

  /**
   * Set allow symbol array to show in spin
   *
   * @param {object} _AllowSymbolArray
   */
  setAllowSymbolArray(_AllowSymbolArray)
  {
    this.m_AllowSymbol = _AllowSymbolArray;
  }

  /**
   * know if the reel is already stable spin state after start bounce
   */
  readyToStop()
  {
    return this.m_ReadyToStopFlag;
  }

  /**
   * know if the reel is already stable stop state after final bounce
   */
  alreadyStop()
  {
    return this.m_AlreadyStopFlag;
  }

  /**
   * Return win symbol
   */
  getWinSymbol()
  {
    return this.m_WinSymbol;
  }

  /**
   * Set reel index, ONLY THE SLOT MACHINE CAN CHANGE THIS
   * 
   * @param {number} _Index
   */
  setReelIndex(_Index)
  {
    this.m_Index = _Index;

    this.m_BanSymbol = getGameConfigParam("smBanSymbols")[this.m_Index];
  }

  /**
   * return reel index, ONLY THE SLOT MACHINE CAN CHANGE THIS
   */
  getReelIndex()
  {
    return this.m_Index;
  }

  /**
   * Reset reel to last spin result, also reset symbols positions and offsets
   */
  resetReel()
  {
    // Reset sub states 
    this.m_SymbolIndex = 0;
    this.m_ReadyToStopFlag = false;
    this.m_AlreadyStopFlag = true;
    this.m_StartStopFlag = false;
    this.m_StartSlamStopFlag = false;
    
    // Reset anim controls
    if(this.m_StartSpinAnimCtrl)
    {
      this.m_StartSpinAnimCtrl.stop();
      this.m_StartSpinAnimCtrl = null;
    }
    if(this.m_SpinAnimCtrl)
    {
      this.m_SpinAnimCtrl.stop();
      this.m_SpinAnimCtrl = null;
    }
    if(this.m_StopSpinAnimCtrl)
    {
      this.m_StopSpinAnimCtrl.stop();
      this.m_StopSpinAnimCtrl = null;
    }

    // Reset dummy
    this.m_Dummy = { x : 0, y : 0 };

    // start in lowest position
    let yPos = this.m_PosY;
    let offset = getGameConfigParam("SymbolExtra") * 0.5;
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      let symbol = this.m_SymbolContainer.getAt(i);
      symbol.stopBounce();
      symbol.setPosition(0, yPos);

      if(i < offset || 
         i > ((this.m_SymbolContainer.length - 1) - offset))
      {
        symbol.setActive(false);
        symbol.visible = false;
      }
      else
      {
        symbol.setActive(true);
        symbol.visible = true;
      }
      yPos += getGameConfigParam("smSymbolOffset")[1];
      yPos += getGameConfigParam("smRelativeSymbolSize")[1];
    }
  }
  
  /**
   * Start spin, the config object allow to atach callback fn
   * 
   * @param {Object} _SpinConfig { _onFirstBounceStart, _onFirstBounceEnd, _onSpinStart }
   */
  playSpinAnim(_SpinConfig = null)
  {
    // Reset sub states 
    this.m_SymbolIndex = 0;
    this.m_ReadyToStopFlag = false;
    this.m_AlreadyStopFlag = false;
    this.m_StartStopFlag = false;
    this.m_StartSlamStopFlag = false;
    
    // assign callbacks
    if(_SpinConfig)
    {
      this.m_SpinConfig._onFirstBounceStart = _SpinConfig._onFirstBounceStart;
      this.m_SpinConfig._onFirstBounceEnd = _SpinConfig._onFirstBounceEnd;
      this.m_SpinConfig._onSpinStart = _SpinConfig._onSpinStart;
      this.m_SpinConfig._startBounceOffsetY = _SpinConfig._startBounceOffsetY;
      this.m_SpinConfig._startBounceTime = _SpinConfig._startBounceTime;
      this.m_SpinConfig._startBounceEase = _SpinConfig._startBounceEase;
      this.m_SpinConfig._spinTime = _SpinConfig._spinTime;
      this.m_SpinConfig._spinEase = _SpinConfig._spinEase;
    }

    // Create the initial bounce animation controller
    this._startSpinAnim();
  }

  /**
   * Stop the current spin 
   * 
   * @param {Object} _StopSpinConfig { _onSpinEnd, _onLastBounceStart, _onLastBounceEnd } 
   */
  playStopAnim(_StopSpinConfig = null)
  {
    // Clear stop callbacks
    this.m_StopSpinConfig._onLastBounceStart = null;
    this.m_StopSpinConfig._onLastBounceEnd = null;
    this.m_StopSpinConfig._onSpinEnd = null;
    this.m_StopSpinConfig._onStopStart = null;
    this.m_StopSpinConfig._onStopEnd = null;
    this.m_StopSpinConfig._stopBounceOffsetY = null;
    this.m_StopSpinConfig._stopBounceTime = null;
    this.m_StopSpinConfig._stopBounceEase = null;

    // assign callbacks
    if(_StopSpinConfig)
    {
      this.m_StopSpinConfig._onLastBounceStart = _StopSpinConfig._onLastBounceStart;
      this.m_StopSpinConfig._onLastBounceEnd = _StopSpinConfig._onLastBounceEnd;
      this.m_StopSpinConfig._onSpinEnd = _StopSpinConfig._onSpinEnd;
      this.m_StopSpinConfig._onStopStart = _StopSpinConfig._onStopStart;
      this.m_StopSpinConfig._onStopEnd = _StopSpinConfig._onStopEnd;
      this.m_StopSpinConfig._stopBounceOffsetY = _StopSpinConfig._stopBounceOffsetY;
      this.m_StopSpinConfig._stopBounceTime = _StopSpinConfig._stopBounceTime;
      this.m_StopSpinConfig._stopBounceEase = _StopSpinConfig._stopBounceEase;
    }

    // Start stop
    if(!this.m_StartStopFlag && !this.m_StartSlamStopFlag)
    {
      this.m_SymbolIndex = this.m_SymbolContainer.length - 1;
    }
    this.m_StartStopFlag = true;

    // play on start stop fn
    if(this.m_StopSpinConfig._onStopStart)
    {
      this.m_StopSpinConfig._onStopStart();
    }
  }

  /**
   * Slam stop the current spin 
   * 
   * @param {Object} _StopSpinConfig { _onSpinEnd, _onLastBounceStart, _onLastBounceEnd } 
   */
  playSlamStopAnim(_StopSpinConfig = null)
  {
    // Clear stop callbacks
    this.m_StopSpinConfig._onLastBounceStart = null;
    this.m_StopSpinConfig._onLastBounceEnd = null;
    this.m_StopSpinConfig._onSpinEnd = null;
    this.m_StopSpinConfig._stopBounceOffsetY = null;
    this.m_StopSpinConfig._stopBounceTime = null;
    this.m_StopSpinConfig._stopBounceEase = null;

    // assign callbacks
    if(_StopSpinConfig)
    {
      this.m_StopSpinConfig._onLastBounceStart = _StopSpinConfig._onLastBounceStart;
      this.m_StopSpinConfig._onLastBounceEnd = _StopSpinConfig._onLastBounceEnd;
      this.m_StopSpinConfig._onSpinEnd = _StopSpinConfig._onSpinEnd;
      this.m_StopSpinConfig._stopBounceOffsetY = _StopSpinConfig._stopBounceOffsetY;
      this.m_StopSpinConfig._stopBounceTime = _StopSpinConfig._stopBounceTime;
      this.m_StopSpinConfig._stopBounceEase = _StopSpinConfig._stopBounceEase;
    }

    // Start stop
    if(!this.m_StartSlamStopFlag && !this.m_StartStopFlag)
    {
      this.m_SymbolIndex = this.m_SymbolContainer.length - 1;
    }
    this.m_StartSlamStopFlag = true;
  }

  /**
   * Start win anim
   * 
   * @param {Boolean} _WinLineFront
   * @param {Boolean} _ShowLine
   */
  playWinAnim(_WinLineFront, _ShowLine)
  {
    // Hide hl symbol in reel
    if(_WinLineFront && _ShowLine)
    {
      this.m_WinSymbol.visible = false;
    }
    else
    {
      this.m_WinSymbol.visible = !this.m_WinResult._visible;
    }
  }

  /**
   * Play a symbol animation according to current type and the given symbol anim state
   * idle, spin, stop, slamStop, win, land in all reel
   * 
   * @param {string} _State
   */
  playStateAnim(_State) 
  {
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      this.m_SymbolContainer.getAt(i).playStateAnim(_State);
    }
  }

   /**
   * Reset the visible param to all symbols in the reel to true
   */
  resetVisible() 
  {
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      this.m_SymbolContainer.getAt(i).visible = true;
    }
  }
  
  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Initialize the symbol object array for reel
   */
  _initSymbolArray()
  {
    let total = getGameConfigParam("smSlotReelConfig")[0] + getGameConfigParam("SymbolExtra");
    this.m_SymbolContainer = this.m_Scene.make.container();
    this.add(this.m_SymbolContainer);

    // Create the symbol objects in this reel
    for(let i = 0; i < total; i++)
    {      
      let newSymbol = new stSymbol(this.m_Scene); 
      newSymbol.init();

      this.m_SymbolContainer.add(newSymbol);
    }
  }

  /**
   * Initialize the first bounce animation controller for spin 
   */
  _startSpinAnim()
  {
    // if the spin already start, return
    if(this.m_StartSpinAnimCtrl)
    {
      return;
    }

    // turn on symbols
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      this.m_SymbolContainer.getAt(i).setActive(true);
      this.m_SymbolContainer.getAt(i).visible = true;
      this.m_SymbolContainer.getAt(0).playStateAnim("idle");
    }

    // Reset dummy
    this.m_Dummy = { x : 0, y : 0 };
    
    // Create the anim controller
    this.m_StartSpinAnimCtrl = this.m_Scene.tweens.createTimeline();
    this.m_StartSpinAnimCtrl.add(
    {
      targets : this.m_Dummy,
      y : -Math.max(this.m_SpinConfig._startBounceOffsetY, 1),
      ease : this.m_SpinConfig._startBounceEase,
      duration : Math.max(this.m_SpinConfig._startBounceTime, 1),
      onStart : function()
      {
        if(this.m_SpinConfig._onFirstBounceStart)
        {
          this.m_SpinConfig._onFirstBounceStart();
          this.m_SpinConfig._onFirstBounceStart = null;
        }
      }.bind(this),
      onUpdate : this._onUpdateSpin.bind(this),
      onComplete : function()
      {
        if(this.m_SpinConfig._onFirstBounceEnd)
        {
          this.m_SpinConfig._onFirstBounceEnd();
          this.m_SpinConfig._onFirstBounceEnd = null;
        }
      }.bind(this),
    }); 
    this.m_StartSpinAnimCtrl.add(
    {
      targets : this.m_Dummy,
      y : 0,
      ease : this.m_SpinConfig._spinEase,
      duration : Math.max((this.m_SpinConfig._spinTime / 
                           (getGameConfigParam("smSymbolOffset")[1] + 
                            getGameConfigParam("smRelativeSymbolSize")[1])) * 
                           this.m_SpinConfig._startBounceOffsetY, 1),
      onStart : function()
      {
        if(this.m_SpinConfig._onSpinStart)
        {
          this.m_SpinConfig._onSpinStart();
          this.m_SpinConfig._onSpinStart = null;
        }
      }.bind(this),
      onUpdate : this._onUpdateSpin.bind(this),
      onComplete : this._spinAnim.bind(this),
    });
    this.m_StartSpinAnimCtrl.play();
  }

  /**
   * Initialize the first bounce animation controller for spin 
   */
  _spinAnim()
  {
    // if the spin already start, return
    if(this.m_SpinAnimCtrl)
    {
      return;
    }

    // Reset dummy
    this.m_Dummy = { x : 0, y : 0 };
    this.m_ReadyToStopFlag = true;

    // Create the anim controller
    this.m_SpinAnimCtrl = this.m_Scene.tweens.createTimeline();
    this.m_SpinAnimCtrl.add(
    {
      targets : this.m_Dummy,
      y : (getGameConfigParam("smSymbolOffset")[1] + 
           getGameConfigParam("smRelativeSymbolSize")[1]),
      ease : this.m_SpinConfig._spinEase,
      duration : Math.max(this.m_SpinConfig._spinTime, 1),
      onUpdate : this._onUpdateSpin.bind(this),
      onLoop : this._onLoopSpin.bind(this),
      loop: -1
    });
    this.m_SpinAnimCtrl.play();
  }

  /**
   * Update all the symbols position, this function is used in update callback 
   * of spin animation
   */
  _onUpdateSpin()
  {
    // start in lowest position
    let yPos = this.m_PosY;
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      // Set ID to visible symbols 
      this.m_SymbolContainer.getAt(i).setPosition(0, (yPos + this.m_Dummy.y) | 0);
      
      yPos += getGameConfigParam("smSymbolOffset")[1];
      yPos += getGameConfigParam("smRelativeSymbolSize")[1];
    }
  }

  /**
   * update in spin
   */
  _onLoopSpin()
  {
    // remove the last symbol
    let popSymbol = this.m_SymbolContainer.getAt(this.m_SymbolContainer.length - 1);
    this.m_SymbolContainer.sendToBack(popSymbol);
    popSymbol.setActive(true);
    popSymbol.visible = true;

    // get symbol type
    let TypeID = popSymbol.getTypeID();
    let animState = "spin";
    if(this.m_StartStopFlag)
    {
      TypeID = this.m_SpinResult[this.m_SymbolIndex--];
      animState = "stop";
    }
    else if(this.m_StartSlamStopFlag)
    {
      TypeID = this.m_SpinResult[this.m_SymbolIndex--];
      animState = "slamStop";
    }
    else if(rand(0, 99) < getGameConfigParam("symbolChangeRate") || 
            this.m_BanSymbol.indexOf(popSymbol.getTypeID()) != -1)
    {
      TypeID = this._getAvailableRandom();
    }
    
    // Set new symbol settings
    popSymbol.setTypeID(TypeID);
    if(animState != popSymbol.getState())
    {
      popSymbol.playStateAnim(animState);
    }

    // Create the final bounce animation controller if finish
    if(this.m_SymbolIndex < 0)
    {
      this.m_SpinAnimCtrl.stop();
      this.m_SpinAnimCtrl = null;

      if(this.m_StopSpinConfig._onStopEnd)
      {
        this.m_StopSpinConfig._onStopEnd();
      }
      this._endSpinAnim();
    }
  }

  /**
   * Initialize the Last bounce animation controller for spin 
   */
  _endSpinAnim()
  {
    // if the spin already start, return
    if(this.m_StopSpinAnimCtrl)
    {
      return;
    }
    let offset = getGameConfigParam("SymbolExtra") * 0.5;

    // Reset dummy
    this.m_Dummy = { x : 0, y : 0 };

    // Create the anim controller
    this.m_StopSpinAnimCtrl = this.m_Scene.tweens.createTimeline();
    this.m_StopSpinAnimCtrl.add(
    {
      targets : this.m_Dummy,
      y : Math.max(this.m_StopSpinConfig._stopBounceOffsetY, 1),
      ease : this.m_SpinConfig._spinEase,
      duration : Math.max((this.m_SpinConfig._spinTime / 
                           (getGameConfigParam("smSymbolOffset")[1] + 
                            getGameConfigParam("smRelativeSymbolSize")[1])) *
                            this.m_StopSpinConfig._stopBounceOffsetY, 1),
      onUpdate : this._onUpdateSpin.bind(this),
      onComplete : function()
      {
        for(let i = 0; i < this.m_SymbolContainer.length; i++)
        {
          let symbol = this.m_SymbolContainer.getAt(i);
          symbol.setTypeID(this.m_SpinResult[i]);
          symbol.playStateAnim("idle");

          if(i < offset || 
             i > ((this.m_SymbolContainer.length - 1) - offset))
          {
            symbol.setActive(false);
            symbol.visible = false;
          }
        }
        if(this.m_StopSpinConfig._onSpinEnd)
        {
          this.m_StopSpinConfig._onSpinEnd();
          this.m_StopSpinConfig._onSpinEnd = null;
        }
      }.bind(this),
    });
    this.m_StopSpinAnimCtrl.add(
    {
      targets : this.m_Dummy,
      y : 0,
      ease : this.m_StopSpinConfig._stopBounceEase,
      duration : Math.max(this.m_StopSpinConfig._stopBounceTime, 1),
      onStart : function()
      {
        if(this.m_StopSpinConfig._onLastBounceStart)
        {
          this.m_StopSpinConfig._onLastBounceStart();
          this.m_StopSpinConfig._onLastBounceStart = null;
        }
      }.bind(this),
      onUpdate : this._onUpdateSpin.bind(this),
      onComplete : function()
      {
        if(this.m_StopSpinConfig._onLastBounceEnd)
        {
          this.m_StopSpinConfig._onLastBounceEnd();
          this.m_StopSpinConfig._onLastBounceEnd = null;
        }
        this._onCompleteSpin();
      }.bind(this)
    });
    this.m_StopSpinAnimCtrl.play();
  }

  /**
   * Land animation for special symbols
   */
  _onCompleteSpin()
  {
    // Change flag
    this.m_AlreadyStopFlag = true; 
  }
  
  /**
   * return a valid random
   */
  _getAvailableRandom()
  {
    // get symbol index
    let result = rand(0, (this.m_AllowSymbol.length - 1) * 100);
    return this.m_AllowSymbol[Math.floor(result * 0.01)];
  }
}
