
import Phaser from "phaser"
import stSymbol from "../../../../src/core/stSymbol";
import { getGameConfigParam } from "../../../../src/utilities/stUtilities";
import stSpine from "../../../../src/core/stSpine";

/**
 * @classdesc
 * Representation of a symbol in reel machine. It control all the Available 
 * behaviors that a regular symbol can handle
 *  
 * @class stSymbol
 */
export default class extends stSymbol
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
     * Debug graphic representation
     * 
     * @name m_DebugShape
     * @type {Phaser.GameObjects.Graphics}
     */
    this.m_DebugShape = null;
    
    /**
     * Hit area config
     * 
     * @name m_HitGeom
     * @type {Object}
     */
    this.m_HitGeom = null;

    /**
     * Pointer down flag
     * 
     * @name m_DownFlag
     * @type {Boolean}
     */
    this.m_DownFlag = false;

    /**
     * Enable flag
     *
     * @name m_EnableFlag
     * @type {boolean}
     */
    this.m_EnableFlag = true;

    /**
     * Spine anim controller
     *
     * @name m_SpineObj
     * @type {stSpine}
     */
    this.m_SpineObj = null;
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Symbol init
   */
  init() 
  {
    // init spine obj
    this.m_SpineObj = new stSpine(this.m_Scene, "00", "symbol");
    this.m_SpineObj._TypeID = this.m_TypeID;

    /**
     * Default class init
     */
    super.init();

    // debug shape for interactive objects :D
    if(getGameConfigParam("debugInteractive"))
    {
      this.m_DebugShape = this.m_Scene.make.graphics();
    }

    // set hit area for symbol
    this._setHitArea();

    // Set basic interactions
    this.on("pointerdown", this._onDown.bind(this));
    this.on("pointerout", this._onOut.bind(this));

    // default clear
    this.setActive(false);
  }

  /**
   * Function to bind new logic to the idle event
   * 
   * @param {Function} _Func
   * @param {boolean} _Once
   */
  bindOnUp(_Func, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerup", _Func);
    }
    else
    {
      this.on("pointerup", _Func);
    }   
  }

  /**
   * Function to bind new logic to the idle event
   * 
   * @param {Function} _Func
   * @param {boolean} _Once
   */
  bindOnDown(_Func, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerdown", _Func);
    }
    else
    {
      this.on("pointerdown", _Func);
    }   
  }

  /**
   * Function to bind new logic to the hover event
   * 
   * @param {Function} _Func
   * @param {boolean} _Once
   */
  bindOnHover(_Func, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerover", _Func);
    }
    else
    {
      this.on("pointerover", _Func);
    } 
  }

  /**
   * Function to bind new logic to the pointer out event
   * 
   * @param {Function} _Func
   * @param {boolean} _Once
   */
  bindOnOut(_Func, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerout", _Func);
    }
    else
    {
      this.on("pointerout", _Func);
    } 
  }
  
  /**
   * Function to bind new logic to drag event
   * 
   * @param {Function} _Func
   * @param {boolean} _Once
   */
  bindOnDrag(_Func, _Once = false)
  {
    if(_Once)
    {
      this.once("drag", _Func);
    }
    else
    {
      this.on("drag", _Func);
    } 
  }

  /**
   * Function to bind new logic to pressed idle event
   * 
   * @param {Function} _Func
   * @param {boolean} _Once
   */
  bindOnPressed(_Func, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerup", function()
      {
        if(this.m_DownFlag)
        {
          _Func();
        }
      }.bind(this));
    }
    else
    {
      this.on("pointerup", function()
      {
        if(this.m_DownFlag)
        {
          _Func();
        }
      }.bind(this));
    } 
  }

  /**
   * Enable/disable the current button listeners
   * 
   * @param {boolean} _Switch
   */
  setEnable(_Switch)
  {
    this.m_EnableFlag = _Switch && 
                this.m_TypeID != getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType &&
                this.m_TypeID != getGameConfigParam("smSpecialSymbolConfig")[0]._openSymbolType;

    if(this.input)
    {
      // Set hit area
      if(this.m_EnableFlag)
      {
        this.setInteractive();
      }

      // Remove hit area
      else
      {
        this.disableInteractive();
      }
    }
  }

  /**
   * Play a symbol animation according to current type and the given symbol anim state
   * idle, spin, stop, slamStop, win, land
   * 
   * @param {string} _State
   */
  playStateAnim(_State) 
  {
    // avoid unused symbols
    if(this.m_TypeID < 0 || _State == "" || _State ==  " ")
    {
      return;
    }

    // reset active state
    this.setActive(true);
    
    // update symbol state
    this.m_State = _State;

    if(this.m_State == "idle" || this.m_State == "lazy")
    {
      if(this.m_TypeID == getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType)
      {
        this.m_State = "noAlign"
      }
      else if(this.m_TypeID == getGameConfigParam("smSpecialSymbolConfig")[0]._openSymbolType)
      {
        this.m_State = "openIdle"
      }
    }
    
    // anim key
    let symbolKey = (this.m_TypeID < 10 ? "0" + this.m_TypeID : this.m_TypeID);

    // reset spine obj
    if(this.m_SpineObj._TypeID != this.m_TypeID)
    {
      this.m_SpineObj._TypeID = this.m_TypeID;

      if(window.stResMngr.spineDataReady(symbolKey.toString()))
      {
        this.m_SpineObj.setSkeleton(symbolKey.toString());
        this._setFollowLoop();
      }
    }

    // update settings
    if(window.stResMngr.m_PostLoadComplete)
    {
      // update dictionary
      if(this.m_AnimDictionary == null || this.m_AnimDictionary == undefined)
      {
        this.m_AnimDictionary = window.stResMngr.getSymbolAnimDictionaryByTypeID(this.m_TypeID);
      }

      // reset layers
      this._clear();

      // Background
      this._playBackground(symbolKey + "_" + this.m_State + "Background");

      // Ground
      this._playGround(symbolKey + "_" + this.m_State + "Ground");

      // Foreground
      this._playForeground(symbolKey + "_" + this.m_State + "Foreground");
    }
    else
    {
      if(this.m_SpineObj.isReady() && 
         (this.m_TypeID == getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType || 
          this.m_TypeID == getGameConfigParam("smSpecialSymbolConfig")[0]._openSymbolType))
      {
        this._playGround(symbolKey + "_" + this.m_State + "Ground");
      }
      else
      {
        if(this.m_SpineObj.isReady() && this.m_State == "disable")
        {
          this._playGround(symbolKey + "_" + this.m_State + "Ground");
        }
        else
        {
          window.stResMngr.setTextureToSprite(this.m_Ground, (this.m_TypeID < 10 ? "0" + 
                                              this.m_TypeID : this.m_TypeID) + "_idleGround_00");
          this.add(this.m_Ground);
        }
      }
    }

    // add debug shape
    if(getGameConfigParam("debugInteractive"))
    {
      this.add(this.m_DebugShape);
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Sets this symbol as interactive and creates it"s custom hit area
   */
  _setHitArea()
  {
    // -- For rect hit area
    let posX = -getGameConfigParam("smRelativeSymbolSize")[0] * 0.5;
    let posY = -getGameConfigParam("smRelativeSymbolSize")[1] * 0.5;
    let width = getGameConfigParam("smRelativeSymbolSize")[0];
    let height = getGameConfigParam("smRelativeSymbolSize")[1];

    // Erase the last shape
    if(getGameConfigParam("debugInteractive"))
    {
      this.m_DebugShape.clear();
      this.m_DebugShape.setTexture();
      this.m_DebugShape.lineStyle(5, getGameConfigParam("debugInteractiveColor"), 1.0);
      this.m_DebugShape.fillStyle(getGameConfigParam("debugInteractiveColor"), 0.3);
      this.m_DebugShape.fillRect(posX, posY, width, height);
    }

    // set hit area
    if(this.input == null)
    {
      this.m_HitGeom = new Phaser.Geom.Rectangle(posX, posY, width, height);
    }
    else
    {
      this.input.hitArea.setTo(posX, posY, width, height);
    }

    // Set input whit custom settings
    if(this.input == null && this.m_HitGeom != null)
    {
      this.setInteractive(
      { 
        hitArea : this.m_HitGeom,
        hitAreaCallback : this.m_HitGeom.constructor.Contains, 
        useHandCursor : true,
        draggable : true
      });
    }
  }

  /**
   * Event to handle whe the button is down
   */
  _onDown()
  {
    this.m_DownFlag = true;
  }

  /**
   * Event to handle whe the button is out
   */
  _onOut()
  {
    this.m_DownFlag = false;
  }

  /**
   * play anim on ground layer
   * 
   * @param {string} _AnimKey
   */
  _playGround(_AnimKey)
  {
    if(this.m_SpineObj.hasAnim(_AnimKey))
    {
      this.m_Ground.anims.stop();
      this.m_SpineObj.play(_AnimKey, false, false);      
      this.add(this.m_SpineObj);

      this.m_Ground.setActive(false);
      this.m_Ground.visible = false;
    }
    else
    {
      if(this.m_SpineObj)
      {
        this.m_SpineObj.stop();
      }
      this.m_Ground.play(_AnimKey);
      this.add(this.m_Ground);

      this.m_Ground.setActive(true);
      this.m_Ground.visible = true;
    }
  }

  /**
   * Set the follow loop animation
   */
  _setFollowLoop()
  {
    if(!this.m_SpineObj.isReady())
    {
      return;
    }

    this.m_SpineObj.m_SpineObj.on("complete", function()
    {
      let symbolKey = (this.m_TypeID < 10 ? "0" + this.m_TypeID : this.m_TypeID);

      if(this.m_TypeID == getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType || 
         this.m_TypeID == getGameConfigParam("smSpecialSymbolConfig")[0]._openSymbolType)
      {
        if(this.m_State == "align")
        {
          this.m_SpineObj.play(symbolKey + "_alignIdleGround", true, true);
        }
        else if(this.m_State == "land")
        {
          this.m_SpineObj.play(symbolKey + "_noAlignGround", true, true);
        }
        else if(this.m_State == "open")
        {
          this.m_SpineObj.play(symbolKey + "_openIdleGround", true, true);
        }
        else if(this.m_State == "openIdle")
        {
          this.m_SpineObj.play(symbolKey + "_openIdleGround", true, true);
        }
        else if(this.m_State == "win")
        {
          this.m_SpineObj.play(symbolKey + "_winGround", true, true);
        }
        else if(this.m_State == "noAlign")
        {
          this.m_SpineObj.play(symbolKey + "_noAlignGround", true, true);
        }
      }
      else
      {
        if(this.m_State == "win")
        {
          this.m_SpineObj.play(symbolKey + "_winGround", true, true);
        }
        else if(this.m_State == "idle")
        {
          this.m_SpineObj.play(symbolKey + "_idleGround", true, true);
        }
      }
    }.bind(this));
  }

  /**
   * remove the objects from display list 
   */
  _clear()
  {
    super._clear();

    this.m_Scene.children.remove(this.m_SpineObj);
    this.m_SpineObj.stop();
  }
}
