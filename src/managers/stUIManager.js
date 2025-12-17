
import Phaser from "phaser";
import { logError } from "../utilities/stUtilities";

/**
 * @classdesc
 * This class allow to controll all the UI. You can activate or desactivate the ui also 
 *  
 * @class stUIManager
 */
export default class
{
  /************************************************************************/
  /* Default class fn                                                     */
  /************************************************************************/
  /**
   * Constructor.
   */
  constructor(_uiClassRef) 
  {
    /**
     * Save instance of assigned scenne to future var declarations
     *
     * @name m_Scene
     * @type {Phaser.Scene}
     */
		this.m_Scene = null;

		/**
     * Current scene key
     *
     * @name m_SceneKey
     * @type {string}
     */
    this.m_SceneKey = null;
    
    /**
     * Game ui json settings
     *
     * @name m_UISettings
     * @type {JSON}
     */
		this.m_UISettings = null;
		
		/**
     * UI obj array
     *
     * @name m_UIList
     * @type {Array}
     */
    this.m_UIList = [];

    /**
     * UI class reff obj array
     *
     * @name m_uiClassRef
     * @type {Array}
     */
    this.m_uiClassRef = _uiClassRef;
  }

  /****************************************************************************/
  /* Public class fn                                                          */
	/****************************************************************************/
	/**
   * Attaches the manager to a phaser scene. Its necesary to do this when the 
   * manager is sent to another scene in the start fn
   * 
   * @param {Phaser.Scene} _Scene
	 * @param {string} _SceneKey
   */
  setActiveScene(_Scene, _SceneKey)
  {
		// Set new scene
		this.m_Scene = _Scene;

		// Set scene key
		this.m_SceneKey = _SceneKey;
    
    // Update json settings
    this.m_UISettings = window.stResMngr.getUIJsonSettings();

		// init UI for set scene
		this._initUI();
	}

	/**
   * Return the UI game object from key
	 * 
	 * @param {string} _UIKey
   */
  getUIObj(_UIKey)
  {
		for(let i = 0; i < this.m_UIList.length; i++)
		{
			if(this.m_UIList[i].m_Key == _UIKey)
			{
				return this.m_UIList[i];
			}
		}

		// return dummy and send error message
    logError("UI ID: " + _UIKey + " not found");
		return null;
	}
	
	/**
   * update UI in scene
   */
  update()
  {
    // update UI objects
    for(let i = 0; i < this.m_UIList.length; i++)
    {
      this.m_UIList[i].update();
    }
  }

  /**
   * resize UI in scene
   */
	resize()
  {
    // resize UI objects
    for(let i = 0; i < this.m_UIList.length; i++)
    {
      this.m_UIList[i].setResizeFlag(true);
    }

    this.m_Scene.children.depthSort();
  }
  
	/****************************************************************************/
  /* Private class fn                                                         */
	/****************************************************************************/
	/**
   * init UI in scene
   */
  _initUI()
  {
		// Reset ui list
		this.m_UIList = [];

    // Check if the config is available
    if(!this.m_UISettings)
    {
      return;
    }

    // Check if the scene have UI to show
    if(!this.m_UISettings.hasOwnProperty(this.m_SceneKey))
    {
      return;
    }

    // Get all info to create ui objects
    let keyList = Object.keys(this.m_UISettings[this.m_SceneKey]);	
    for(let i = 0; i < keyList.length; i++)
    {
      // Dont change the settings if the object didnt have config 
      let newUI = this._createUIObj(keyList[i]);

      if(newUI != null)
      {
        newUI.init(this.m_SceneKey);
        newUI.update();
        this.m_UIList.push(newUI);
      }
    }
  } 

  /**
   * return the UI obj, this function can be overriteded to fit the current project
   * 
   * @param {String} _UIKey
   */
  _createUIObj(_UIKey)
  {
    for(let i = 0; i < this.m_uiClassRef.length; i++)
    {
      if(_UIKey == this.m_uiClassRef[i].uiKey)
      {
        return new this.m_uiClassRef[i].classRef(this.m_uiClassRef[i].uiKey, this.m_Scene);
      }
    }
    return null;
  }
}
