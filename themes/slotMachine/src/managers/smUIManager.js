
import stUIManager from "../../../../src/managers/stUIManager";

/**
 * @classdesc
 * This class allow to control all the UI. You can activate or desactivate the ui also 
 *  
 * @class stUIManager
 */
export default class extends stUIManager 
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
     * Default class constructor
     */
    super(_uiClassRef);
  }

  /****************************************************************************/
  /* Public class fn                                                          */
	/****************************************************************************/
	/**
   * update UI in scene
   */
  update()
  {
    // base fn callback
    super.update();

    // update UI objecgjg
    for(let i = 0; i < this.m_UIList.length; i++)
    {
      if(window.stGameCtr.getHideWinFlag())
      {
        this.m_UIList[i].hideWinObj();
      }
    }

    // Hide hl if must
    if(window.stGameCtr.getHideWinFlag())
    {
      window.stGameCtr.hideWinObj();
    }
  }

  /**
   * Change current UI list state
   * 
   * @param {eSLOT_MACHINE_STATE} _SlotMachineState
   */
  setSlotMachineState(_SlotMachineState)
  {
    for(let i = 0; i < this.m_UIList.length; i++)
    {
      this.m_UIList[i].setState(_SlotMachineState);
    }
  }

	/****************************************************************************/
  /* Private class fn                                                         */
	/****************************************************************************/
}
