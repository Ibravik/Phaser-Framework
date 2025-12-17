
import Phaser from "phaser";

/**
 * @classdesc
 * container class extension to add some standard functionality whit UI class
 *
 * @class stGroup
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
     * Current configuration
     * 
     * @name m_Settings
     * @type {object}
     */
    this.m_Settings = null;
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Initializes
   * 
   * @param {string} _ObjKey
   */
  init(_ObjKey)
  {
    // Assign object key
    this.m_ObjKey = _ObjKey;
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
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
}

