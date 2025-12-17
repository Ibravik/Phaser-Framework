
import Phaser from "phaser";
import { logError, getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * interactive object is a base class to deribate others like button or checkbox
 *
 * @class stInteractiveObj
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
     * interactive Type string nomenclature
     *
     * @name m_NomID
     * @type {string}
     */
    this.m_NomID = null;

    /**
     * Visual input representation
     * 
     * @name m_ButtonContainer
     * @type {Phaser.GameObjects.Container}
     */
		this.m_ButtonContainer = null;
    
		/**
     * Visual input representation
     * 
     * @name m_ButtonGround
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_ButtonGround = null;

    /**
     * Debug graphic representation
     * 
     * @name m_DebugShape
     * @type {Phaser.GameObjects.Graphics}
     */
		this.m_DebugShape = null;
		
		/**
     * Button string state
     * 
     * @name m_ButtonStateStr
     * @type {string}
     */
    this.m_ButtonStateStr = "idle";

    /**
     * Enable flag
     *
     * @name m_EnableFlag
     * @type {boolean}
     */
		this.m_EnableFlag = true;

    /**
     * obj settings
     * 
     * @name m_Settings
     * @type {Object}
     */
    this.m_Settings = null;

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
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Init
	 * 
	 * @param {string} _InteractiveType -Button type
   * @param {string} _ObjKey
   * @param {string} _UIKey
   */
  init(_InteractiveType, _ObjKey, _UIKey)
  {
    // Assign object key
    this.m_ObjKey = _ObjKey;

    // Assign the ui key
    this.m_UIKey = _UIKey;
    
		// Save the interactive type nomenclature
		this.m_NomID = _InteractiveType;

		// Create the button elements
		this.m_ButtonContainer = this.m_Scene.make.container();
		this.add(this.m_ButtonContainer);

    this.m_ButtonGround = this.m_Scene.make.sprite();
    if(getGameConfigParam("debugInteractive"))
    {
      this.m_DebugShape = this.m_Scene.make.graphics();
    }
    
    // Set basic interactions
    this.m_ButtonContainer.on("pointerdown", this._onDown.bind(this));
    this.m_ButtonContainer.on("pointerup", this._onUp.bind(this));
    this.m_ButtonContainer.on("pointerout", this._onOut.bind(this));
    this.m_ButtonContainer.on("pointerover", this._onOver.bind(this));
  }

  /**
   * Sets obj configuration
   * 
   * @param {JSON} _Settings 
   */
  setSettings(_Settings)
  {
    // Set settings
		this.m_Settings = _Settings;
    this.x = this.m_Settings["cx"];
    this.y = this.m_Settings["cy"];

    // Set hit area
    let json = "st";
    switch (this.m_NomID) 
    {
      case "cb":
        json += "CheckBox";
      break;
      case "btn":
        json += "Button";
      break;
      case "sldr":
        json += "Slider";
      break;
    }
    this._setHitArea(window.stResMngr.getHitArea(json + "HitAreaConfig", 
                                                 this.m_UIKey + "_" + this.m_ObjKey)); 

    // play anim
    this._changeAsset();
  }
  
  
  /**
   * Function to bind new logic to the idle event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnUp(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.m_ButtonContainer.once("pointerup", _Callback);
    }
    else
    {
      this.m_ButtonContainer.on("pointerup", _Callback);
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
      this.m_ButtonContainer.once("pointerdown", _Callback);
    }
    else
    {
      this.m_ButtonContainer.on("pointerdown", _Callback);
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
      this.m_ButtonContainer.once("pointerover", _Callback);
    }
    else
    {
      this.m_ButtonContainer.on("pointerover", _Callback);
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
      this.m_ButtonContainer.once("pointerout", _Callback);
    }
    else
    {
      this.m_ButtonContainer.on("pointerout", _Callback);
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
      this.m_ButtonContainer.once("drag", _Callback);
    }
    else
    {
      this.m_ButtonContainer.on("drag", _Callback);
    } 
  }

  /**
   * Function to bind new logic to pressed idle event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnPressed(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.m_ButtonContainer.once("pointerup", function()
      {
        if(this.m_DownFlag)
        {
          _Callback();
        }
      }.bind(this));
    }
    else
    {
      this.m_ButtonContainer.on("pointerup", function()
      {
        if(this.m_DownFlag)
        {
          _Callback();
        }
      }.bind(this));
    } 
  }

  /**
   * Function to bind new logic to drag event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnDragEnter(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.m_ButtonContainer.once("dragenter", _Callback);
    }
    else
    {
      this.m_ButtonContainer.on("dragenter", _Callback);
    } 
  }

  /**
   * Function to bind new logic to drag event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnDragEnd(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.m_ButtonContainer.once("dragend", _Callback);
    }
    else
    {
      this.m_ButtonContainer.on("dragend", _Callback);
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
    if(this.m_ButtonContainer.input)
    {
      // Set hit area
      if(this.m_EnableFlag)
      {
        this.m_ButtonContainer.setInteractive();
        this._changeAsset();
      }

      // Remove hit area
      else
      {
        this.m_ButtonContainer.disableInteractive();
        this._changeAsset();
      }
    }
  }

  /**
   * get enable flag
   */
  getEnable()
  {
    return this.m_EnableFlag;
  }

  /**
   * coloring the button with given color
   * 
   * @param {int} _Color -Config data of the current hit area
   */
  setTint(_Color)
  {
    this.m_ButtonGround.setTint(_Color);
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    super.setActive(_Active);
		this.m_ButtonContainer.setActive(_Active);
    this.m_ButtonGround.setActive(_Active);

    if(_Active)
    {
      this.m_ButtonContainer.add(this.m_ButtonGround);

      if(getGameConfigParam("debugInteractive"))
      {
        this.m_ButtonContainer.add(this.m_DebugShape);
      }
    }
    else
    {
      this.m_ButtonContainer.removeAll();

      this.m_Scene.children.remove(this.m_ButtonGround);
      if(getGameConfigParam("debugInteractive"))
      {
        this.m_Scene.children.remove(this.m_DebugShape);
      }
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Play animation according to current state
   */
  _changeAsset()
  {
    // try with state sprite
    let key = this.m_UIKey + "_" + this.m_ObjKey + "_" + this.m_NomID + "_";
    if(this.m_EnableFlag)
    {
      key += this.m_ButtonStateStr + "_";
    }
    else
    {
      key += "disable" + "_"; 
    }
    key += window.stResMngr.m_Res;
    
    // If the animation exist, play it
    let info = window.stResMngr.getTextureInfo(key);
    if(!info)
    {
      info = window.stResMngr.getTextureInfo(this.m_UIKey + "_" + this.m_ObjKey + "_" + 
                                             this.m_NomID + "_idle_" + window.stResMngr.m_Res);
    }

    if(info)
    {
      this.m_ButtonGround.setTexture(info.key, info.frame);
    }
    else
    {
      window.stResMngr.setTextureToSprite(this.m_ButtonGround, "error");
    }
  }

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
    // Erase the last shape
    if(getGameConfigParam("debugInteractive"))
    {
      this.m_DebugShape.clear();
      this.m_DebugShape.lineStyle(5, getGameConfigParam("debugInteractiveColor"), 1.0);
      this.m_DebugShape.fillStyle(getGameConfigParam("debugInteractiveColor"), 0.3);
    }

    // -- For rect hit area
    if("rect" == _Config.type)
    {
      let posX = _Config.xOffset - (_Config.width * 0.5);
      let posY = _Config.yOffset - (_Config.height * 0.5);

      if(getGameConfigParam("debugInteractive"))
      {
        this.m_DebugShape.fillRect(posX, posY, _Config.width, _Config.height);
      }

      if(this.m_ButtonContainer.input == null)
      {
				this.m_HitGeom = new Phaser.Geom.Rectangle(posX, posY, _Config.width, _Config.height);
      }
      else
      {
				this.m_ButtonContainer.input.hitArea.setTo(posX, posY, _Config.width, _Config.height);
      }
    }

    // -- For circle hit area
    else if("circle" == _Config.type)
    {
      let posX = _Config.xOffset;
      let posY = _Config.yOffset;

      if(getGameConfigParam("debugInteractive"))
      {
				this.m_DebugShape.fillCircle(posX, posY, _Config.radius);
      }

      if(this.m_ButtonContainer.input == null)
      {
				this.m_HitGeom = new Phaser.Geom.Circle(posX, posY, _Config.radius);
      }
      else
      {
				this.m_ButtonContainer.input.hitArea.setTo(posX, posY, _Config.radius);
      }
    }

    // -- For ellipse hit area
    else if("ellipse" == _Config.type)
    {
      let posX = _Config.xOffset;
      let posY = _Config.yOffset;

      if(getGameConfigParam("debugInteractive"))
      {
				this.m_DebugShape.fillEllipse(posX, posY, _Config.width, _Config.height); 
      }

      if(this.m_ButtonContainer.input == null)
      {
				this.m_HitGeom = new Phaser.Geom.Ellipse(posX, posY, _Config.width, _Config.height);     
			}
      else
      {
				this.m_ButtonContainer.input.hitArea.setTo(posX, posY, _Config.width, _Config.height);
      }
    }
    else
    {
      logError("BUTTON ERROR: INCORRECT GEOMETRY HIT AREA");
      return;
    }

    // Set input whit custom settings
    if(this.m_ButtonContainer.input == null && this.m_HitGeom != null)
    {
      this.m_ButtonContainer.setInteractive(
      { 
        hitArea : this.m_HitGeom,
        hitAreaCallback : this.m_HitGeom.constructor.Contains, 
        useHandCursor : true,
        draggable : true
      });
    }

    // update enable
    if(this.m_ButtonContainer.input)
    {
      // Set hit area
      if(this.m_EnableFlag)
      {
        this.m_ButtonContainer.setInteractive();
        this._changeAsset();
      }

      // Remove hit area
      else
      {
        this.m_ButtonContainer.disableInteractive();
        this._changeAsset();
      }
    }
  }

  /**
   * Event to handle whe the button is down
   */
  _onDown()
  {
    this.m_ButtonStateStr = "pressed";
    this.m_DownFlag = true;
    this._changeAsset();
  }

  /**
   * Event to handle whe the button is up
   */
  _onUp()
  {
    this.m_ButtonStateStr = "hover";
    this._changeAsset();
  }

  /**
   * Event to handle whe the button is hover
   */
  _onOver()
  {
    if(this.m_DownFlag)
    {
      this.m_ButtonStateStr = "pressed";
    }
    else
    {
      this.m_ButtonStateStr = "hover";
    }
    this._changeAsset();
  }

  /**
   * Event to handle whe the button is out
   */
  _onOut()
  {
    this.m_ButtonStateStr = "idle";
    this.m_DownFlag = false;
    this._changeAsset();
  }
}
