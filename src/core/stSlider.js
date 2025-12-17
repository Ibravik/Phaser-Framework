
import Phaser from "phaser";
import stInteractiveObj from "../system/stInteractiveObj";
import { getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * Slider class to manage user inputs.
 *
 * @class stSlider
 */
export default class extends stInteractiveObj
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
     * Slider"s fill bar sprite
     * 
     * @name m_BarFill
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_BarFill = null;

    /**
     * Debug graphics shape
     * 
     * @name m_BarFillDebugShape
     * @type {Phaser.GameObjects.Graphics}
     */
    this.m_BarFillDebugShape = null;

    /**
     * Slider orientation
     * 
     * @name m_BarFillOrientation
     * @type {object}
     */
    this.m_BarFillOrientation = { _x : 0, _y : 0 };

    /**
     * Slider normalized value (0-1)
     * 
     * @name m_Value
     * @type {number}
     */
    this.m_Value = 0;

    /**
     * Slider limits
     * 
     * @name m_Limits
     * @type {object}
     */
    this.m_Limits = { _min : 0, _max : 0 };

    /**
     * Current measures
     * 
     * @name m_Bound
     * @type {object}
     */
    this.m_Bound = { _width : 0, _height : 0 };

    /**
     * Flag to know if the slider is currently draged or not(Read Only)
     * 
     * @name m_DragFlag
     * @type {Boolean}
     */
    this.m_DragFlag = false;
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Initializes
   * 
   * @param {string} _ObjKey
   * @param {string} _UIKey
   */
  init(_ObjKey, _UIKey)
  {
    // Create fill bar object
    this.m_BarFill = this.m_Scene.make.sprite();
    this.m_BarFill.setOrigin(0.0, 0.5);
    this.add(this.m_BarFill);

    //-- Check box hit area
    if(getGameConfigParam("debugInteractive"))
    {
      this.m_BarFillDebugShape = this.m_Scene.make.graphics();
      this.add(this.m_BarFillDebugShape);
    }

    /**
     * Default class init
     */
    super.init("sldr", _ObjKey, _UIKey);

    // set interactive with the geometry created
    this.m_ButtonContainer.on("drag", this._onDrag.bind(this));

    // set default active 
    this.setActive(false);
  }

  /**
   * Sets obj configuration
   * 
   * @param {JSON} _Settings 
   */
  setSettings(_Settings)
  {
    /**
     * Default class setSettings
     */
    super.setSettings(_Settings);
    
    // Set orientation
    this.m_BarFillOrientation._x = this.m_Settings["width"] > this.m_Settings["height"];
    this.m_BarFillOrientation._y = this.m_Settings["height"] > this.m_Settings["width"];

    // Set object pos
    this.x = this.m_Settings["cx"];
    this.y = this.m_Settings["cy"];

    //-- Set bar fill asset
    window.stResMngr.setTextureToSprite(this.m_BarFill, this.m_UIKey + "_" + this.m_ObjKey + 
                                        "_trackFill");
    
    // Barfill settings
    if(this.m_BarFillOrientation._y > 0.0)
    {
      this.m_BarFill.setRotation((90 * Math.PI) / 180);
    } 
    else
    {
      this.m_BarFill.setRotation(0);
    }

    //-- slider area
    if(getGameConfigParam("debugInteractive"))
    {
      this.m_BarFillDebugShape.clear();
      this.m_BarFillDebugShape.lineStyle(5, getGameConfigParam("debugSliderAreaColor"), 1.0);
      this.m_BarFillDebugShape.fillStyle(getGameConfigParam("debugSliderAreaColor"), 0.3);
      this.m_BarFillDebugShape.fillRect(-this.m_Settings["width"] * 0.5, 
                                        -this.m_Settings["height"] * 0.5,
                                        this.m_Settings["width"], 
                                        this.m_Settings["height"]);
    }

    // Update internal settings
    this._updatePosAndScale();
  }

  /**
   * Returns slider Value 0-1
   */
  getValue()
  {
    return this.m_Value;
  }

  /**
   * Return true if the slider is currenlty focused on click to be draged
   */
  isDragging()
  {
    return this.m_DragFlag;
  }

  /**
   * Returns slider Value 0-1
   * 
   * @param {number} _BarFillValue
   */
  setValue(_BarFillValue)
  {
    // Set new value
    this.m_Value = _BarFillValue;

    // Update internal settings
    if(this.m_Settings)
    {
      this._updatePosAndScale();
    }
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    super.setActive(_Active);

    // update drag flag
    this.m_DragFlag = false;
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Sets this button as interactive and creates it"s custom hit area
   * 
   * @param {object} _Config -Config data of the current hit area
   * 
   * Hit area configuration
   * @property {string}   [HitAreaConfig.type]        - Hit area type (circle, elipse or rect).
   * @property {number}   [HitAreaConfig.width]       - Hit area width.
   * @property {number}   [HitAreaConfig.height]      - Hit area height.
   * @property {number}   [HitAreaConfig.radius]      - Hit area radius if is circle. 
   * @property {number}   [HitAreaConfig.xOffset]     - Hit area X center offset.
   * @property {number}   [HitAreaConfig.yOffset]     - Hit area Y center offset.
   */
  _setHitArea(_Config)
  {
    /**
     * Default class _setHitArea
     */
    super._setHitArea(_Config);

    // set limits
    this.m_Limits._min = _Config["minLimit"];
    this.m_Limits._max = _Config["maxLimit"];
  }

  /**
   * Event to handle when the button is dragged
   */
  _onDrag(pointer, dragX, dragY)
  {
    // update drag flag
    this.m_DragFlag = true;
    
    // get corrected drag
    let _min = this.m_Settings["width"] * this.m_Limits._min;
    let _max = this.m_Settings["width"] * this.m_Limits._max;
    let _w = this.m_Settings["width"] * 0.5;
    let _x = Math.min(Math.max(dragX, -_w + _min), _w - _max);
    _x += _w - _min;
    _x /= this.m_Settings["width"] - _min - _max;
    _x *= this.m_BarFillOrientation._x;

    // get corrected drag
    _min = this.m_Settings["height"] * this.m_Limits._min;
    _max = this.m_Settings["height"] * this.m_Limits._max;
    let _h = this.m_Settings["height"] * 0.5;
    let _y = Math.min(Math.max(dragY, -_h + _min), _h - _max);
    _y += _h - _min;
    _y /= this.m_Settings["height"] - _min - _max;
    _y *= this.m_BarFillOrientation._y;

    // calc drag value
    this.m_Value = _x;
    this.m_Value += _y;

    this.m_Value = Math.min(Math.max(this.m_Value, 0.0), 1.0);

    // Update settings
    this._updatePosAndScale();
  }

  /**
   * Update positions and scale
   */
  _updatePosAndScale()
  {
    // set container setting
    let _min = this.m_Settings["width"] * this.m_Limits._min;
    let _max = this.m_Settings["width"] * this.m_Limits._max;
    let _wH = this.m_Settings["width"] * 0.5;
    let _wL = this.m_Settings["width"] - _min - _max;
    this.m_ButtonContainer.x = ((-_wH + _min) + 
                                (_wL * this.m_Value)) * 
                               this.m_BarFillOrientation._x;

    _min = this.m_Settings["height"] * this.m_Limits._min;
    _max = this.m_Settings["height"] * this.m_Limits._max;
    let _hH = this.m_Settings["height"] * 0.5;
    let _hL = this.m_Settings["height"] - _min - _max;
    this.m_ButtonContainer.y = ((-_hH + _min) + 
                                (_hL * this.m_Value)) * 
                               this.m_BarFillOrientation._y;

    this.m_BarFill.setPosition(-_wH * this.m_BarFillOrientation._x,
                               -_hH * this.m_BarFillOrientation._y); 

    // set fill settings
    this.m_BarFill.setScale(this.m_Value, 1.0);
  }

  /**
   * Event to handle whe the button is down
   */
  _onDown()
  {
    /**
     * Default class _onDown
     */
    super._onDown();
  }

  /**
   * Event to handle whe the button is up
   */
  _onUp()
  {
    /**
     * Default class _onDown
     */
    super._onUp();

    // update drag flag
    this.m_DragFlag = false;
  }
}
