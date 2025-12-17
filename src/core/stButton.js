
import Phaser from "phaser";
import stInteractiveObj from "../system/stInteractiveObj";

/**
 * @classdesc
 * Button class to manage user inputs.
 *
 * @class stButton
 */
export default class extends stInteractiveObj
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
   * 
   * @param {string} _ObjKey
   * @param {string} _UIKey
   */
  init(_ObjKey, _UIKey)
  {
    /**
     * Default class init
     */
    super.init("btn", _ObjKey, _UIKey);

    // set default active 
    this.setActive(false);
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
}

