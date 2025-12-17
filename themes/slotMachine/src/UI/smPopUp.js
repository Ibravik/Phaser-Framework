
import Phaser from "phaser";
import smUI from "../system/smUI";
import { eSLOT_MACHINE_STATE } from "../controllers/smGameController";

const eMESSAGE_TYPE =
{
  kERROR: 0,
  kINFO: 1
}

/**
 * @classdesc
 * UI to show popups
 *
 * @class stPopUp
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

    // -------------------------------SERVER DATA-------------------------------

    /**
     * 	The brand used for things like displaying logos. If not passed defaults to "gjg"
     *
     * @name m_Branding
     * @type {String}
     */
    this.m_Branding = "";

    // ----------------------------Class members--------------------------------

    /**
     * Flag to know if a message is already active
     * 
     * @name m_MessageFlag
     * @type {boolean}
     */
    this.m_MessageFlag = false;

    /**
     * Text and fn callback array to show pop up
     * 
     * @name m_DataList
     * @type {Array}
     */
    this.m_DataList = [];

    /**
     * Text and fn callback array to show pop up
     * 
     * @name m_ErrorDataList
     * @type {Array}
     */
    this.m_ErrorDataList = [];

    /**
     * Message type ID
     * 
     * @name m_MessageType
     * @type {Number}
     */
    this.m_MessageType = 0;

    /**
     * The current callback FN to be called by the btn
     * 
     * @name m_CallbackFn
     * @type {Function}
     */
    this.m_CallbackFn = null;
  }

  /****************************************************************************/
	/* Public class fn                                                          */
	/****************************************************************************/
  /**
   * Initilizes pop up controller
   * 
   * @param {string} _SceneKey
   */
  init(_SceneKey)
  {
    /**
     * Default class init
     */
    super.init(_SceneKey);

    // Bind the buttons whit their respective function
    this._bindFunctions();

    // turn on bg event handler
    this.setBgEnable(true);
  }

  /**
   * Updates the pop up controller
   */
  update()
  {
    /**
     * Default class update
     */
    super.update();

    // Show error messages
    this._showErrorPopUp();
  }

  /**
   * resize the UI
   */
  resize()
  {
		/**
     * Default class resize
     */
    super.resize(); 

    // update logo visible
    this._updateBrandLogo();
  }

  /****************************************************************************/
  /* Private class fn                                                         */
  /****************************************************************************/
  /**
   * Shows the first message in the list
   */
  _showErrorPopUp()
  {
    // Fill error message list from the server
    let messageList = window.stGameCtr.getErrorMessageList();
    for(let i = 0; i < messageList.length; i++)
    {
      this.m_ErrorDataList.push(messageList[i]);
    }

    // New mesagges to show?
    if(this.m_ErrorDataList.length == 0 || this.m_MessageFlag)
    {
      return;
    }

    // Add a callback fn for ok btn
    this.m_CallbackFn = (this.m_ErrorDataList[0]._callback ? this.m_ErrorDataList[0]._callback : null);

    // set string
    this.getTextObj("confirmation").setString(this.m_ErrorDataList[0]._btn);
    this.getTextObj("popUp").setString(this.m_ErrorDataList[0]._text);

    // set visible settings
    this.getButtonObj("confirmation").visible = this.m_ErrorDataList[0]._showBtn;
    this.getTextObj("confirmation").visible = this.m_ErrorDataList[0]._showBtn;
    
    // show popup command
    window.stGameCtr.__openPopUp();
    this.m_MessageFlag = true;
    this.m_MessageType = eMESSAGE_TYPE.kERROR;
  }

  /**
   * Shows the first message in the list
   */
  _showPopUp()
  {
    // Fill message list from the server
    let messageList = window.stGameCtr.getMessageList();
    for(let i = 0; i < messageList.length; i++)
    {
      this.m_DataList.push(messageList[i]);
    }

    // no error to show?
    if(this.m_DataList.length == 0 || this.m_MessageFlag)
    {
      return;
    }
    
    // Add a callback fn for ok btn
    this.m_CallbackFn = (this.m_DataList[0]._callback ? this.m_DataList[0]._callback : null);

    // add string
    this.getTextObj("confirmation").setString(this.m_DataList[0]._btn);
    this.getTextObj("popUp").setString(this.m_DataList[0]._text);

    // set visible settings
    this.getButtonObj("confirmation").visible = this.m_DataList[0]._showBtn;
    this.getTextObj("confirmation").visible = this.m_DataList[0]._showBtn;
    
    // show popup command
    window.stGameCtr.__openPopUp();
    this.m_MessageFlag = true;
    this.m_MessageType = eMESSAGE_TYPE.kINFO;
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update sound FX mute flag data
    window.stGameCtr.__subDataUpdate("Branding",
                                     this._setBranding.bind(this));

    // Menu close btn
    this.getButtonObj("close").bindOnPressed(this._onCloseBtnClick.bind(this));

    // Menu close btn
    this.getButtonObj("confirmation").bindOnPressed(this._onCloseBtnClick.bind(this));

    // Bind idle state fn
    this.bindOnUpdateStateFn(this._onIdleUpdate.bind(this), eSLOT_MACHINE_STATE.kIDLE);
  }

  /**
   * Set branding param
   * 
   * @param {String} _Branding
   */
  _setBranding(_Branding)
  {
    this.m_Branding = _Branding;
    this._updateBrandLogo();
  }
  
  /**
   * Click close btn
   */
  _onCloseBtnClick()
  {
    // Error active
    if(this.m_MessageType == eMESSAGE_TYPE.kERROR)
    {
      this.m_ErrorDataList.shift();
    }
    else if(this.m_MessageType == eMESSAGE_TYPE.kINFO)
    {
      this.m_DataList.shift();
    }
    this.m_MessageFlag = false;

    // hide popup command
    if(this.m_DataList.length <= 0 && this.m_ErrorDataList.length <=0)
    {
      window.stGameCtr.__closePopUp();
    }

    // Custom Callback
    if(this.m_CallbackFn)
    {
      this.m_CallbackFn();
    }
  }

  /**
   * idle update
   */
  _onIdleUpdate()
  {
    // Show message if there is one
    this._showPopUp();
  }  

  /**
   * Update the brand visible settings
   */
  _updateBrandLogo()
  {
    this.getSpriteObj("wmCasinoLogo").visible = (this.m_Branding == "wm");
    this.getSpriteObj("goldenHeroLogo").visible = (this.m_Branding == "goldenhero");
    this.getSpriteObj("gjgLogo").visible = !this.getSpriteObj("wmCasinoLogo").visible && 
                                           !this.getSpriteObj("goldenHeroLogo").visible;
  }
}
