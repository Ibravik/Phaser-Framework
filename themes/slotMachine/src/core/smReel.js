
import Phaser from "phaser";
import stReel from "../../../../src/core/stReel";
import smSymbol from "./smSymbol";
import { getGameConfigParam } from "../../../../src/utilities/stUtilities";

/**
 * @classdesc
 * This represent a reel, or in other words a vertical array of symbol type 
 * objects. The main purpose of this interface is handle the spin and another 
 * behaviors like that.
 *  
 * @class gjgReel
 */
export default class extends stReel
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
    super(_Scene);

    /**
     * The result symbols KO array to show in reel send by slot machine
     *
     * @name m_koResult
     * @type {Array}
     */
    this.m_koResult = [];

    /**
     * Fall config oject
     *
     * @name m_FallConfig
     * @type {Object}
     */
    this.m_FallConfig = { _restartBounce : false,
                          _onFirstBounceStart : null, 
                          _onFirstBounceEnd : null, 
                          _firstBounceOffsetY : 0, 
                          _firstBounceTime : 0, 
                          _firstBounceEase : "",
                          _onFallStart : null, 
                          _onFallEnd : null,  
                          _fallTime : 0, 
                          _fallEase : "",
                          _onLastBounceStart : null, 
                          _onLastBounceEnd : null, 
                          _lastBounceOffsetY : 0, 
                          _lastBounceTime : 0, 
                          _lastBounceEase : "",
                          _onReelStop : null };

    /**
     * Fall animation controller
     *
     * @name m_FallAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_FallAnimCtrl = null;

    /**
     * smashed symbol index
     *
     * @name m_SmashIndex
     * @type {Number}
     */
    this.m_SmashIndex = 0;

    /**
     * First bounce play flag
     *
     * @name m_FirstBounceFlag
     * @type {boolean}
     */
    this.m_FirstBounceFlag = false;

    /**
     * UI mask
     *
     * @name m_UpMask
     * @type {Phaser.graphics}
     */
    this.m_UpMask = null;

    /**
     * UI mask
     *
     * @name m_DownMask
     * @type {Phaser.graphics}
     */
    this.m_DownMask = null;
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Reel init
   */
  init() 
  {
    /**
     * Default class init
     */
    super.init();

    // -- For rect hit area
    let posX = -getGameConfigParam("smRelativeSymbolSize")[0] * 0.5;
    let posY = -getGameConfigParam("smRelativeSymbolSize")[1] * 0.5;
    let width = getGameConfigParam("smRelativeSymbolSize")[0];
    let height = getGameConfigParam("smRelativeSymbolSize")[1];
    let hitGeom = new Phaser.Geom.Rectangle(posX, posY, width, height);

    // add input mask
    this.m_UpMask = this.m_Scene.make.graphics();
    this.add(this.m_UpMask);
    this.m_UpMask.setInteractive({ 
      hitArea : hitGeom,
      hitAreaCallback : hitGeom.constructor.Contains, 
    });
    this.m_UpMask.on("pointerdown", window.stGameCtr.__endWin, window.stGameCtr);

    // add input mask
    this.m_DownMask = this.m_Scene.make.graphics();
    this.add(this.m_DownMask);
    this.m_DownMask.setInteractive({ 
      hitArea : hitGeom,
      hitAreaCallback : hitGeom.constructor.Contains, 
    });
    this.m_DownMask.on("pointerdown", window.stGameCtr.__endWin, window.stGameCtr);
  }

  /**
   * Set the symbol KO result to show in reel sent by slot machine
   *
   * @param {[SymbolTypeID]} _koResult
   */
  setKOResult(_koResult)
  {
    this.m_koResult = _koResult;
  }

  /**
   * Start falling, the config object allow to atach callback fn
   * 
   * @param {Object} _FallConfig
   */
  playFallAnim(_FallConfig = null)
  {
    this.m_AlreadyStopFlag = false;

    // assign callbacks
    if(_FallConfig)
    {
      this.m_FallConfig._restartBounce = _FallConfig._restartBounce;
      this.m_FallConfig._onFirstBounceStart = _FallConfig._onFirstBounceStart;
      this.m_FallConfig._onFirstBounceEnd = _FallConfig._onFirstBounceEnd;
      this.m_FallConfig._firstBounceOffsetY = _FallConfig._firstBounceOffsetY;
      this.m_FallConfig._firstBounceTime = _FallConfig._firstBounceTime;    
      this.m_FallConfig._firstBounceEase = _FallConfig._firstBounceEase;    
      this.m_FallConfig._onFallStart = _FallConfig._onFallStart;        
      this.m_FallConfig._onFallEnd = _FallConfig._onFallEnd;          
      this.m_FallConfig._fallTime = _FallConfig._fallTime;           
      this.m_FallConfig._fallEase = _FallConfig._fallEase;          
      this.m_FallConfig._onLastBounceStart = _FallConfig._onLastBounceStart;  
      this.m_FallConfig._onLastBounceEnd = _FallConfig._onLastBounceEnd;    
      this.m_FallConfig._lastBounceOffsetY = _FallConfig._lastBounceOffsetY;  
      this.m_FallConfig._lastBounceTime = _FallConfig._lastBounceTime;     
      this.m_FallConfig._lastBounceEase = _FallConfig._lastBounceEase;
      this.m_FallConfig._onReelStop = _FallConfig._onReelStop;
    }
    
    // update symbol settings
    this._playFirstBounce();

    // create the fall anim loop
    this._playFall();
  }

  /**
   * Enable/disable the current button listeners
   * 
   * @param {boolean} _Switch
   */
  setSymbolsEnable(_Switch)
  {
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      this.m_SymbolContainer.getAt(i).setEnable(_Switch);
    }
  }

  /**
   * return the smash symbol index
   */
  getSmashIndex()
  {
    return this.m_SmashIndex;
  }

  /**
   * Reset reel to last spin result, also reset symbols positions and offsets
   */
  resetReel()
  {
    /**
     * Default class resetReel
     */
    super.resetReel();

    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {     
      let symbol = this.m_SymbolContainer.getAt(i); 
      symbol._firstBounceFlag = false;
      symbol._fallFlag = false;
      symbol._lastBounceFlag = false;

      if(symbol._firstBounceAnimCtrl)
      {
        symbol._firstBounceAnimCtrl.stop();
        symbol._firstBounceAnimCtrl = null;
      }
      if(symbol._lastBounceAnimCtrl)
      {
        symbol._lastBounceAnimCtrl.stop();
        symbol._lastBounceAnimCtrl = null;
      }
    }

    // set mask position
    this.m_UpMask.x = this.m_SymbolContainer.getAt(0).x;
    this.m_UpMask.y = this.m_SymbolContainer.getAt(0).y;
    this.m_DownMask.x = this.m_SymbolContainer.getAt(this.m_SymbolContainer.length - 1).x;
    this.m_DownMask.y = this.m_SymbolContainer.getAt(this.m_SymbolContainer.length - 1).y;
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
   * Set symbol types for first time
   */
  initSymbolTypes()
  {
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      if(this.m_SpinResult[i] < 0)
      {
        this.m_SymbolContainer.getAt(i).setTypeID(this._getAvailableRandom());
      }
      else
      {
        this.m_SymbolContainer.getAt(i).setTypeID(this.m_SpinResult[i]);
      }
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
      let newSymbol = new smSymbol(this.m_Scene); 
      newSymbol.init();
      newSymbol.bindOnDown(this._setSmashSymbol.bind(this, newSymbol));
      newSymbol._firstBounceFlag = false;
      newSymbol._fallFlag = false;
      newSymbol._lastBounceFlag = false;

      this.m_SymbolContainer.add(newSymbol);
    }
  }

  /**
   * Send the last symbol to the top of the reel and update the positions
   * 
   * @param {smSymbol} _Symbol
   */
  _setSmashSymbol(_Symbol)
  {
    // set the visual symbol to all the mugre ;D
    this.m_WinSymbol = _Symbol;
    this.m_WinSymbol.visible = false;

    // update smashed symbol settings
    if(this.m_WinSymbol._firstBounceAnimCtrl)
    {
      this.m_WinSymbol._firstBounceAnimCtrl.stop();
      this.m_WinSymbol._firstBounceAnimCtrl = null;
    }
    if(this.m_WinSymbol._lastBounceAnimCtrl)
    {
      this.m_WinSymbol._lastBounceAnimCtrl.stop();
      this.m_WinSymbol._lastBounceAnimCtrl = null;
    }
    this.m_WinSymbol._firstBounceFlag = false;
    this.m_WinSymbol._fallFlag = false;
    this.m_WinSymbol._lastBounceFlag = false;

    // update smash symbol index
    this.m_SmashIndex = this.m_SymbolContainer.getIndex(this.m_WinSymbol);
  }

  /**
   * set fall symbol settings
   */
  _playFirstBounce()
  {
    // update symbol position
    let lastSymbol = this.m_SymbolContainer.getAt(0);
    this.m_WinSymbol.y = lastSymbol.y - getGameConfigParam("smSymbolOffset")[1] -
                               getGameConfigParam("smRelativeSymbolSize")[1];

    // sort symbol container
    this.m_SymbolContainer.sendToBack(this.m_WinSymbol);
    this.m_WinSymbol.visible = true;
        
    // update all symbol transform state
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      // symbol to work on
      let symbol = this.m_SymbolContainer.getAt(i);
      
      // first bounce
      symbol._firstBounceFlag = (i <= this.m_SmashIndex);
      symbol._currentY = symbol.y;
      symbol.setTypeID(this.m_koResult[i]);
      this._startFirstBounceAnim(symbol);
    }
    this.m_SymbolContainer.getAt(1).playStateAnim("idle");

    // update flag
    this.m_FirstBounceFlag = true;
  }

  /**
   * Initialize the fall loop update
   */
  _playFall()
  {
    // if the spin already start, return
    if(this.m_FallAnimCtrl)
    {
      return;
    }

    // turn on symbols
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      this.m_SymbolContainer.getAt(i).setActive(true);
    }
    
    // Reset dummy
    this.m_FallDummy = { y : 0, y1 : 0 };

    // Create the anim controller
    this.m_FallAnimCtrl = this.m_Scene.tweens.createTimeline();
    this.m_FallAnimCtrl.add(
    {
      targets : this.m_FallDummy,
      y : (getGameConfigParam("smSymbolOffset")[1] + 
           getGameConfigParam("smRelativeSymbolSize")[1]),
      ease : this.m_FallConfig._fallEase,
      duration : Math.max(this.m_FallConfig._fallTime, 1),
      onUpdate : this._onUpdateFall.bind(this),
      onLoop : function()
      {
        this.m_FallDummy.y = 0;
        this.m_FallDummy.y1 = 0;
      }.bind(this),
      loop: -1,
    });
    this.m_FallAnimCtrl.play();
  }

  /**
   * Initialize the first bounce animation controller for fall
   * 
   * @param {smSymbol} _Symbol
   */
  _startFirstBounceAnim(_Symbol)
  {
    // return for symbols witout bounce
    if(!_Symbol._firstBounceFlag)
    {
      return;
    }

    // reset flags
    _Symbol._fallFlag = false;
    _Symbol._lastBounceFlag = false;

    // not restart first bounce
    if(this.m_FirstBounceFlag && 
       !this.m_FallConfig._restartBounce)
    {
      if(!_Symbol._firstBounceAnimCtrl)
      {
        _Symbol._firstBounceFlag = false;
        _Symbol._fallFlag = true;
        _Symbol._y = _Symbol.y;
      }
      
      return;
    }
    
    // Reset anim controls
    if(_Symbol._firstBounceAnimCtrl)
    {
      _Symbol._firstBounceAnimCtrl.stop();
      _Symbol._firstBounceAnimCtrl = null;
    }
    if(_Symbol._lastBounceAnimCtrl)
    {
      _Symbol._lastBounceAnimCtrl.stop();
      _Symbol._lastBounceAnimCtrl = null;
    }
    
    // Create the anim controller
    _Symbol._firstBounceAnimCtrl = this.m_Scene.tweens.createTimeline();
    _Symbol._firstBounceAnimCtrl.add(
    {
      targets : _Symbol,
      y : _Symbol._currentY - Math.max(this.m_FallConfig._firstBounceOffsetY, 1),
      ease : this.m_FallConfig._firstBounceEase,
      duration : Math.max(this.m_FallConfig._firstBounceTime, 1),
      onStart : function()
      {
        if(this.m_FallConfig._onFirstBounceStart)
        {
          this.m_FallConfig._onFirstBounceStart(_Symbol);
        }
      }.bind(this),
      onComplete : function()
      {
        if(_Symbol._firstBounceAnimCtrl)
        {
          _Symbol._firstBounceAnimCtrl.stop();
          _Symbol._firstBounceAnimCtrl = null;
        }

        if(this.m_FallConfig._onFirstBounceEnd)
        {
          this.m_FallConfig._onFirstBounceEnd(_Symbol);
        }
        
        if(this.m_FallConfig._onFallStart)
        {
          this.m_FallConfig._onFallStart(_Symbol);
        }

        _Symbol._firstBounceFlag = false;
        _Symbol._fallFlag = true;
        _Symbol._y = _Symbol.y;
      }.bind(this),
    }); 

    // start anim
    _Symbol._firstBounceAnimCtrl.play();
  }

  /**
   * Update all the symbols position, this function is used in update callback 
   * of spin animation
   */
  _onUpdateFall()
  {
    let offset = getGameConfigParam("SymbolExtra") * 0.5;

    // calc fix pos
    let yPos = this.m_SymbolContainer.length * getGameConfigParam("smRelativeSymbolSize")[1];
    yPos += (this.m_SymbolContainer.length - 1) * getGameConfigParam("smSymbolOffset")[1];
    yPos *= -0.5;
    yPos += getGameConfigParam("smRelativeSymbolSize")[1] * 0.5;

    // fixed y offset
    let yOffset = getGameConfigParam("smSymbolOffset")[1] + 
                  getGameConfigParam("smRelativeSymbolSize")[1];
     
    // calc anim pos offset
    let delta = this.m_FallDummy.y - this.m_FallDummy.y1;
    this.m_FallDummy.y1 = this.m_FallDummy.y;
    let idleSymbol = 0;

    // update fall positions
    for(let i = 0; i < this.m_SymbolContainer.length; i++)
    {
      // get symbol to work on
      let symbol = this.m_SymbolContainer.getAt(i);

      if(symbol._fallFlag)
      {
        let fixedPos = yPos + (yOffset * i);
        symbol._y += delta;
        symbol.setPosition(0, symbol._y | 0);

        if(symbol.y >= fixedPos)
        {
          symbol.y = fixedPos;
          symbol._currentY = symbol.y

          symbol._fallFlag = false;
          symbol._lastBounceFlag = true;
          this._startLastBounceAnim(symbol);
        }
      }
      else if(!symbol._firstBounceFlag && !symbol._fallFlag && !symbol._lastBounceFlag)
      {
        idleSymbol++;

        if(i < offset || 
           i > ((this.m_SymbolContainer.length - 1) - offset))
        {
          symbol.setActive(false);
        }
      }
    }

    // kill unused animation
    if(idleSymbol == this.m_SymbolContainer.length)
    {
      // update flag
      this.m_FirstBounceFlag = false;
      this.m_AlreadyStopFlag = true;

      if(this.m_FallAnimCtrl)
      {
        this.m_FallAnimCtrl.stop();
        this.m_FallAnimCtrl = null;
      }

      if(this.m_FallConfig._onReelStop)
      {
        this.m_FallConfig._onReelStop();
      }

      for(let i = 0; i < this.m_SymbolContainer.length; i++)
      {
        let symbol = this.m_SymbolContainer.getAt(i);

        if(symbol._firstBounceAnimCtrl)
        {
          symbol._firstBounceAnimCtrl.stop();
          symbol._firstBounceAnimCtrl = null;
        }

        if(symbol._lastBounceAnimCtrl)
        {
          symbol._lastBounceAnimCtrl.stop();
          symbol._lastBounceAnimCtrl = null;
        }
      }
    }
  }

  /**
   * Initialize the Last bounce animation controller for spin 
   * 
   * @param {smSymbol} _Symbol
   */
  _startLastBounceAnim(_Symbol)
  {
    // Reset anim controls
    if(_Symbol._firstBounceAnimCtrl)
    {
      _Symbol._firstBounceAnimCtrl.stop();
      _Symbol._firstBounceAnimCtrl = null;
    }
    if(_Symbol._lastBounceAnimCtrl)
    {
      _Symbol._lastBounceAnimCtrl.stop();
      _Symbol._lastBounceAnimCtrl = null;
    }

    // Create the anim controller
    _Symbol._lastBounceAnimCtrl = this.m_Scene.tweens.createTimeline();
    _Symbol._lastBounceAnimCtrl.add(
    {
      targets : _Symbol,
      y : _Symbol._currentY + Math.max(this.m_FallConfig._lastBounceOffsetY, 1),
      ease : this.m_FallConfig._fallEase,
      duration : Math.max((this.m_FallConfig._fallTime / 
                           (getGameConfigParam("smSymbolOffset")[1] + 
                            getGameConfigParam("smRelativeSymbolSize")[1])) *
                            this.m_FallConfig._lastBounceOffsetY, 1),
      onComplete : function()
      {
        if(this.m_FallConfig._onFallEnd)
        {
          this.m_FallConfig._onFallEnd(_Symbol);
        }
      }.bind(this),
    });
    _Symbol._lastBounceAnimCtrl.add(
    {
      targets : _Symbol,
      y : _Symbol._currentY,
      ease : this.m_FallConfig._lastBounceEase,
      duration : Math.max(this.m_FallConfig._lastBounceTime, 1),
      onStart : function()
      {
        if(this.m_FallConfig._onLastBounceStart)
        {
          this.m_FallConfig._onLastBounceStart(_Symbol);
        }
      }.bind(this),
      onComplete : function()
      {
        if(_Symbol._lastBounceAnimCtrl)
        {
          _Symbol._lastBounceAnimCtrl.stop();
          _Symbol._lastBounceAnimCtrl = null;
        }

        if(this.m_FallConfig._onLastBounceEnd)
        {
          this.m_FallConfig._onLastBounceEnd(_Symbol);
        }

        _Symbol._lastBounceFlag = false;
      }.bind(this)
    });
    _Symbol._lastBounceAnimCtrl.play();
  }
}
