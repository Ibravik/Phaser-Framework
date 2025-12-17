
import Phaser from "phaser";
import stSymbol from "../core/stSymbol";
import { getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * Win line class. This can handle diferent types of win lines, including static or animated 
 * ones.
 *
 * @class stWinLine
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
     * last vertex buffer
     *
     * @name m_LastVertex
     * @type {Phaser.Math.Vector2}
     */
    this.m_LastVertex = null;

    /**
     * last vertex buffer
     *
     * @name m_CurrentVertex
     * @type {Phaser.Math.Vector2}
     */
    this.m_CurrentVertex = null;

    /**
     * Win line graphic object
     *
     * @name m_Static
     * @type {Phaser.GameObjects.Graphics}
     */
    this.m_Static = null;

    /**
     * index for all :D
     *
     * @name m_Index
     * @type {Number}
     */
    this.m_Index = 0;

    /**
     * last play symbol index
     *
     * @name m_PlayIndex
     * @type {Number}
     */
    this.m_PlayIndex = 0;

    /**
     * Anim lines sprites container
     *
     * @name m_AnimLine
     * @type {Phaser.GameObjects.Container}
     */
    this.m_AnimLine = null;

    /**
     * Line symbols container
     *
     * @name m_Symbol
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Symbol = null;

    /**
     * Win Line Config
     *
     * @name m_Config
     * @type {Object}
     */
    this.m_Config = { 
      _ShowLine : false,
      _Back : false, 
      _FromBeginning : false,
      _Animated : null, 
      _StatKey : null, 
      _StaticHeight : 20, 
      _AnimKey : null,
      _AnimLoop : true, 
      _AnimOffset : 0,
      _AnimWinHeight : 20, 
      _AnimNoWinHeight : 10,
      _Sinistrodextral: true };
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Initializes
   */
  init()
  {
    // start vector
    this.m_LastVertex = new Phaser.Math.Vector2();
    this.m_CurrentVertex = new Phaser.Math.Vector2();

    // static line
    this.m_Static = this.m_Scene.make.graphics();
    this.add(this.m_Static);

    // anim line
    this.m_AnimLine = this.m_Scene.make.container();
    this.m_AnimLine.visible = false;
    this.add(this.m_AnimLine);
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1] - 1; i++)
    { 
      // anim obj
      let line = this.m_Scene.make.sprite();
      line.on("animationstart", function()
      {
        line.visible = true;
        this._updateLineTransform(i);
      }.bind(this));
      line.on("animationcomplete", function()
      {
        line.visible = false;
      }.bind(this));
      this.m_AnimLine.add(line);

      line._vector = new Phaser.Math.Vector2();
      line._width = 0;
      line._height = 0;
      line._offset = 0;
    }

    // Symbol
    this.m_Symbol = this.m_Scene.make.container();
    this.add(this.m_Symbol);
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    { 
      let symbol = new stSymbol(this.m_Scene); 
      this.m_Symbol.add(symbol);
      symbol.init();
      symbol.visible = false;
    }

    // default active
    this.setActive(false);
  }

  /**
   * Set the current line style.
   * 
   * @param {Object} _Config 
   */
  setConfig(_Config)
  {
    // set config
    this.m_Config = _Config;
    this.m_Config._Animated = this.m_Config._Animated && 
                              window.stResMngr.animReady(this.m_Config._AnimKey);

    // reset all
    this._resetAll();

    // Prepare the line to show
    this.m_AnimLine.visible = false;
    if(this.m_Config._Animated)
    {
      this.m_Static.visible = false;
    }
    else
    {
      this.m_Static.clear();
      this.m_Static.setTexture(this.m_Config._StatKey);
      this.m_Static.lineStyle(this.m_Config._StaticHeight, 0xffffff, 1.0);
      this.m_Static.visible = this.m_Config._ShowLine;
    }
  }

  /**
   * Start a new shape path.
   * 
   * @param {Number} _X 
   * @param {Number} _Y 
   * @param {Number} _SymbolType
   * @param {Boolean} _SymbolVisible
   */
  beginLine(_X, _Y, _SymbolType, _SymbolVisible)
  {
    // update vertex references
    this.m_LastVertex.set(_X, _Y);
    this.m_CurrentVertex.set(_X, _Y);
    
    // prepare line
    if(this.m_Config._Animated)
    {
      this.m_AnimLine.getAt(this.m_Index).setPosition(_X, _Y);
    }
    else
    {
      this.m_Static.beginPath();
      this.m_Static.moveTo(_X, _Y);
    } 
    
    // Prepare symbol
    let symbol = this.m_Symbol.getAt(this._getSymbolIndex(this.m_Index))
    symbol.setTypeID(_SymbolType);
    symbol.setPosition(_X, _Y);
    symbol._win = _SymbolVisible;
    symbol.visible = _SymbolVisible; 
    if(this.m_Config._ShowLine && this.m_Config._Back)
    {
      symbol.visible = true;    
    }
    if(!symbol._win)
    {
      symbol.playStateAnim("idle");
    }
  }

  /**
   * set next line vertex
   * 
   * @param {Number} _X 
   * @param {Number} _Y 
   * @param {Number} _SymbolType
   * @param {Boolean} _SymbolVisible
   */
  addVertex(_X, _Y, _SymbolType, _SymbolVisible)
  { 
    // update last line vertex pos
    this.m_LastVertex.copy(this.m_CurrentVertex);
    this.m_CurrentVertex.set(_X, _Y);
    
    // line
    if(this.m_Config._Animated)
    {
      // obj to work on
      let line = this.m_AnimLine.getAt(this.m_Index++);

      // update references
      line._vector.copy(this.m_CurrentVertex);
      line._vector.subtract(this.m_LastVertex);
      line._width = line._vector.length() + (this.m_Config._AnimOffset * 2.0);
      line._height = (_SymbolVisible ? this.m_Config._AnimWinHeight : 
                      this.m_Config._AnimNoWinHeight);
      line._offset = (line._width * 0.5) - this.m_Config._AnimOffset;
      line._vector.normalize();

      // next line pos
      if(this.m_Index < getGameConfigParam("smSlotReelConfig")[1] - 1)
      {
        this.m_AnimLine.getAt(this.m_Index).setPosition(_X, _Y);
      }
    }
    else
    {
      this.m_Index++;
      this.m_Static.lineTo(_X, _Y);
    }

    // Prepare symbol
    let symbol = this.m_Symbol.getAt(this._getSymbolIndex(this.m_Index))
    symbol.setTypeID(_SymbolType);
    symbol.setPosition(_X, _Y);
    symbol._win = _SymbolVisible;
    symbol.visible = _SymbolVisible; 
    if(this.m_Config._ShowLine && this.m_Config._Back)
    {
      symbol.visible = true;    
    }
    if(!symbol._win)
    {
      symbol.playStateAnim("idle");
    }
  }

  /**
   * end shape path.
   */
  endLine()
  {
    if(!this.m_Config._Animated)
    {
      this.m_Static.strokePath();  
    }
    if(this.m_Config._FromBeginning)
    {
      for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1] - 1; i++)
      { 
        this._playLine(i);
      }
    }
  }

  /**
   * play the win line animation
   * 
   * @param {Number} _Index 
   * @param {String} _PlayState
   */
  play(_Index, _PlayState)
  {
    // out of limits :O
    if(_Index >= getGameConfigParam("smSlotReelConfig")[1])
    {
      return;
    }

    // play hl and bounce in hl symbol
    this._playSymbol(_Index, _PlayState);

    // line
    if(!this.m_Config._FromBeginning)
    {
      this._playLine(_Index);
    }

    // update index
    this.m_PlayIndex = _Index;
  }

  /**
   * stop win line animation
   */
  stopAll()
  {
    // line
    if(this.m_Config._Animated)
    {
      for(let i = 0; i < this.m_AnimLine.length; i++)
      { 
        this.m_AnimLine.getAt(i).anims.stop();
      }
    }
    this.m_AnimLine.visible = false;

    // Symbol
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    { 
      let symbol = this.m_Symbol.getAt(i);
      symbol.playStateAnim("idle");
      symbol.stopBounce();
    }

    this.m_Index = this.m_Symbol.length;
    this.m_PlayIndex = this.m_Index;
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    
    // Super class method.
    super.setActive(_Active);
    
    // Custom method.
    this._onSetActive(_Active);

    return;

  }  
  
  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Set a symbol active event
   */
  _onSetActive(_Active)
  {
    this.setVisible(_Active);

    // line
    if(this.m_Config._Animated)
    {
      for(let i = 0; i < this.m_AnimLine.length; i++)
      { 
        this.m_AnimLine.getAt(i).setActive(_Active);
        this.m_AnimLine.getAt(i).setVisible(_Active);
      }
    }
    
    // Symbol
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    { 
      this.m_Symbol.getAt(i).setActive(_Active);
    }

    return;
  }

  /**
   * stop win line animation
   */
  _resetAll()
  {
    // line
    if(this.m_Config._Animated && !this.m_Config._AnimLoop)
    {
      for(let i = 0; i < this.m_AnimLine.length; i++)
      {
        this.m_AnimLine.getAt(i).anims.stop();
      }
    }

    // Symbol
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    { 
      let symbol = this.m_Symbol.getAt(i);
      symbol.stopBounce();
    }

    this.m_Index = 0;
    this.m_PlayIndex = 0;
  }

  /**
   * play the symbol anim
   * 
   * @param {Number} _Index 
   * @param {String} _PlayState
   */
  _playSymbol(_Index, _PlayState)
  {
    let symbol = this.m_Symbol.getAt(this._getSymbolIndex(_Index));
    if(symbol._win)
    {
      symbol.playStateAnim(_PlayState);
      symbol.playBounce();
    }
  }

  /**
   * play the line anim
   * 
   * @param {Number} _Index 
   */
  _playLine(_Index)
  {
    if(this.m_Config._Animated && 
      _Index < getGameConfigParam("smSlotReelConfig")[1] - 1 && 
      window.stResMngr.animReady(this.m_Config._AnimKey))
    {
      let line = this.m_AnimLine.getAt(_Index);
      
      // Take object to play anim
      if(window.stResMngr.isFrameAnim(this.m_Config._AnimKey))
      {
        line.play(this.m_Config._AnimKey, true);
      }
    }
    this.m_AnimLine.visible = this.m_Config._ShowLine && this.m_Config._Animated;
  }

  /**
   * update the transform settings per line
   * 
   * @param {Number} _Index 
   */
  _updateLineTransform(_Index)
  {
    let line = this.m_AnimLine.getAt(_Index);
    if(window.stResMngr.isFrameAnim(this.m_Config._AnimKey))
    {
      line.setDisplaySize(line._width, line._height);
      line.setOrigin(this.m_Config._AnimOffset / line._width, 0.5);
      line.setRotation(line._vector.angle());
    }
  }

  /**
   * Get the adjusted symbol's index
   * 
   * @param {Number} _Index 
   * 
   * @returns {Number} Index adjusted for the direction of the overlap
   */
  _getSymbolIndex(_Index)
  {
    if(this.m_Config._Sinistrodextral)
    {
      // TODO: There must be a better way to do this
      return getGameConfigParam("smSlotReelConfig")[1] - 1 - _Index;
    }
    else
    {
      return _Index;
    }
  }
}
