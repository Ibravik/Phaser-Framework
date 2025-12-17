
import Phaser from "phaser";
import stInteractiveObj from "../system/stInteractiveObj";

/**
 * @classdesc
 * Checkbox class to manage user inputs.
 *  
 * @class stCheckbox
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

    /**
     * Boolean to check the current checkbox state
     * 
     * @name m_SwitchFlag
     * @type {boolean}
     */
    this.m_SwitchFlag = false;

    /**
     * CB switch sprite
     * 
     * @name m_CheckMark
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_CheckMark = null;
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
    super.init("cb", _ObjKey, _UIKey);

    // Create fill bar object
    this.m_CheckMark = this.m_Scene.make.sprite();

    // bind switch functionality
    this.m_ButtonContainer.on("pointerup", this._switch.bind(this));

    // Set switch in on by default
    this.setSwitchFlag(false);

    // set default active 
    this.setActive(false);
  }

  /**
   * Sets obj configuration
   * 
   * @param {JSON} _Settings 
   */
  setSettings(_Settings)
  {
    /**
     * Default class set settings
     */
    super.setSettings(_Settings);
    
    // Update flag visibility
    this.m_CheckMark.visible = this.m_SwitchFlag;
  }

  /**
   * Returns if this checkbox is active or not
   */
  getSwitchFlag()
  {
    return this.m_SwitchFlag;
  }

  /**
   * set the cb active or inactive
   * 
   * @param {boolean} _Switch
   */
  setSwitchFlag(_Switch)
  {
    this.m_SwitchFlag = _Switch;
    this.m_CheckMark.visible = this.m_SwitchFlag;
    this._changeAsset();
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    super.setActive(_Active);
    this.m_CheckMark.setActive(_Active);

    if(_Active)
    {
      this.m_ButtonContainer.add(this.m_CheckMark);
    }
    else
    {
      this.m_Scene.children.remove(this.m_CheckMark);
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Play animation according to current state
   */
  _changeAsset()
  {
    /**
     * Default class _changeAsset
     */
    super._changeAsset();

    // try with state sprite
    let key = this.m_UIKey + "_" + this.m_ObjKey + "_cm_";
    if(this.m_EnableFlag)
    {
      key += this.m_ButtonStateStr + "_";
    }
    else
    {
      key += "disable" + "_"; 
    }
    key += window.stResMngr.m_Res;
    
    // If the animation exist, play it
    let info = window.stResMngr.getTextureInfo(key);
    if(!info)
    {
      info = window.stResMngr.getTextureInfo(this.m_UIKey + "_" + this.m_ObjKey + "_cm_idle_" + 
                                             window.stResMngr.m_Res);
    }

    // set the asset to checkmark
    if(info)
    {
      this.m_CheckMark.setTexture(info.key, info.frame);
    }
  }

  /**
   * Event to handle whe the button is down
   */
  _switch()
  {
    if(this.m_DownFlag)
    {
      this.setSwitchFlag(!this.m_SwitchFlag);
    }
  }
}