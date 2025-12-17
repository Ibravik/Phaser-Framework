
import Phaser from "phaser";

/**
 * @classdesc
 * A paragraph class to be used by the stText.
 *
 * @class stParagraph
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
     * Paragraph width. It took the biggest linewidth as reference for width
     *
     * @name m_Width
     * @type {number}
     */
    this.m_Width = 0;

    /**
     * Paragraph height. All the lines plus spacing betwen them
     *
     * @name m_Height
     * @type {number}
     */
    this.m_Height = 0;

    /**
     * Line spacing (1 is the height of the dummy)
     *
     * @name m_LineSpacing
     * @type {number}
     */
    this.m_LineSpacing = 0;

    /**
     * Just to know the letter average sizes
     *
     * @name m_Dummy
     * @type {Phaser.GameObjects.text}
     */
    this.m_Dummy = null;
  }

  /************************************************************************/
	/* Pubic class fn                                                       */
  /************************************************************************/
  /**
   * Creates a paragraph according to the lines number, and fit according to align
   * 
   * @param {string} _TextArray -Text array to be converted in paragraph.
   * @param {Object} _dummyLetter -Dummy letter to do the correct spacing.
   * @param {Object} _Style -Text style
   */
  createParagraph(_TextArray, _dummyLetter, _Style)
  {
    //-- Reset values
    this.m_Width = 0;
    this.m_Height = 0; 

    //-- Save dummy
    this.m_Dummy = _dummyLetter;

    // get all text config 
    let config = _Style["config"];

    //-- Save line spacing
    this.m_LineSpacing = Math.abs(config["lineSpacing"]) * this.m_Dummy._Height;

    // Set all children to invisible
    for(let i = 0; i < this.length; ++i)
    {
      this.getAt(i).visible = false;
    }

    //-- Create text lines
    for(let i = 0; i < _TextArray.length; ++i)
    {
      // update text to fit
      this.m_Dummy.setText(_TextArray[i]);

      // Chose line to work on
      let currentLine = null;
      if(i < this.length)
      {
        currentLine = this.getAt(i);
        this.getAt(i).visible = true;
      }
      else
      {
        // New text container to work on per line
        currentLine = this.m_Scene.make.container();
        
        // Create font object
        if(config["custom"] && window.stResMngr.getTextureInfo(config["fontFamily"]))
        {
          // create custom font(from png)
          currentLine.addAt(this._createCustomFontText(config), 0);
          currentLine._custom = true;
        }
        else
        {
          //create ttf font for all necessary text
          let index = 0;
          while(_Style["text_" + (index < 10 ? "0" : "") + index])
          {
            let txtStyle = _Style["text_" + (index < 10 ? "0" : "") + index];
            let newText = this._createFontText(config, txtStyle);
            this._configFontText(newText);
            currentLine.addAt(newText, 0);
            
            index++;
          }
          currentLine._custom = false;
        }
        this.add(currentLine);
      }
      currentLine._Width = this.m_Dummy.width;

      // Set text and origin in the line group children
      for(let j = 0; j < currentLine.length; ++j)
      {
        let text = currentLine.getAt(j);

        text._Width = currentLine._Width;
        text._Height = this.m_Dummy._Height;
        text.setOrigin(0.5, 0.5);
        text.setText(_TextArray[i]);
        this._configFontGradient(text);
      }

      // Store biggest line width
      if(this.m_Width < this.m_Dummy.width)
      {
        this.m_Width = this.m_Dummy.width;
      }
      
      // Store the height
      this.m_Height += this.m_Dummy._Height;
      this.m_Height += this.m_LineSpacing;
    }
    this.m_Height -= this.m_LineSpacing;

    // align text
    this._alignLines(config["alignH"]);
  }

  /**
   * Gets paragraph height.
   */
  getHeight()
  {
    return this.m_Height;
  }

  /**
   * Gets biggest line width in the paragraph.
   */
  getWidth()
  {
    return this.m_Width;
  }

  /**
   * update blur text settings
   */
  updateBlurText()
  {
    //-- check for blur text 
    for(let i = 0; i < this.length; ++i)
    {
      let currentLine = this.getAt(i);
      
      // Blur / 9slice bug cholofix! :D
      if(!currentLine._custom)
      {
        for(let j = 0; j < currentLine.length; j++)
        {
          let text = currentLine.getAt(j);

          if(text._TxtCfg["shadow"] && text._TxtCfg["shadow"]["blur"] > 0)
          {
            // set text
            let newText = this._createFontText(text._GralCfg, text._TxtCfg);
            newText.setText(text.text);
            newText._Height = text._Height;
            newText._Width = text._Width;

            this._configFontText(newText);
            this._configFontGradient(newText);

            // remove old obj
            currentLine.addAt(newText, j);
            currentLine.removeAt(j + 1);
            newText.setText(text.text);

            text.destroy();
          }
        }
      }
    }
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    /*super.setActive(_Active);
    for(let i = 0; i < this.length; ++i)
    {
      let currentLine = this.getAt(i);
      for(let j = 0; j < currentLine.length; j++)
      {
        currentLine.getAt(j).setActive(_Active);
      }
      currentLine.setActive(_Active);
    }*/
  }

  /**
   * Clear pharagraph
   */
  clear()
  {
    for(let i = 0; i < this.length; ++i)
    {
      let currentLine = this.getAt(i);
      currentLine.removeAll(true);
    }
    this.removeAll(true);
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Sets lines position according to space and align
   * 
   * @param {string} _hAlign -Horizontal align set
   */
  _alignLines(_hAlign)
  { 
    if(this.length <= 0 || this.getAt(0).length <=0)
    {
      return;
    }
    
    let posX = 0;
    let posY = -this.m_Height * 0.5;
        
    // Set all lines pos
    for(let i = 0; i < this.length; ++i)
    {
      // Get pos to X
      if(_hAlign == "left")
      {
        posX = (-this.m_Width * 0.5) + (this.getAt(i)._Width * 0.5);
      }
      else if(_hAlign == "right")
      {
        posX = (this.m_Width * 0.5) - (this.getAt(i)._Width * 0.5);
      }
      else
      {
        posX = 0;
      }
      
      // Get pos to Y
        posY += this.m_Dummy._Height * 0.5;

        // Set new settings
        this.getAt(i).setPosition(posX, posY);

        // Update for next one
        posY += (this.m_Dummy._Height * 0.5 + this.m_LineSpacing);
    }
  }

  /**
   * return custom font text object
   * 
   * @param {Object} _Config 
   */
  _createCustomFontText(_Config)
  { 
    let newText = this.m_Scene.add.bitmapText(0, 0, _Config["fontFamily"], "", 
                                              parseInt(_Config["fontSize"]));
    
    return newText;
  }

  /**
   * return ttf font text object
   * 
   * @param {Object} _Config 
   * @param {Object} _Text
   */
  _createFontText(_Config, _Text)
  { 
    // stroke config
    let stroke = "fff";
    let strokeThickness = 0;
    if(_Text["stroke"])
    {
      if(!_Text["stroke"]["gradient"])
      {
        stroke = _Text["stroke"]["color"];
      }
      strokeThickness = _Text["stroke"]["thickness"];
    }
    
    // shadow config
    let shadow = {};
    if(_Text["shadow"])
    {
      shadow = { offsetX: _Text["shadow"]["offsetX"] * _Config["resolution"], 
                 offsetY: _Text["shadow"]["offsetY"] * _Config["resolution"], 
                 color: _Text["shadow"]["color"], 
                 blur: _Text["shadow"]["blur"] * _Config["resolution"], 
                 stroke: _Text["shadow"]["stroke"], 
                 fill: _Text["shadow"]["fill"] };
    }

    // Basic style
    let style = { fontFamily: _Config["fontFamily"], 
                  fontSize: _Config["fontSize"],
                  resolution: _Config["resolution"],
                  metrics: this.m_Dummy._Metrics, 
                  color: _Text["text"]["color"], 
                  stroke: stroke,
                  strokeThickness: strokeThickness * 2.0, 
                  shadow: shadow };

    // Add obj
    let newText = this.m_Scene.add.text(0, 0, "", style);
    newText._GralCfg = _Config;
    newText._TxtCfg = _Text;

    return newText;
  }

  /**
   * config a ttf text by config
   * 
   * @param {Object} _Text
   */
  _configFontText(_Text)
  { 
    if(!_Text._TxtCfg || !_Text._GralCfg)
    {
      return;
    }

    let cfg = _Text._TxtCfg;
    
    // add text config
    _Text.x = cfg["text"]["offsetX"];
    _Text.y = cfg["text"]["offsetY"];
    if(cfg["text"]["alpha"] == null || cfg["text"]["alpha"] == undefined)
    {
      _Text.setAlpha(1);
    }
    else
    {
      _Text.setAlpha(cfg["text"]["alpha"]);
    }
    
    // padding
    let x = _Text.x;
    let y = _Text.y;
    
    // add stroke
    if(cfg["stroke"])
    {
      x += cfg["stroke"]["thickness"];
      y += cfg["stroke"]["thickness"];
    }

    // add shadow
    if(cfg["shadow"])
    {
      // add padding for shadow
      x += cfg["shadow"]["offsetX"] + cfg["shadow"]["blur"];
      y += cfg["shadow"]["offsetY"] + cfg["shadow"]["blur"];
    }

    // add padding
    _Text.setPadding(x, y);
  }

  /**
   * config a ttf text by config
   * 
   * @param {Object} _Text
   */
  _configFontGradient(_Text)
  { 
    if(!_Text._TxtCfg || !_Text._GralCfg)
    {
      return;
    }

    let cfg = _Text._TxtCfg;
    
    // add text config
    if(cfg["text"]["gradient"])
    {
      _Text.setFill(this._getGradient(_Text, cfg["text"]["gradient"]));
    }
    
    // add stroke
    if(cfg["stroke"] && cfg["stroke"]["gradient"])
    {
      _Text.setStroke(this._getGradient(_Text, cfg["stroke"]["gradient"]), 
                      cfg["stroke"]["thickness"]);
    }
  }

  /**
   * return a gradient by given config
   * 
   * @param {Object} _Text
   * @param {Object} _Config
   */
  _getGradient(_Text, _Config)
  { 
    let gradient;

    if(_Config["type"] == "radial")
    {
      gradient = _Text.context.createRadialGradient(_Text._Width * _Config["config"]["x0"],
                                                    _Text._Height * _Config["config"]["y0"],
                                                    Math.max(_Text._Width, _Text._Height) * 
                                                     0.5 * _Config["config"]["r0"], 
                                                    _Text._Width * _Config["config"]["x1"],
                                                    _Text._Height * _Config["config"]["y1"],
                                                    Math.max(_Text._Width, _Text._Height) * 
                                                     0.5 * _Config["config"]["r1"]);
    }
    else if(_Config["type"] == "linear")
    {
      gradient = _Text.context.createLinearGradient(_Text._Width * _Config["config"]["x0"],
                                                    _Text._Height * _Config["config"]["y0"], 
                                                    _Text._Width * _Config["config"]["x1"],
                                                    _Text._Height * _Config["config"]["y1"]);
    }
      
    for(let i = 0; i < _Config["colorStop"].length; ++i)
    {
      gradient.addColorStop(_Config["colorStop"][i].position, _Config["colorStop"][i].color);
    }
    
    return gradient;
  }
}
