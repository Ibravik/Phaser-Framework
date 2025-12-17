
import Phaser from "phaser"
import { getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * Representation of a symbol in reel machine. It control all the Available 
 * behaviors that a regular symbol can handle
 *  
 * @class stSymbol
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
     * Symbol type id
     *
     * @name m_TypeID
     * @type {number}
     */
    this.m_TypeID = -1;

    /**
     * Symbol background
     *
     * @name m_Background
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_Background = null;

    /**
     * Symbol base sprite
     *
     * @name m_Ground
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_Ground = null;

    /**
     * Symbol foreground
     *
     * @name m_Foreground
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_Foreground = null;
    
    /**
     * Bounce anim controller
     *
     * @name m_BounceAnimCtrl
     * @type {Phaser.tweens.timeline}
     */
    this.m_BounceAnimCtrl = null;

    /**
     * Anim dictionary per type
     *
     * @name m_AnimDictionary
     * @type {Object}
     */
    this.m_AnimDictionary = null;

    /**
     * current state anim 
     *
     * @name m_State
     * @type {string}
     */
    this.m_State = "idle";
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Symbol init
   */
  init() 
  {
    // Create symbol background
    this.m_Background = this.m_Scene.make.sprite();
    this.m_Background.on("animationstart", function() {
      this.visible = true;
    }.bind(this.m_Background));
    this.m_Background.on("animationcomplete", function() {
      this.visible = false;
    }.bind(this.m_Background));

    // Create symbol sprite
    this.m_Ground = this.m_Scene.make.sprite();

    // Create symbol foreground
    this.m_Foreground = this.m_Scene.make.sprite();
    this.m_Foreground.on("animationstart", function() {
      this.visible = true;
    }.bind(this.m_Foreground));
    this.m_Foreground.on("animationcomplete", function() {
      this.visible = false;
    }.bind(this.m_Foreground));

    // default clear
    this.setActive(false);
  }

  /**
   * Return current symbol type ID
   */
  getTypeID() 
  {
    return this.m_TypeID;
  }

  /**
   * Return current state
   */
  getState() 
  {
    return this.m_State;
  }

  /**
   * Set symbol type ID
   * 
   * @param {number} _SymbolTypeID
   */
  setTypeID(_SymbolTypeID) 
  {
    // avoid same symbols
    if(this.m_TypeID == _SymbolTypeID || _SymbolTypeID < 0)
    {
      if(_SymbolTypeID < 0)
      {
        this._clear();
      }
      return;
    }
    this.m_TypeID = _SymbolTypeID;
    this.m_AnimDictionary = window.stResMngr.getSymbolAnimDictionaryByTypeID(this.m_TypeID);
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
      this._clear();

      return;
    }

    // default clear
    this.setActive(true);

    // update symbol state
    this.m_State = _State;

    // update settings
    if(window.stResMngr.m_PostLoadComplete)
    {
      // anim key
      let strState = (this.m_TypeID < 10 ? "0" + this.m_TypeID : this.m_TypeID) + "_" + _State;

      // update dictionary
      if(this.m_AnimDictionary == null || this.m_AnimDictionary == undefined)
      {
        this.m_AnimDictionary = window.stResMngr.getSymbolAnimDictionaryByTypeID(this.m_TypeID);
      }
      
      // reset layers
      this._clear();

      // Background
      this._playBackground(strState + "Background");

      // Ground
      this._playGround(strState + "Ground");

      // Foreground
      this._playForeground(strState + "Foreground");
    }
    else
    {
      window.stResMngr.setTextureToSprite(this.m_Ground, (this.m_TypeID < 10 ? "0" + 
                                          this.m_TypeID : this.m_TypeID) + "_idleGround_00");
      this.add(this.m_Ground);
    }
  }

  /**
   * Play bounce anim to the current symbol type config
   */
  playBounce() 
  {
    // erase old controller
    if(this.m_BounceAnimCtrl)
    {
      this.m_BounceAnimCtrl.stop();
      this.m_BounceAnimCtrl = null;
    }

    // Create the anim controller
    this.m_BounceAnimCtrl = this.m_Scene.tweens.createTimeline();
    this.m_BounceAnimCtrl.add(
    {
      targets : this.m_Ground,
      scaleX : getGameConfigParam("smSymbolBounceMaxScale"),
      scaleY : getGameConfigParam("smSymbolBounceMaxScale"),
      ease : "Linear",
      duration : Math.max(getGameConfigParam("smSymbolBounceTime"), 1) * 0.5
    });
    this.m_BounceAnimCtrl.add(
    {
      targets : this.m_Ground,
      scaleX : 1,
      scaleY : 1,
      ease : getGameConfigParam("smSymbolBounceEase"),
      duration : Math.max(getGameConfigParam("smSymbolBounceTime"), 1) * 0.5,
    });
    
    this.m_BounceAnimCtrl.play();
  }

  /**
   * Stop bounce anim if playing
   */
  stopBounce() 
  {
    // erase old controller
    if(this.m_BounceAnimCtrl)
    {
      this.m_BounceAnimCtrl.stop();
      this.m_BounceAnimCtrl = null;
    }

    // Ground anim
    this.m_Ground.setScale(1, 1);

    // Background anim
    this.m_Background.setScale(1, 1);
    
    // Foreground anim
    this.m_Foreground.setScale(1, 1);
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
    this.m_Background.visible = _Active;

    this.m_Ground.setActive(_Active);
    this.m_Ground.visible = _Active;

    this.m_Foreground.setActive(_Active);
    this.m_Foreground.visible = _Active;

    if(!_Active)
    {
      this._clear();
    }
  }  

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * play anim on ground layer
   * 
   * @param {string} _AnimKey
   */
  _playBackground(_AnimKey)
  {
    if(this.m_AnimDictionary[this.m_State] && this.m_AnimDictionary[this.m_State]._bg)
    {
      this.m_Background.play(_AnimKey);
      this.add(this.m_Background);
      this.m_Background.setActive(true);
      this.m_Background.visible = true;
    }
    else
    {
      this.m_Background.anims.stop();
      this.m_Background.setActive(false);
      this.m_Background.visible = false;
    }
  }

  /**
   * play anim on ground layer
   * 
   * @param {string} _AnimKey
   */
  _playGround(_AnimKey)
  {
    this.m_Ground.play(_AnimKey);
    this.add(this.m_Ground);
  }

  /**
   * play anim on ground layer
   * 
   * @param {string} _AnimKey
   */
  _playForeground(_AnimKey)
  {
    if(this.m_AnimDictionary[this.m_State] && this.m_AnimDictionary[this.m_State]._fg)
    {
      this.m_Foreground.play(_AnimKey);
      this.add(this.m_Foreground);
      this.m_Foreground.setActive(true);
      this.m_Foreground.visible = true;
    }
    else
    {
      this.m_Foreground.anims.stop();
      this.m_Foreground.setActive(false);
      this.m_Foreground.visible = false;
    }
  }

  /**
   * remove the objects from display list 
   */
  _clear()
  {
    this.removeAll();
    
    this.m_Scene.children.remove(this.m_Background);
    this.m_Scene.children.remove(this.m_Ground);
    this.m_Scene.children.remove(this.m_Foreground);
  }
}
