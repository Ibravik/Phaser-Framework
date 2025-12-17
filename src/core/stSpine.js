
import Phaser from "phaser";
import { logWarning, getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * Spine class extension to control the render situation. This only allows to control the play,
 * stop and update, hte most dificult part of this wea
 *
 * @class stSpine
 */
export default class extends Phaser.GameObjects.Container
{
  /**
   * Constructor.
   *
   * @param {Phaser.Scene} _Scene - A reference to the Scene that this Game Object belongs to.
   * @param {string} _SpineKey - The key of the Spine Skeleton this Game Object will use, as stored in the Spine Plugin.
   * @param {string} _UIKey
   */
  constructor(_Scene, _SpineKey, _UIKey)
  {
    /**
     * Default class constructor
     */
    super(_Scene);
    _Scene.add.existing(this);

    /**
     * Save instance of assigned scenne to future var declarations
     *
     * @name m_Scene
     * @type {Phaser.Scene}
     */
    this.m_Scene = _Scene;

    /**
     * Save the spine key
     *
     * @name m_Key
     * @type {String}
     */
    this.m_Key = _SpineKey.toString();

    /**
     * The Spine object in the interface
     * 
     * @name m_SpineObj
     * @type {SpineGameObject}
     */
    this.m_SpineObj = null;

    /**
     * The render and update flag
     * 
     * @name m_StateFlag
     * @type {Boolean}
     */
    this.m_StateFlag = true;

    /**
     * key of UI objject owner
     *
     * @name m_UIKey
     * @type {string}
     */
    this.m_UIKey = _UIKey;

    /**
     * The Spine anim keys in the object
     * 
     * @name m_AnimKeys
     * @type {Array}
     */
    this.m_AnimKeys = [];

    /**
     * debug flag 
     *
     * @name m_DebugFlag
     * @type {Boolean}
     */
    this.m_DebugFlag = getGameConfigParam("debugSpine");

    /**
     * debug flag 
     *
     * @name m_DebugPerformanceFlag
     * @type {Boolean}
     */
    this.m_DebugPerformanceFlag = getGameConfigParam("debugSpinePerformance");

    // config the object to allow the  fixes xD
    this._init();
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Play an animation with the current settings
   * 
   * @param {String} _AnimKey
   * @param {Boolean} _Loop
   * @param {Boolean} _IgnoreIfPlaying
   */
  play(_AnimKey, _Loop = false, _IgnoreIfPlaying = false)
  {
    if(this.m_SpineObj && this.m_AnimKeys.indexOf(_AnimKey) >= 0)
    {
      this.addAt(this.m_SpineObj, 0);
      
      this.m_StateFlag = true;
      
      this.m_SpineObj.setSkinByName(_AnimKey);
      this.m_SpineObj.play(_AnimKey, _Loop, _IgnoreIfPlaying);
      this.m_SpineObj.setActive(this.m_StateFlag);
    }
  }

  /**
   * Stop the current anim if playing and stop render too
   */
  stop()
  {
    if(this.m_SpineObj)
    {
      this.remove(this.m_SpineObj);
      this.m_Scene.children.remove(this.m_SpineObj);

      if(this.m_StateFlag)
      {
        this.m_StateFlag = false;
        
        this.m_SpineObj.setActive(this.m_StateFlag);
      }
    }
  }

  /**
   * return true if the spine object is ready to rumble
   */
  isReady()
  {
    return this.m_SpineObj != null;
  }

  /**
   * return true if the animation exist in the spine
   * 
   * @param {String} _AnimKey
   */
  hasAnim(_AnimKey)
  {
    return this.isReady() && (this.m_AnimKeys.indexOf(_AnimKey) != -1);
  }

  /**
   * return true if the animation exist in the spine
   * 
   * @param {Boolean} _DrawDebug
   */
  setDebugFlag(_DrawDebug)
  {
    this.m_DebugFlag = _DrawDebug;
    this.m_SpineObj.drawDebug = this.m_DebugFlag;
  }

  /**
   * Change the configuration of current spine object to another one in cache
   * 
   * @param {string} _Key
   */
  setSkeleton(_Key)
  {
    this.m_SpineObj.setSkeleton(_Key);
    this.m_SpineObj.willRender = this._willRender.bind(this);
    this.m_AnimKeys = this.m_SpineObj.getAnimationList();
    this.stop();
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Prepare the class objects
   */
  _init()
  {
    if(window.stResMngr.spineDataReady(this.m_Key))
    {
      this.m_SpineObj = this.m_Scene.make.spine({ 
        key: this.m_Key
      });
      this.addAt(this.m_SpineObj, 0);
      this.m_SpineObj.drawDebug = this.m_DebugFlag;
      this.m_SpineObj.willRender = this._willRender.bind(this);
      this.m_AnimKeys = this.m_SpineObj.getAnimationList();
      this.stop();
    }
    else
    {
      logWarning("The spine key: " + this.m_Key + " in ui " + this.m_UIKey + 
                 " didn't found in the spine data cache");
    }
  }

  /**
   * The will render function override
   */
  _willRender()
  {
    if(this.m_DebugPerformanceFlag && this.m_StateFlag)
    {
      console.log("Spine key: " + this.m_Key + " in UI: " + this.m_UIKey + " is rendering now");
    }
    if(this.m_DebugPerformanceFlag && this.m_SpineObj && this.m_SpineObj.active)
    {
      console.log("Spine key: " + this.m_Key + " in UI: " + this.m_UIKey + " is updating now");
    }

    if(this.m_StateFlag)
    {
      if(!this.visible && this.length > 0)
      {
        this.remove(this.m_SpineObj);
      }
      else if(this.visible && this.length == 0)
      {
        this.addAt(this.m_SpineObj, 0);
      }
    }
    
    return this.m_StateFlag && this.visible;
  }
}

