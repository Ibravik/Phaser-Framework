
import smUI from "../system/smUI";
import stText from "../../../../src/core/stText";
import stCheckbox from "../../../../src/core/stCheckbox";

/**
 * @classdesc
 * This class is in charge of manage all the game"s help pages.
 *  
 * @class stHelpPages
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

    // ----------------------------Class members--------------------------------

    /**
     * The container for the mask
     *
     * @name m_CheatsContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_CheatsContainer = null;
    
    /**
     * The container for the array of cheats
     *
     * @name m_CheatsPage
     * @type {Phaser.GameObjects.Container}
     */
    this.m_CheatsPage = null;

    /**
     * The array of checkboxes for enabling cheats
     *
     * @name m_CheatsArray
     * @type {Array}
     */
    this.m_CheatsArray = [];

    /**
     * The selected cheat
     *
     * @name m_CheatOpt
     * @type {String}
     */
    this.m_CheatOpt = "";

    /**
     * UI mask
     *
     * @name m_Mask
     * @type {Phaser.graphics}
     */
    this.m_Mask = null;
  }

  /************************************************************************/
	/* Public class fn                                                      */
	/************************************************************************/
  /**
   * Init help pages system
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

    // init ui mask 
    this.m_Mask = this.m_Scene.make.graphics();

    // set dummy checkbox as invisible
    this.getCheckBoxObj("dummyCheckBox").visible = false;

    // init page objects
    this._initPages();

    // turn on bg event handler
    this.setBgEnable(true);

    // set active
    this._setActiveFlag();
  }

  /**
   * updates system
   */
  update()
  {
    // only in open
    if(this.visible != this.m_ActiveFlag)
    {
      this._updatePage();
    }
    
    /**
     * Default class init
     */
    super.update();
  }

  /**
   * resize system
   */
  resize()
  {
    /**
     * Default class resize
     */
    super.resize();

    // get relative area
    let relative = this.getParam("area");

    // get current area
    let current = this.get9SliceObj("bgMid2").m_Settings;

    // get current scale
    let scale = Math.min(current.width / relative.width, current.height / relative.height);
    
    // set the position por the main container
    this.m_CheatsContainer.setPosition(current.x, current.y);

    // set the container scale
    this.m_CheatsContainer.setScale(scale, scale);

    // resize the ui mask
    this._resizeMask(current);
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Init only empty pages
   */
  _initPages()
  {
    // add container
    this.m_CheatsContainer = this.m_Scene.make.container();
    this.m_CheatsContainer.setDepth(this.length);
    this.add(this.m_CheatsContainer);

    // add page
    this.m_CheatsPage = this.m_Scene.make.container();
    this.m_CheatsPage._ready = false;
    this.m_CheatsContainer.add(this.m_CheatsPage);

    // First update
    this._updatePage();
  }

  /**
   * update current show page
   */
  _updatePage()
  {
    // obj to work on
    let slider = this.getSliderObj("sideScrollBG");
    let area = this.getParam("area");
    this.m_CheatOpt = "";

    // show the cheats
    if(!this.m_CheatsPage._ready)
    {
      this._initCheatsPage(30, 30);
      this._setActiveFlag();
    }
    // Deselect all checkboxes
    for(let i = 0; i < this.m_CheatsArray.length; i++)
    {
      this.m_CheatsArray[i].checkBox.setSwitchFlag(false);
    }

    // update buttons/slider and base text
    slider.setValue(this.m_CheatsPage._Slider);
    slider.visible = this.m_CheatsPage._height > area.height;
  }

  /**
   * Update the ui mask 
   * 
   * @param {Object} _Area
   */
  _resizeMask(_Area)
  {
    this.m_Mask.clear();
    this.m_Mask.beginPath();
    this.m_Mask.moveTo(_Area.x, _Area.y);
    this.m_Mask.lineTo(_Area.x + _Area.width, _Area.y);
    this.m_Mask.lineTo(_Area.x + _Area.width, _Area.y + _Area.height);
    this.m_Mask.lineTo(_Area.x , _Area.y + _Area.height);
    this.m_Mask.lineTo(_Area.x, _Area.y);
    this.m_Mask.fillPath();  
    
    this.m_CheatsContainer.mask = new Phaser.Display.Masks.GeometryMask(this.m_Scene, this.m_Mask);
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update help page info
    window.stGameCtr.__subDataUpdate("AvailableAutoplay", 
                                     this._setAvailableAutoplayFlag.bind(this));

    // next btn
    this.getButtonObj("rightArrow").bindOnPressed(this._onConfirmCheat.bind(this));

    // help page slider
    this.getSliderObj("sideScrollBG").bindOnDrag(this._onPageDrag.bind(this));

    // close button
    this.getButtonObj("close").bindOnPressed(window.stGameCtr.__hideUI.bind(window.stGameCtr));

    // dark mask
    this.bindOnPressedDarkMask(this._onMaskClick.bind(this));
  }

  /**
   * Update the autoplay enable flag
   * 
   * @param {Boolean} _AvailableAutoplayFlag
   */
  _setAvailableAutoplayFlag(_AvailableAutoplayFlag)
  {
    this.m_AvailableAutoplayFlag = _AvailableAutoplayFlag;
  }

  /**
   * Confirms the cheat code to use
   */
  _onConfirmCheat()
  {  
    window.stSerCtr._cheatsOptUpdate(this.m_CheatOpt);
    window.stGameCtr.__hideUI();
  }

  /**
   * drag slider
   */
  _onPageDrag()
  {
    let area = this.getParam("area");
    let slider = this.getSliderObj("sideScrollBG");
    let focusPage = this.m_CheatsPage;
    focusPage._Slider = slider.getValue();

    let y = focusPage._Slider * (area.height - (focusPage._height + focusPage._OffsetY + 20));
    focusPage.setPosition(focusPage._OffsetX, focusPage._OffsetY + y);
  }

  /**
   * Show/Hide UI
   */
  _onMaskClick()
  {
    window.stGameCtr.__hideUI();
    window.stGameCtr.__endWin();
  }

  
  /**
   * Init the cheats page
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initCheatsPage(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_CheatsPage;
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");
    let offsetY = 0;
    let cheats = this.getParam("cheats");

    // add cheats
    for(let i = 0; i < cheats.length; i++)
    {
      // cheat checkbox
      let checkBox = new stCheckbox(this.m_Scene);
      checkBox.init("dummyCheckBox", this.m_Key);
      checkBox.setSettings({ 
        cx: 20,
        cy: offsetY + 45,
        groupOwner: "",
        height: 58,
        layer: 22,
        width: 58,
        x: 25,
        y: 376});
      checkBox.setActive(true);
      checkBox.bindOnPressed(this._checkboxSelected.bind(this, cheats[i]));
      page.add(checkBox);
      this.addToDynamicArray(checkBox);

      // cheat desc
      let desc = new stText(this.m_Scene);
      desc.init("hpDesc3", this.m_Key);
      desc.setSettings({ 
        x: checkBox.x + 40, 
        y: offsetY + 30, 
        width: area.width - 103, 
        height: 103});
      desc.setString(cheats[i]);
      desc.setActive(true);
      page.add(desc);
      this.addToDynamicArray(desc);
      offsetY = desc.m_Settings.y + desc.m_Height;

      this.m_CheatsArray.push({cheat: cheats[i], checkBox: checkBox, text: desc});
    }

    page._height = offsetY;
    page._ready = true;
  }

  /**
   * Set active flag to all ui elements
   */
  _checkboxSelected(_String = "")
  {
    for(let i = 0; i < this.m_CheatsArray.length; i++)
    {
      let cheatObj = this.m_CheatsArray[i];
      if(cheatObj.cheat != _String)
      {
        cheatObj.checkBox.setSwitchFlag(false);
      }
    }
    this.m_CheatOpt = _String;
  }
}
