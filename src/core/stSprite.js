
import Phaser from "phaser";

/**
 * @classdesc
 * sprite class extension to add some standard functionality whit UI class
 *
 * @class stSprite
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
     * UI key assigned by UI
     *
     * @name m_UIKey
     * @type {string}
     */
    this.m_UIKey = null;

    /**
     * Current configuration
     * 
     * @name m_Settings
     * @type {object}
     */
    this.m_Settings = null;

    /**
     * Sprite :P
     * 
     * @name m_Sprite
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_Sprite = null;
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

    // UI key 
    this.m_UIKey = _UIKey;

    // Create fill bar object
    this.m_Sprite = this.m_Scene.make.sprite();
    this.m_Sprite.setOrigin(0, 0);

    // set default active 
    this.setActive(false);
  }

  /**
   * Sets text configuration
   * 
   * @param {JSON} _Settings 
   */
  setSettings(_Settings)
  {
    // Update setings
    this.m_Settings = _Settings;

    // Set new settings
    this.setPosition(this.m_Settings["x"], this.m_Settings["y"]);
    
    // Set texture
    let assetKey = this.m_UIKey + "_" + this.m_ObjKey;
    window.stResMngr.setTextureToSprite(this, assetKey);
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    super.setActive(_Active);
    this.m_Sprite.setActive(_Active);

    if(_Active)
    {
      this.add(this.m_Sprite);
    }
    else
    {
      this.removeAll();
      
      this.m_Scene.children.remove(this.m_Sprite);
    }
  }

  /**
   * Set texture to texture object
   * 
   * @param {String} _Key 
   * @param {String} _Frame
   */
  setTexture(_Key, _Frame)
  {
    this.m_Sprite.setTexture(_Key, _Frame);
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
}

