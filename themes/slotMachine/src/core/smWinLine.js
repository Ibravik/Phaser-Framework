
import Phaser from "phaser";
import stWinLine from "../../../../src/core/stWinLine";
import smSymbol from "./smSymbol";
import { getGameConfigParam } from "../../../../src/utilities/stUtilities";

/**
 * @classdesc
 * Win line class. This can handle diferent types of win lines, including static or animated 
 * ones.
 *
 * @class gjgWinLine
 */
export default class extends stWinLine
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
      let symbol = new smSymbol(this.m_Scene); 
      this.m_Symbol.add(symbol);
      symbol.init();
      symbol.setEnable(false);
      symbol.visible = false;
    }

    // default active
    this.setActive(false);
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
      symbol.playStateAnim("noWin");
    }
    else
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
      symbol.playStateAnim("noWin");
    }
    else
    {
      symbol.playStateAnim("idle");
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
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
    }
  }
}
