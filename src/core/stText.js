
import stParagraph from "../system/stParagraph";
import { getText, getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * A text class to be used in any language.
 *
 * @class stText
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
     * Save instance of assigned scenne to future var declarations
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
     * Text to display
     *
     * @name m_Text
     * @type {string}
     */
    this.m_Text = null;

    /**
     * Current configuration
     * 
     * @name m_Settings
     * @type {object}
     */
    this.m_Settings = null;

    /**
     * Text width
     * 
     * @name m_Width
     * @type {number}
     */
    this.m_Width = 0;

    /**
     * Text height
     * 
     * @name m_Height
     * @type {number}
     */
    this.m_Height = 0;

    /**
     * Real Text width
     * 
     * @name m_RealWidth
     * @type {number}
     */
    this.m_RealWidth = 0;

    /**
     * RealText height
     * 
     * @name m_RealHeight
     * @type {number}
     */
    this.m_RealHeight = 0;

    /**
     * Pharagraph container
     * 
     * @name m_Pharagraph
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Pharagraph = null;

    /**
     * Just to know the letter average sizes
     *
     * @name m_Dummy
     * @type {Phaser.GameObjects.text}
     */
    this.m_Dummy = null;

    /**
     * Pharagraph spacing (1 is the height of the dummy)
     *
     * @name m_PharagraphSpacing
     * @type {number}
     */
    this.m_PharagraphSpacing = 0;

    /**
     * Style reference
     *
     * @name m_Style
     * @type {textStyle}
     */
    this.m_Style = null;

    /**
     * Debug graphics shape
     * 
     * @name m_Shape
     * @type {Phaser.GameObjects.Graphics}
     */
    this.m_Shape = null;

    /**
     * Enable flag
     *
     * @name m_EnableFlag
     * @type {boolean}
     */
    this.m_EnableFlag = false;
    
    /**
     * Hit area config
     * 
     * @name m_HitGeom
     * @type {Object}
     */
    this.m_HitGeom = null;

    /**
     * Local active flag
     *
     * @name m_ActiveFlag
     * @type {boolean}
     */
    this.m_ActiveFlag = false;
  }

  /************************************************************************/
	/* Public class fn                                                      */
  /************************************************************************/
  /**
   * Initializes the text
   * 
   * @param {string} _ObjKey
   */
  init(_ObjKey)
  {
    // Assign object key
    this.m_ObjKey = _ObjKey;

    // Create internal container for pharagrah
    this.m_Pharagraph = this.m_Scene.make.container();
    
    //-- Check box hit area
    if(getGameConfigParam("debugText"))
    {
      this.m_Shape = this.m_Scene.make.graphics();
    }

    // assign the new text
    this.setString(getText(this.m_ObjKey));	

    // assign the new style
    this.setStyleFromJson(window.stResMngr.getTextStyleByTextID(this.m_ObjKey));

    // update dummy reference
    this._setDummy();
  }

  /**
   * Sets text configuration
   * 
   * @param {JSON} _Settings 
   */
  setSettings(_Settings)
  {
    // avoid bad settings
    if(null == _Settings)
    {
      return;
    }

    // Set text final position
    this.setPosition(_Settings["x"] + (_Settings["width"] * 0.5), 
                     _Settings["y"] + (_Settings["height"] * 0.5));

    // Erase the last shape
    if(getGameConfigParam("debugText"))
    {
      this.m_Shape.clear();
      this.m_Shape.lineStyle(5, getGameConfigParam("debugTextColor"), 1.0);
      this.m_Shape.fillStyle(getGameConfigParam("debugTextColor"), 0.1);
      this.m_Shape.fillRect(-_Settings["width"] * 0.5, -_Settings["height"] * 0.5, 
                            _Settings["width"], _Settings["height"]);
    }

    //-- Create text
    if (this.m_Settings == null)
    {
      this.m_Settings = _Settings;
      this._createText();
    }
    else
    {
      this.m_Settings = _Settings;
    }
    
    // align text
    this._alignText();
    
    // re scale
    this.setActive(this.m_ActiveFlag);
  }

  /**
   * Sets text to display
   * 
   * @param {string} _text -Text to display
   */
  setString(_text)
  {
    // avoid bad text :S
    if (this.m_Text == _text)
    {
      return;
    }

    //-- Set text
    this.m_Text = _text;
    
    // update dummy reference
    window.stGame.renderer.gl.pixelStorei(window.stGame.renderer.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    //-- Create text
    this._createText();

    // align new text
    this._alignText();

    // update if the text change
    this.setActive(this.m_ActiveFlag);
  }

  /**
   * Set new style from jscon config
   * 
   * @param {JSON} _Style
   */
  setStyleFromJson(_Style)
  {
    if(this.m_Style === _Style)
    {
      return;
    }

    // clean pharagraph
    for(let i = 0; i < this.m_Pharagraph.length; ++i)
    {
      this.m_Pharagraph.getAt(i).clear();
    }
    this.m_Pharagraph.removeAll(true);

    // Set new style
    this.m_Style = _Style;
    
    // update dummy reference
    this._setDummy();

    //-- Create text
    this._createText();

    // align new text
    this._alignText();

    // update if thye text change
    this.setActive(this.m_ActiveFlag);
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
      this.m_Pharagraph.once("pointerup", _Callback);
    }
    else
    {
      this.m_Pharagraph.on("pointerup", _Callback);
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
      this.m_Pharagraph.once("pointerdown", _Callback);
    }
    else
    {
      this.m_Pharagraph.on("pointerdown", _Callback);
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
      this.m_Pharagraph.once("pointerover", _Callback);
    }
    else
    {
      this.m_Pharagraph.on("pointerover", _Callback);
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
      this.m_Pharagraph.once("pointerout", _Callback);
    }
    else
    {
      this.m_Pharagraph.on("pointerout", _Callback);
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
    if(this.m_Pharagraph.input)
    {
      // Set hit area
      if(this.m_EnableFlag)
      {
        this.m_Pharagraph.setInteractive();
      }

      // Remove hit area
      else
      {
        this.m_Pharagraph.disableInteractive();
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
   * return current text assigned
   */
  getString()
  {
    return this.m_Text;
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    this.m_ActiveFlag = _Active;
    super.setActive(_Active);

    if(this.m_Dummy)
    {
      this.m_Dummy.setActive(_Active);
    }
    this.m_Pharagraph.setActive(_Active);
    for(let i = 0; i < this.m_Pharagraph.length; ++i)
    {
      this.m_Pharagraph.getAt(i).setActive(_Active);
    }
    if(getGameConfigParam("debugText"))
    {
      this.m_Shape.setActive(_Active);
    }
    
    if(_Active)
    {
      if(this.m_Dummy)
      {
        this.add(this.m_Dummy);
      }
      this.add(this.m_Pharagraph);
      if(getGameConfigParam("debugText"))
      {
        this.add(this.m_Shape);
      }
      this._updateScale();
    }
    else
    {
      this.removeAll();

      if(this.m_Dummy)
      {
        this.m_Scene.children.remove(this.m_Dummy);
      }
      this.m_Scene.children.remove(this.m_Pharagraph);
      if(getGameConfigParam("debugText"))
      {
        this.m_Scene.children.remove(this.m_Shape);
      }
    }    
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Sets this button as interactive and creates it"s custom hit area
   */
  _setHitArea()
  {
    if(null == this.m_Text || null == this.m_Settings || null == this.m_Style)
    {
      return;
    }
    
    // -- For rect hit area
    let posX = -this.m_RealWidth * 0.5;
    let posY = -this.m_RealHeight * 0.5;

    if(this.m_Pharagraph.input == null)
    {
      this.m_HitGeom = new Phaser.Geom.Rectangle(posX, posY, this.m_RealWidth, 
                                                 this.m_RealHeight);
      this.m_Pharagraph.setInteractive(
      { 
        hitArea : this.m_HitGeom,
        hitAreaCallback : this.m_HitGeom.constructor.Contains, 
        useHandCursor : true,
        draggable : true
      });
    }
    else
    {
      this.m_Pharagraph.input.hitArea.setTo(posX, posY, this.m_RealWidth, this.m_RealHeight);
    }

    // update enable
    if(this.m_Pharagraph.input)
    {
      // Set hit area
      if(this.m_EnableFlag)
      {
        this.m_Pharagraph.setInteractive();
      }

      // Remove hit area
      else
      {
        this.m_Pharagraph.disableInteractive();
      }
    }
  }

  /**
   * Sets text to display
   */
  _updateScale()
  {
    // avoid bad scenarios
    if(null == this.m_Text || null == this.m_Settings || null == this.m_Style)
    {
      return;
    }
    
    //-- Set position and horizontal text align
    this._alignParagraphs();

    //-- Scale if is needed
    this._scaleParagraph();

    //-- Set position and horizontal text align in container
    this._alignContainer();

    // Set hit area for new scale
    this._setHitArea();
  }

  /**
   * Creates the text with the paragraphs obtained
   */
  _createText()
  {
    if(null == this.m_Text || null == this.m_Settings || null == this.m_Style)
    {
      return;
    }

    // If the style change, erase all
    for(let i = 0; i < this.m_Pharagraph.length; ++i)
    {
      this.m_Pharagraph.getAt(i).visible = false;
    }

    // paragraph to create
    let _paragraphs = this._splitInParagraphs(this._numToText(this.m_Text));

    //-- Create all the paragraphs
    for(let i = 0; i < _paragraphs.length; ++i)
    {
      // Chose paragraph to work on
      let currentParagraph = null;
      if(i < this.m_Pharagraph.length)
      {
        currentParagraph = this.m_Pharagraph.getAt(i);
        currentParagraph.visible = true;
      }
      else
      {
        currentParagraph = new stParagraph(this.m_Scene);
        this.m_Pharagraph.add(currentParagraph);
      }
      
      // Get wrapped paragraph
      let textArray = this._wrapText(_paragraphs[i]);
      
      // Create text data
      currentParagraph.createParagraph(textArray, this.m_Dummy, this.m_Style);
    }
  }

  /**
   * Align text acording to the size
   */
  _alignText()
  {
    //-- Reset values
    this.m_RealWidth = 0;
    this.m_RealHeight = 0;
    
    //-- Create all the paragraphs
    for(let i = 0; i < this.m_Pharagraph.length; ++i)
    {
      // Chose paragraph to work on
      let currentParagraph = null;
      if(this.m_Pharagraph.getAt(i).visible)
      {
        currentParagraph = this.m_Pharagraph.getAt(i);
      }
      else
      {
        continue;
      }
      
      //-- Store biggest line
      let currentWidth = currentParagraph.getWidth();
      if(this.m_RealWidth < currentWidth)
      {
        this.m_RealWidth = currentWidth;
      }  

      // Store the height
      this.m_RealHeight += currentParagraph.getHeight();
      this.m_RealHeight += this.m_PharagraphSpacing;
    }
    this.m_RealHeight -= this.m_PharagraphSpacing;
  }

  /**
   * Set pharagraph align
   */
  _alignParagraphs()
  {
    if(null == this.m_Text || null == this.m_Settings || null == this.m_Style)
    {
      return;
    }

    // First align all pharagraph with each other    
    let posX = 0;
    let posY = -this.m_RealHeight * 0.5;

    // get config 
    let config = this.m_Style["config"];

    // align every pharagraph
    for(let i = 0; i < this.m_Pharagraph.length; ++i)
    {
      // Current Paragraph
      let paragraph = this.m_Pharagraph.getAt(i);
      
      // Get pos to X
      if(config["alignH"] == "left")
      {
        posX = -(this.m_RealWidth * 0.5) + (paragraph.getWidth() * 0.5);
      }
      else if(config["alignH"] == "right")
      {
        posX = (this.m_RealWidth * 0.5) - (paragraph.getWidth() * 0.5);
      }
      else
      {
        posX = 0;
      }

      // Get pos to Y
      posY += paragraph.getHeight() * 0.5;

      // Set Result
      paragraph.setPosition(posX, posY);

      // Update for next one
      posY += (paragraph.getHeight() * 0.5) + this.m_PharagraphSpacing;
    }
  }

  /**
   * Set container align
   */
  _alignContainer()
  {
    if(null == this.m_Text || null == this.m_Settings || null == this.m_Style)
    {
      return;
    }

    // get config 
    let config = this.m_Style["config"];

    // Get container pos to X
    let posX = 0;
    if(config["alignH"] == "left")
    {
      posX = -(this.m_Settings["width"] * 0.5) + (this.m_Width * 0.5);
    }
    else if(config["alignH"] == "right")
    {
      posX = (this.m_Settings["width"] * 0.5) - (this.m_Width * 0.5);
    }

    // Get container pos to Y
    let posY = 0;
    if(config["alignV"] == "top")
    {
      posY = -(this.m_Settings["height"] * 0.5) + (this.m_Height * 0.5);
    }
    else if(config["alignV"] == "bottom")
    {
      posY = (this.m_Settings["height"] * 0.5) - (this.m_Height * 0.5);
    }
    
    // Update container info
    this.m_Pharagraph.setPosition(posX, posY);
  }

  /**
   * Sets text scale
   */
  _scaleParagraph()
  {
    if(null == this.m_Text || null == this.m_Settings || null == this.m_Style)
    {
      return;
    }

    let widthScale = this.m_Settings["width"] / this.m_RealWidth;
    let heightScale = this.m_Settings["height"] / this.m_RealHeight;

    let scale = Math.min(Math.min(widthScale, heightScale), 1.0);

    // Update info
    this.m_Pharagraph.setScale(scale, scale);

    // Scale size 
    this.m_Width = this.m_RealWidth * scale;
    this.m_Height = this.m_RealHeight * scale;
  }

  /**
   * Wraps the text given.
   * 
   * @param {string} _Str -Text we gonna wrap.
   */
  _wrapText(_Str)
  {
    // get config and avoid ignore setting
    let config = this.m_Style["config"];
    let result = [];
    if(config["lettersPerLine"] == -1)
    {
      result.push(_Str);

      return result;
    }

    // get split settings
    let lettersPerLine = config["lettersPerLine"];

    //-- Split the text in words 
    let words = _Str.split(" ");

    // test each word
    let sum = 0;
    let testString = "";
    let flag = false;
    for(let i = 0; i < words.length; ++i)
    {
      flag = false;
      sum += words[i].length;

      // secure to add to line
      if(sum <= lettersPerLine || 
         words.length == 1 || 
         sum == words[i].length)
      {
        testString += words[i];
      }
      else
      {
        i--;
      }

      if(sum >= lettersPerLine)
      {
        flag = true;

        // Push string to result
        result.push(testString.slice(0, testString.length));

        // Clean temps
        testString = "";
        sum = 0;
      }
      else
      {
        testString += " ";
        sum++;
      }
    }

    // If something wasn't push because is length
    if(!flag)
    {
      result.push(testString.slice(0, testString.length));
    }

    return result;
  }

  /**
   * Update dummy for new res
   */
  _setDummy()
  {
    // avoid bad calls
    if(null == this.m_Style)
    {
      return;
    }

    // get config 
    let config = this.m_Style["config"];

    if(this.m_Dummy != null)
    {
      this.m_Dummy.destroy();
      this.m_Dummy = null;
    }

    // Create dummy for current style
    if(config["custom"] && window.stResMngr.getTextureInfo(config["fontFamily"]))
    {
      this.m_Dummy = this.m_Scene.add.bitmapText(0, 0, config["fontFamily"], "", 
                                                 parseInt(config["fontSize"]));
    }
    else
    {
      let textConfig = { fontFamily: config["fontFamily"], fontSize : config["fontSize"],
                         resolution : config["resolution"] };
      this.m_Dummy = this.m_Scene.add.text(0, 0, "|MÃ‰qgy", textConfig);
      this.m_Dummy._Metrics = this.m_Dummy.getTextMetrics();
    }
    this.m_Dummy._Height = this.m_Dummy.height;
    this.m_Dummy.visible = false;

    // Saves Pharagraph Spacing
    this.m_PharagraphSpacing = config["paragraphSpacing"] * this.m_Dummy._Height;
  }

  /**
   * Returns text in an array
   * 
   * @param {string} _Text -Text. 
   */
  _splitInParagraphs(_Text)
  {
    return _Text.split(/\n/);
  }

  /**
   * Changes numbers to string
   * 
   * @param {Number} _Num 
   */
  _numToText(_Num)
  {
    //-- Convert to text if is a number
    if("number" == typeof _Num)
    {
      _Num = _Num.toString();
    }

    return _Num;
  }
}
