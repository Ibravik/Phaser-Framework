
/**
 * @classdesc
 * This is the controller, the kraken, the shrek
 *  
 * @class stGameController
 */
export default class
{
  /**
   * Constructor.
   */
  constructor() 
  {  
    // --------------------------Visible UI System--------------------------

    /**
     * UI visible flag map [{ uiKey: "", visible: Boolean }]
     *
     * @name m_VisibleFlagUI
     * @type {Array}
     */
    this.m_VisibleFlagUI = {};
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Prepare the array from the information of UI config file
   */
  initVisibleFlagUI(_UIConfig)
  {
    let sceneKeys = Object.keys(_UIConfig);
    for(let i = 0; i < sceneKeys.length; i++)
    {
      let uiKeys = Object.keys(_UIConfig[sceneKeys[i]]);
      for(let j = 0; j < uiKeys.length; j++)
      {
        if(this.m_VisibleFlagUI[uiKeys[j]] === undefined || 
           this.m_VisibleFlagUI[uiKeys[j]] === null)
        {
          this.m_VisibleFlagUI[uiKeys[j]] = false;
        }
      }
    }
  }

  /**
   * game controller update
   */
  update()
  { 
  }

  /** 
   * Set init data
   */
  setRefreshData()
  {
  }

  /**
   * Set the current visible state for the UI
   * 
   * @param {String} _uiKey    
   * @param {Boolean} _activeFlag    
   */
  setUIActive(_uiKey, _activeFlag)
  {
    this.m_VisibleFlagUI[_uiKey] = _activeFlag;
  }

  /**
   * Get the current visible state for the UI
   * 
   * @param {String} _uiKey     
   */
  getUIActive(_uiKey)
  {
    return this.m_VisibleFlagUI[_uiKey];
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/ 
    
  /************************************************************************/
  /* Class Command fn                                                     */
  /************************************************************************/
}