
import Phaser from "phaser";
import smUI from "../system/smUI";
import stSpine from "../../../../src/core/stSpine";

/**
 * @classdesc
 * In charge to present onboarding UI
 *  
 * @class stOnboarding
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

    // ---------------------------Variables----------------------------

    /**
     * True if the intro can be played
     *
     * @name m_IsIntroAvailable
     * @type {boolean}
     */
    this.m_IsIntroAvailable = true;

    /**
     * True if the ko can be played
     *
     * @name m_IsKOAvailable
     * @type {boolean}
     */
    this.m_IsKOAvailable = true;

    /**
     * True if the intro is playing
     *
     * @name m_IsIntroAvailable
     * @type {boolean}
     */
    this.m_IsDispatchingIntro = false;

    /**
     * List of the onboardings to show
     *
     * @name m_IsKOAvailable
     * @type {Array}
     */
    this.m_MssgList = [];

    /**
     * True if an onboarding is beening dispatch
     *
     * @name m_IsDispatching
     * @type {boolean}
     */
    this.m_IsDispatching = false;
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
    super.init(_SceneKey);

    // Create extra objects
    this._createExtraObjs();

    // Bind respective functionality
    this._bindFunctions();

    // turn on bg event handler
    this.setBgEnable(true);

    // set active
    this._setActiveFlag();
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

    if(this.visible && !this.m_IsDispatching)
    {
      // Get messages from the game controller
      this.m_MssgList = window.stGameCtr.getOnboardingMessages();

      // Dispatch messages
      this._dispatchOnboarding();
    }
  }

  /**
   * UI Resize
   */
  resize()
  {
    /**
     * Default class resize
     */
    super.resize();

    let videoArea = this.getAreaObj("videoSmash");
    this.m_TutorialAnim.setPosition(videoArea.x + videoArea.width * 0.5, 
                                    videoArea.y + videoArea.height * 0.5);

    if(window.stResMngr.m_Res == "1280x720")
    {
      this.getTextObj("lootChestdescription").setStyleFromJson(window.stResMngr.getTextStyleByID("LS_Thick_Green_LeftTopL"));
      this.m_TutorialAnim.setScale(0.7);
    }
    else
    {
      this.getTextObj("lootChestdescription").setStyleFromJson(window.stResMngr.getTextStyleByID("LS_Thick_Green_LeftTopP"));
      this.m_TutorialAnim.setScale(0.8);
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
    // play btn
    this.getButtonObj("playGameSmash").bindOnPressed(this._onPlayPressed.bind(this));
  }

  /**
   * Play button callback
   */
  _onPlayPressed()
  {
    this.m_IsDispatching = false;

    // Delete message from the game controller because it was dispatched
    window.stGameCtr.deleteOnboardingMessage();
    
    // Check if is the last message
    if(this.m_MssgList.length == 0)
    {
      // Finish animations
      this.m_TutorialAnim.stop();

      // Close the UI
      window.stGameCtr.__closeOnboarding();
    }
  }

  /**
   * Dispatch onboarding messages
   */
  _dispatchOnboarding()
  {
    let currentMessage = this.m_MssgList[0];
    this.m_IsDispatching = true;

    if(currentMessage.type == "ko")
    {
      this.getGroup("smash").visible = currentMessage.show;
      this.m_TutorialAnim.play("KO_tutorial", true, true);
    }
  }

  /**
   * Creates extra objects the current interface needs
   */
  _createExtraObjs()
  {
    // Create collection anim
    this.m_TutorialAnim = new stSpine(this.m_Scene, "ko_tutorial", this.m_Key);
    this.add(this.m_TutorialAnim);
    this.addToDynamicArray(this.m_TutorialAnim);
  }
}