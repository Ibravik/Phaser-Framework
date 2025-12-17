
import Phaser from "phaser";
import stText from "./stText";
import st9Slice from "./st9Slice";

/**
 * @classdesc
 * Text input, to handle text input
 *
 * @class stTextInput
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
     * Object key assigned by UI
     *
     * @name m_ObjKey
     * @type {string}
     */
    this.m_ObjKey = null;

    /**
     * key of UI objject owner
     *
     * @name m_UIKey
     * @type {string}
     */
    this.m_UIKey = null;

    /**
     * Current configuration
     * 
     * @name m_Settings
     * @type {Object}
     */
    this.m_Settings = null;

    /**
     * 9slice obj
     * 
     * @name m_Background
     * @type {st9Slice}
     */
    this.m_Background = null;

    /**
     * text obj
     * 
     * @name m_Text
     * @type {stText}
     */
    this.m_Text = null;

    /**
     * Event handler
     * 
     * @name m_Handler
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Handler = null;
    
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
     * @name m_FocusFlag
     * @type {Boolean}
     */
    this.m_FocusFlag = false;

    /**
     * hover flag
     * 
     * @name m_HoverFlag
     * @type {Boolean}
     */
    this.m_HoverFlag = false;

    /**
     * Text in string to show
     *
     * @name m_String
     * @type {string}
     */
    this.m_String = "";

    /**
     * Enable flag
     *
     * @name m_EnableFlag
     * @type {boolean}
     */
    this.m_EnableFlag = false;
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

    // assign UI key
    this.m_UIKey = _UIKey;
    
    // create 9slice obj
    this.m_Background = new st9Slice(this.m_Scene);
    this.m_Background.init(this.m_ObjKey, this.m_UIKey);
    this.add(this.m_Background);

    // create text obj
    this.m_Text = new stText(this.m_Scene);
    this.m_Text.init(this.m_ObjKey, this.m_UIKey);
    this.add(this.m_Text);

    // Event handler
    this.m_Handler = this.m_Scene.make.container();
    this.m_Handler._id = this.m_ObjKey;

    // Set basic interactions
    this.m_Handler.on("pointerover", this._onIn.bind(this));
    this.m_Handler.on("pointerdown", this._onDown.bind(this));
    this.m_Handler.on("pointerout", this._onOut.bind(this));
    this.m_Scene.input.on("pointerup", this._onPressed.bind(this));
		this.add(this.m_Handler);
    
    // key even handler
    this.m_Scene.input.keyboard.on("keydown", this._getKeyDown.bind(this));

    // enable test for editing
    this.setEnable(true);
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

    // Set text final position
    this.setPosition(this.m_Settings["x"], this.m_Settings["y"]);

    // custom local settings
    let settings = { layer: _Settings["layer"],
                     width: _Settings["width"],
                     height: _Settings["height"],
                     groupOwner: _Settings["groupOwner"],
                     y: 0,
                     x: 0 };

    // update text settings
    this.m_Text.setSettings(settings);

    // update 9slice settings
    this.m_Background.setSettings(settings);

    // update hit area settings
    this._setHitArea();
  }

  /**
   * Set the text inpuit focus flag
   * 
   * @param {Boolean} _FocusFlag
   */
  setFocusFlag()
  {
    return this.m_FocusFlag;
  }
  
  /**
   * Return current string
   */
  getString()
  {
    return this.m_String;
  }

  /**
   * Set new string
   * 
   * @param {String} _String 
   */
  setString(_String)
  {
    this.m_String = "";
    this.m_String += _String;
    this.m_Text.setString(this.m_String + (this.m_FocusFlag ? "|" : ""));
  }

  /**
   * Return if the text inpuit is focus and change flag
   */
  getFocusFlag()
  {
    return this.m_FocusFlag;
  }

  /**
   * Set new style from jscon config
   * 
   * @param {JSON} _Style
   */
  setStyleFromJson(_Style)
  {
    this.m_Text.setStyleFromJson(_Style);
  }

  /**
   * coloring the 9slice with given color
   * 
   * @param {int} _Color -Config data of the current hit area
   */
  setTint(_Color)
  {
    this.m_Background.setTint(_Color);
  }

  
  /**
   * Function to bind new logic to the idle event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnUp(_Callback, _Once = false)
  {
    this.m_Text.bindOnUp(_Callback, _Once);
  }

  /**
   * Function to bind new logic to the idle event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnDown(_Callback, _Once = false)
  {
    this.m_Text.bindOnDown(_Callback, _Once);
  }

  /**
   * Function to bind new logic to the hover event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnHover(_Callback, _Once = false)
  {
    this.m_Text.bindOnHover(_Callback, _Once);
  }

  /**
   * Function to bind new logic to the pointer out event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnOut(_Callback, _Once = false)
  {
    this.m_Text.bindOnOut(_Callback, _Once);
  }
  
  /**
   * Function to bind new logic to drag event
   * 
   * @param {Function} _Callback
   * @param {boolean} _Once
   */
  bindOnDrag(_Callback, _Once = false)
  {
    this.m_Text.bindOnDrag(_Callback, _Once);
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    super.setActive(_Active);
    this.m_Background.setActive(_Active);
    this.m_Text.setActive(_Active);
    this.m_Handler.setActive(_Active);
  }

  /**
   * Enable/disable the current button listeners
   * 
   * @param {boolean} _Switch
   */
  setEnable(_Switch)
  {
    this.m_Text.setEnable(this.m_EnableFlag);

    if(this.m_EnableFlag == _Switch)
    {
      return;
    }

    this.m_EnableFlag = _Switch;
    if(this.m_Handler.input)
    {
      // Set hit area
      if(this.m_EnableFlag)
      {
        this.m_Handler.setInteractive();
      }

      // Remove hit area
      else
      {
        this.m_Handler.disableInteractive();
      }
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Set text input container hit area
   */
  _setHitArea()
  {
    if(this.m_Handler.input == null)
    {
      this.m_HitGeom = new Phaser.Geom.Rectangle(0, 
                                                 0, 
                                                 this.m_Settings["width"], 
                                                 this.m_Settings["height"]);

      this.m_Handler.setInteractive(
      { 
        hitArea : this.m_HitGeom,
        hitAreaCallback : this.m_HitGeom.constructor.Contains, 
        useHandCursor : true,
        draggable : false
      });
    }
    else
    {
      this.m_Handler.input.hitArea.setTo(0, 
                                         0, 
                                         this.m_Settings["width"], 
                                         this.m_Settings["height"]);
    }

    // update enable
    if(this.m_Handler.input)
    {
      // Set hit area
      if(this.m_EnableFlag)
      {
        this.m_Handler.setInteractive();
      }

      // Remove hit area
      else
      {
        this.m_Handler.disableInteractive();
      }
    }
  }

  /**
   * Event to handle whe the button is hover
   */
  _onIn()
  {
    if(!this.m_EnableFlag)
    {
      this.m_HoverFlag = false;

      return;
    }
    this.m_HoverFlag = true;
  }

  /**
   * Event to handle whe the button is down
   */
  _onDown()
  {
    if(!this.m_EnableFlag)
    {
      this.m_FocusFlag = false;
      
      return;
    }
    this.m_FocusFlag = true;
    this.m_Text.setString(this.m_String + "|");
  }

  /**
   * Event to handle whe the button is hover
   */
  _onOut()
  {
    this.m_HoverFlag = false;
  }

  /**
   * Event to handle whe the button is down
   */
  _onPressed()
  {
    if(!this.m_EnableFlag)
    {
      this.m_Text.setString(this.m_String);
      
      return;
    }

    this.m_FocusFlag = this.m_HoverFlag;
    if(!this.m_HoverFlag)
    {
      this.m_Text.setString(this.m_String);
    }
  }

  /**
   * Event to handle whe the button is down
   * 
   * @param {Object} _Event
   */
  _getKeyDown(_Event)
  {
    if(!this.m_EnableFlag)
    {
      return;
    }

    if(this.m_FocusFlag)
    {
      if(_Event.key == "CapsLock" || 
         _Event.key == "Shift" ||    
         _Event.key == "ContextMenu" || 
         _Event.key == "Alt" || 
         _Event.key == "Meta" || 
         _Event.key == "ArrowLeft" ||
         _Event.key == "ArrowRight" ||
         _Event.key == "ArrowUp" ||
         _Event.key == "ArrowDown" || 
         _Event.key == "Escape" || 
         _Event.key == "F1" ||
         _Event.key == "F2" ||
         _Event.key == "F3" ||
         _Event.key == "F4" ||
         _Event.key == "F5" ||
         _Event.key == "F6" ||
         _Event.key == "F7" ||
         _Event.key == "F8" ||
         _Event.key == "F9" ||
         _Event.key == "F10" ||
         _Event.key == "F11" ||
         _Event.key == "F12" ||
         _Event.key == "Home" ||
         _Event.key == "End" ||
         _Event.key == "PageUp" ||
         _Event.key == "PageDown" ||
         _Event.key == "NumLock" ||
         _Event.key == "AltGraph" || 
         _Event.key == "Tab" || 
         _Event.key == "Control" || 
         _Event.key == "Dead" || 
         _Event.key == "Insert" || 
         _Event.key == "Clear")
      {
        return;
      }
      else if(_Event.key == "Delete")
      {
        this.m_String = "";
        this.m_Text.setString(this.m_String + "|");
      }
      else if(_Event.key == "Enter")
      {
        this.m_FocusFlag = false;
        this.m_Text.setString(this.m_String);
      }
      else if(_Event.key == "Backspace")
      {
        this.m_String = this.m_String.slice(0, -1);
        this.m_Text.setString(this.m_String + "|");
      }
      else if(_Event.code == "KeyC" && _Event.ctrlKey)
      {
        navigator.clipboard.writeText(this.m_String);
      }
      else if(_Event.code == "KeyV" && _Event.ctrlKey)
      {
        navigator.clipboard.readText().then(this._pasteString.bind(this));
      }
      else if(!_Event.ctrlKey)
      {
        this.m_String += _Event.key;
        this.m_Text.setString(this.m_String + "|");
      }
    }
  }

  /**
   * Paste string in text input
   * 
   * @param {Object} _Text
   */
  _pasteString(_Text)
  {
    if(!this.m_EnableFlag)
    {
      return;
    }

    this.m_String += _Text;
    this.m_Text.setString(this.m_String + "|");
  }
}

