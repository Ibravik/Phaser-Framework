
import Phaser from "phaser";
import smUI from "../system/smUI";

/**
 * @classdesc
 * This class controls the game background. 
 *  
 * @class stGameBackground
 */
export default class extends smUI
{
 /**
   * Constructor.
   *
   * @param {String} _UIKey
   * @param {Phaser.Scene} _Scene 
   */
  constructor(_UIKey, _Scene)
  {
    /**
     * Default class constructor
     */
    super(_UIKey, _Scene);
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Game background init
   * 
   * @param {string} _SceneKey
   */
  init(_SceneKey) 
  {
    /**
     * Default class init
     */
    super.init(_SceneKey);
  }

  /**
   * UI update
   */
  update()
  {
    /**
     * Default class init
     */
    super.update();
  }
  
  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
}
