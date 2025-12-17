
import Phaser from "phaser";
import { getGameConfigParam, logWarning, clamp } from "../utilities/stUtilities";

/**
 * @classdesc
 * 9slice interface
 *
 * @class st9Slice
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
    super(_Scene);
    _Scene.add.existing(this);

    /**
     * Save instance of assigned scene to future var declarations
     *
     * @name m_Scene
     * @type {Phaser.Scene}
     */
    this.m_Scene = _Scene;

    /**
     * key of UI objject owner
     *
     * @name m_UIKey
     * @type {string}
     */
    this.m_UIKey = null;

    /**
     * Object key assigned by UI
     *
     * @name m_ObjKey
     * @type {string}
     */
    this.m_ObjKey = null;

    /**
     * Current configuration
     * 
     * @name m_Settings
     * @type {object}
     */
    this.m_Settings = null;

    /**
     * 9slice object
     * 
     * @name m_9Slice
     * @type {NineSlice}
     */
    this.m_9Slice = null;

    /**
     * Style reference
     *
     * @name m_Style
     * @type {Object}
     */
    this.m_Style = null;

    /**
     * Hit area config
     * 
     * @name m_HitGeom
     * @type {Object}
     */
    this.m_HitGeom = null;

    /**
     * Enable flag
     *
     * @name m_EnableFlag
     * @type {Boolean}
     */
		this.m_EnableFlag = false;

    /**
     * 9 slice scale in w/h
     *
     * @name m_9SliceScale
     * @type {Object}
     */
		this.m_9SliceScale = { x: 1, y: 1 };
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
    // Assign object key
    this.m_ObjKey = _ObjKey;

    // Assign the ui key
    this.m_UIKey = _UIKey;

    // Set 9slice style
    this._setStyle();

    // get corners
    let corners = [this.m_Style["top"], 
                   this.m_Style["right"], 
                   this.m_Style["bottom"], 
                   this.m_Style["left"]];

    // Create 9Slice object
    let asset = window.stResMngr.getTextureInfo(this.m_Style["key"]);
    if(!asset)
    {
      let style = window.stResMngr.get9SliceStyleBy9SliceID("default");
      asset = window.stResMngr.getTextureInfo(style["key"]);

      if(getGameConfigParam("debug9Slice"))
      {
        logWarning("9Slice ID : " + this.m_ObjKey + "does not have asset, default was used");
      }
    }    
    this.m_9Slice = this.m_Scene.make.nineslice(0, 0, 0, 0, asset, corners);

    //-- Debug Area
    if(getGameConfigParam("debug9Slice"))
    {
      this.m_Shape = this.m_Scene.make.graphics();
    }

    // default active
    this.setActive(false);
  }

  /**
   * Sets group configuration
   * 
   * @param {JSON} _Settings 
   */
  setSettings(_Settings)
  {
    // Update setings
    this.m_Settings = _Settings;

    // Set position
    this.setPosition(this.m_Settings["x"], this.m_Settings["y"]);

    // Erase the last shape
    if(getGameConfigParam("debug9Slice"))
    {
      this.m_Shape.clear();
      this.m_Shape.setTexture();
      this.m_Shape.lineStyle(5, getGameConfigParam("debug9SliceColor"), 1.0);
      this.m_Shape.fillStyle(getGameConfigParam("debug9SliceColor"), 0.3);
      this.m_Shape.fillRect(0, 0, this.m_Settings["width"], this.m_Settings["height"]);
    }

    // resize 9slice
    this.setSizeByScale(this.m_9SliceScale.x, this.m_9SliceScale.y);

    // reset hit area
    this._setHitArea();
  }

  /**
   * coloring the button with given color
   * 
   * @param {int} _Color -Config data of the current hit area
   */
  setTint(_Color)
  {
    this.m_9Slice.setTint(_Color);
  }

  /**
   * Allow to set a size based on a scale(0-1) to the current settings that
   * transporter set in the object 
   * 
   * @param {Number} _wScale 
   * @param {Number} _hScale 
   */
  setSizeByScale(_wScale, _hScale)
  {
    this.m_9SliceScale.x = clamp(_wScale, 0, 1);
    this.m_9SliceScale.y = clamp(_hScale, 0, 1);

    if (this.m_Settings && this.m_9Slice)
    {
      let minSize = this.m_9Slice.sliceConfig.minSizing;

      let w = Math.min(this.m_Settings["width"] * _wScale, this.m_Settings["width"]) | 0;
      let h = Math.min(this.m_Settings["height"] * _hScale, this.m_Settings["height"] | 0);

      w = Math.max(w, minSize.width);
      h = Math.max(h, minSize.height);

      this.m_9Slice.resize(w,h);
    }    
  }

  /**
   * Function to bind new logic to the idle event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnIdle(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerup", _Callback);
    }
    else
    {
      this.on("pointerup", _Callback);
    }   
  }

  /**
   * Function to bind new logic to the idle event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnDown(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerdown", _Callback);
    }
    else
    {
      this.on("pointerdown", _Callback);
    }   
  }

  /**
   * Function to bind new logic to the hover event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnHover(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerover", _Callback);
    }
    else
    {
      this.on("pointerover", _Callback);
    } 
  }

  /**
   * Function to bind new logic to the pointer out event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnOut(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerout", _Callback);
    }
    else
    {
      this.on("pointerout", _Callback);
    } 
  }
  
  /**
   * Function to bind new logic to drag event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnDrag(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.m_Pharagraph.once("drag", _Callback);
    }
    else
    {
      this.m_Pharagraph.on("drag", _Callback);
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
		this.m_9Slice.setActive(_Active);

    if(_Active)
    {
      this.add(this.m_9Slice);
      if(getGameConfigParam("debug9Slice"))
      {
        this.add(this.m_Shape);
      }
    }
    else
    {
      this.removeAll();

      this.m_Scene.children.remove(this.m_9Slice);
      if(getGameConfigParam("debug9Slice"))
      {
        this.m_Scene.children.remove(this.m_Shape);
      }
    }
  }
  
  /**
   * Enable/disable the current button listeners
   * 
   * @param {boolean} _Switch
   */
  setEnable(_Switch)
  {
    if(this.m_EnableFlag == _Switch)
    {
      return;
    }

    this.m_EnableFlag = _Switch;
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

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Sets this UI as interactive and creates it"s custom hit area
   */
  _setHitArea()
  {
    // set the config inputs
    if(this.input == null)
    {
      this.m_HitGeom = new Phaser.Geom.Rectangle(0, 0,
                                                 this.m_Settings["width"], 
                                                 this.m_Settings["height"]);
    }
    else
    {
      this.input.hitArea.setTo(0, 0,
                               this.m_Settings["width"], 
                               this.m_Settings["height"]);
    }
    
    // Set input whit custom settings
    if(this.input == null && this.m_HitGeom != null)
    {
      this.setInteractive(
      { 
        hitArea : this.m_HitGeom,
        hitAreaCallback : this.m_HitGeom.constructor.Contains, 
        useHandCursor : false,
        draggable : false
      });
    }

    // update enable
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
   * Seta new style config
   */
  _setStyle()
  {
    // Set new style
    this.m_Style = window.stResMngr.get9SliceStyleBy9SliceID(this.m_UIKey + "_" + this.m_ObjKey);
  }
}

