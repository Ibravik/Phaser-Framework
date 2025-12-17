
import Phaser from "phaser";
import stUI from "../core/stUI";

/**
 * @classdesc
 * Selection UI (to start new project or open an existing one)
 *  
 * @class stSelection
 */
export default class extends stUI 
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
   * UI init
   * 
   * @param {string} _SceneKey
   */
  init(_SceneKey)
  {
    /**
     * Default class init
     */
    super.init(_SceneKey, "init");

    // Bind respective functionality
    this._bindFunctions();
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

    // Update visibility
    // The Game Controller manages when a UI is visible
    this.visible = window.stGameCtr.getShowSelectionScreenFlag();  

    if(this.visible)
    {
      // Do stuff...
    }
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Bind the functionality
   */
  _bindFunctions()
  {
    /**
     * Default class init
     */
    super._bindFunctions();

    // Bind objects functionality example
    //this.getButtonObj("new").bindOnPressed(this._newProject.bind(this));
    //this.getButtonObj("open").bindOnPressed(this._openProject.bind(this));
  }

  /**
   * Creates a new project
   */
  _newProject()
  {
  }

  /**
   * Opens a project
   */
  _openProject()
  {
  }
}