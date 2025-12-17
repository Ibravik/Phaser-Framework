
import smUI from "../system/smUI";
import { clamp, getText, getGameConfigParam } from "../../../../src/utilities/stUtilities";
import st9Slice from "../../../../src/core/st9Slice";
import stText from "../../../../src/core/stText";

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

    // -------------------------------SERVER DATA-------------------------------

    /**
     * This get the current pay table config to show in help pages
     * [ { _symbolType: 0, _info: [ { _coincidence: 3, _pay: 1000 } ] } ]
     *
     * @name m_PayTableInfo
     * @type {Array}
     */
    this.m_PayTableInfo = [];

    /**
     * Did the RTP is available in help screens?
     *
     * @name m_AvailableRtpFlag
     * @type {Boolean}
     */
    this.m_AvailableRtpFlag = false;

    /**
     * 	The brand used for things like displaying logos. If not passed defaults to 'gjg'
     *
     * @name m_Branding
     * @type {String}
     */
    this.m_Branding = "";

    /**
     * Current bet config
     *
     * @name m_Bet
     * @type {Number}
     */
    this.m_Bet = 0;

    /**
     * Defined win line array template. All the allowed win line should be here
     *
     * @name m_WinLines
     * @type {Array}
     */
    this.m_WinLines = [];

    /**
     * 	The current RTP seted in the game
     *
     * @name m_RTP
     * @type {String}
     */
    this.m_RTP = "";

    /**
     * Know if the autoplay is available in server
     *
     * @name m_AvailableAutoplayFlag
     * @type {boolean}
     */
    this.m_AvailableAutoplayFlag = false;

    /**
     * Did the credit page is available in help screens?
     *
     * @name m_AvailableCreditPageFlag
     * @type {Boolean}
     */
    this.m_AvailableCreditPageFlag = false;

    // ----------------------------Class members--------------------------------
    
    /**
     * List of pages
     *
     * @name m_Pages
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Pages = null;

    /**
     * Current show help page
     *
     * @name m_Index
     * @type {number}
     */
    this.m_Index = 0;

    /**
     * UI mask
     *
     * @name m_Mask
     * @type {Phaser.graphics}
     */
    this.m_Mask = null;

    /**
     * Total aailable help pages
     *
     * @name m_Total
     * @type {number}
     */
    this.m_Total = 0;

    /**
     * Pay pables info references D:
     *
     * @name m_PayTables
     * @type {Array}
     */
    this.m_PayTables = [];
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
    let active = window.stGameCtr.getUIActive("helpPages");
    if(active && active != this.m_ActiveFlag)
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
    this.m_Pages.setPosition(current.x, current.y);

    // set the container scale
    this.m_Pages.setScale(scale, scale);

    // resize the ui mask
    this._resizeMask(current);

    // resize page 11
    this._resizePage11();

    // resize page 10
    this._resizePage10();

    // update logo visible
    this._updateBrandLogo();
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Init only empty pages
   */
  _initPages()
  {
    // add pages container
    this.m_Pages = this.m_Scene.make.container();
    this.m_Pages.setDepth(this.length);
    this.add(this.m_Pages);
    this.m_Total = this.getParam("totalPages");

    // add pages
    for(let i = 0; i < this.getParam("totalPages"); i++)
    {
      let page = this.m_Scene.make.container();
      page._ready = false;
      this.m_Pages.add(page);
    }

    // First update
    this._updatePage();
  }

  /**
   * update current show page
   */
  _updatePage()
  {
    let max = this.m_Total - 1;
    max = (!this.m_AvailableAutoplayFlag ? max - 1 : max);
    max = (!this.m_AvailableCreditPageFlag ? max - 1 : max);

    this.m_Index = clamp(this.m_Index, 0, this.m_Total - 1);

    // obj to work on
    let focusPage = this.m_Pages.getAt(this.m_Index);
    let slider = this.getSliderObj("sideScrollBG");
    let area = this.getParam("area");

    // show the current help page
    for(let i = 0; i < this.getParam("totalPages"); i++)
    {
      this.m_Pages.getAt(i).visible = false;
    }
    if(this.m_Index == 0 && !focusPage._ready)
    {
      this._initPage1(30, 30);
      this._setActiveFlag();
    }
    if(this.m_Index == 1)
    {
      this._updatePage2();
    }
    else if(this.m_Index == 2 && !focusPage._ready)
    {
      this._initPage3(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 3 && !focusPage._ready)
    {
      this._initPage4(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 4 && !focusPage._ready)
    {
      this._initPage5(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 5 && !focusPage._ready)
    {
      this._initPage6(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 6 && !focusPage._ready)
    {
      this._initPage7(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 7 && !focusPage._ready)
    {
      this._initPage8(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 8 && !focusPage._ready)
    {
      this._initPage9(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 9 && !focusPage._ready)
    {
      this._initPage10(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 10 && !focusPage._ready)
    {
      this._initPage11(30, 30);
      this._setActiveFlag();
    }
    else if(this.m_Index == 11 && !focusPage._ready)
    {
      this._initPage12(30, 30);
      this._setActiveFlag();
    }
    focusPage.visible = true;

    // update buttons/slider and base text
    let index = (!this.m_AvailableAutoplayFlag && this.m_Index >= 8 ? this.m_Index - 1 : this.m_Index)
    this.getTextObj("pageTitle").setString(this.m_Pages.getAt(this.m_Index)._Title); 
    this.getTextObj("pages").setString(index + 1 + " - " + (max + 1)); 

    this.getButtonObj("rightArrow").visible = (this.m_Index != (this.m_AvailableCreditPageFlag ? this.m_Total - 1 : this.m_Total - 2));
    this.getButtonObj("leftArrow").visible = (this.m_Index != 0);

    slider.setValue(focusPage._Slider);
    slider.visible = focusPage._height > area.height;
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
    
    this.m_Pages.mask = new Phaser.Display.Masks.GeometryMask(this.m_Scene, this.m_Mask);
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update help page info
    window.stGameCtr.__subDataUpdate("AvailableAutoplay", 
                                     this._setAvailableAutoplayFlag.bind(this));

    // Update help page info
    window.stGameCtr.__subDataUpdate("RTP", 
                                     this._setRTP.bind(this));

    // Update help page info
    window.stGameCtr.__subDataUpdate("PayTableArray", 
                                     this._setPayTableInfo.bind(this));

    // Update credit page available
    window.stGameCtr.__subDataUpdate("EnableCreditPage", 
                                     this._setAvailableCreditPage.bind(this));

    // Update rtp info available
    window.stGameCtr.__subDataUpdate("EnableRTP", 
                                     this._setAvailableRTP.bind(this));

    // Update sound FX mute flag data
    window.stGameCtr.__subDataUpdate("Branding",
                                     this._setBranding.bind(this));

    // Update bet data                                 
    window.stGameCtr.__subDataUpdate("Bet", 
                                     this._setBet.bind(this));

    // Update Winlines data                          
    window.stGameCtr.__subDataUpdate("WinLineArray", 
                                     this._setWinLines.bind(this));

    // next btn
    this.getButtonObj("rightArrow").bindOnPressed(this._onNextClick.bind(this));

    // prev menu btn
    this.getButtonObj("leftArrow").bindOnPressed(this._onPrevClick.bind(this));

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
   * Changes RTP
   * 
   * @param {String} _RTP
   */
  _setRTP(_RTP)
  {
    this.m_RTP = _RTP;
  }

  /**
   * Changes help page to next one
   * 
   * @param {Object} _PayTableInfo
   */
  _setPayTableInfo(_PayTableInfo)
  {
    this.m_PayTableInfo = _PayTableInfo;
    this._initPage2(30, 30);
  }

  /**
   * Force hide credit page from help pages
   * 
   * @param {Boolean} _showCredits
   */
  _setAvailableCreditPage(_showCredits)
  {
    this.m_AvailableCreditPageFlag = _showCredits;
  }

  /**
   * Force hide RTP from help pages
   * 
   * @param {Boolean} _showRTP
   */
  _setAvailableRTP(_showRTP)
  {
    this.m_AvailableRtpFlag = _showRTP;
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
   * set bet  
   * 
   * @param {number} _NewBet
   */
  _setBet(_NewBet)
  {
    this.m_Bet = _NewBet; 
  }

  /**
   * set bet  
   * 
   * @param {Array} _WinLines
   */
  _setWinLines(_WinLines)
  {
    this.m_WinLines = _WinLines; 
  }
    
  /**
   * Changes help page to next one
   */
  _onNextClick()
  {
    // Chose the next Available amount
    this.m_Index++;
    this.m_Index = (!this.m_AvailableAutoplayFlag && this.m_Index == 8 ?  this.m_Index + 1 : this.m_Index);
    this.m_Index = (!this.m_AvailableCreditPageFlag && this.m_Index == 11 ?  this.m_Index - 1 : this.m_Index);

    // current help page to show
    this._updatePage();    
  }

  /**
   * Changes help page to previous one
   */
  _onPrevClick()
  {
    // Chose the prev Available amount
    this.m_Index--;
    this.m_Index = (!this.m_AvailableAutoplayFlag && this.m_Index == 8 ?  this.m_Index - 1 : this.m_Index);
    this.m_Index = (!this.m_AvailableCreditPageFlag && this.m_Index == 11 ?  this.m_Index - 1 : this.m_Index);

    // current help page to show
    this._updatePage();
  }

  /**
   * drag slider
   */
  _onPageDrag()
  {
    let area = this.getParam("area");
    let slider = this.getSliderObj("sideScrollBG");
    let focusPage = this.m_Pages.getAt(this.m_Index);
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
   * Init page 1 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage1(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(0);
    page._Title = getText("payLines");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let offsetY = 0;

    // add paylines sprite
    let sprite = this.m_Scene.add.sprite();
    page.add(sprite);
    sprite.setOrigin(0, 0);
    sprite.setPosition(0, offsetY);
    window.stResMngr.setTextureToSprite(sprite, "paylinesHelpPages01");
    offsetY += sprite.height + 10;

    // add paylines sprite
    sprite = this.m_Scene.add.sprite();
    page.add(sprite);
    sprite.setOrigin(0, 0);
    sprite.setPosition(0, offsetY);
    window.stResMngr.setTextureToSprite(sprite, "paylinesHelpPages02");
    offsetY += sprite.height + 10;

    // add paylines sprite
    sprite = this.m_Scene.add.sprite();
    page.add(sprite);
    sprite.setOrigin(0, 0);
    sprite.setPosition(0, offsetY);
    window.stResMngr.setTextureToSprite(sprite, "paylinesHelpPages03");
    offsetY += sprite.height + 10;

    // add paylines sprite
    sprite = this.m_Scene.add.sprite();
    page.add(sprite);
    sprite.setOrigin(0, 0);
    sprite.setPosition(0, offsetY);
    window.stResMngr.setTextureToSprite(sprite, "paylinesHelpPages04");
    offsetY += sprite.height + 10;

    // add paylines sprite
    sprite = this.m_Scene.add.sprite();
    page.add(sprite);
    sprite.setOrigin(0, 0);
    sprite.setPosition(0, offsetY);
    window.stResMngr.setTextureToSprite(sprite, "paylinesHelpPages05");
    offsetY += sprite.height + 10;

    page._height = offsetY;
    page._ready = true;
  }

  /**
   * Init page 2 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage2(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(1);
    page._Title = getText("payTable");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let offset3 = 20;
    let offsetY = 0;

    // High pay group
    let payObjs = this.m_Scene.make.container();
    page.add(payObjs);
    payObjs.add(this._initPayTitle(getText("highPaySymbols")));
    payObjs.add(this._initPayObj(10, getText("hp1")));
    payObjs.add(this._initPayObj(9, getText("hp2")));
    payObjs.add(this._initPayObj(8, getText("hp3")));
    this._sortPayObjs(payObjs, offsetY);
    offsetY += payObjs._height + offset3;

    // Mid pay group
    payObjs = this.m_Scene.make.container();
    page.add(payObjs);
    payObjs.add(this._initPayTitle(getText("midPaySymbols")));
    payObjs.add(this._initPayObj(7, getText("mp1")));
    payObjs.add(this._initPayObj(6, getText("mp2")));
    payObjs.add(this._initPayObj(5, getText("mp3")));
    this._sortPayObjs(payObjs, offsetY);
    offsetY += payObjs._height + offset3;

    // Low pay group
    payObjs = this.m_Scene.make.container();
    page.add(payObjs);
    payObjs.add(this._initPayTitle(getText("lowPaySymbols")));
    payObjs.add(this._initPayObj(4, getText("lp1")));
    payObjs.add(this._initPayObj(3, getText("lp2")));
    payObjs.add(this._initPayObj(2, getText("lp3")));
    payObjs.add(this._initPayObj(1, getText("lp4")));
    payObjs.add(this._initPayObj(0, getText("lp5")));
    this._sortPayObjs(payObjs, offsetY);
    offsetY += payObjs._height + offset3;

    // High pay FS group
    payObjs = this.m_Scene.make.container();
    page.add(payObjs);
    payObjs.add(this._initPayTitle(getText("fsHighPaySymbols")));
    payObjs.add(this._initPayObj(18, getText("fsHp1")));
    payObjs.add(this._initPayObj(17, getText("fsHp2")));
    payObjs.add(this._initPayObj(16, getText("fsHp3")));
    this._sortPayObjs(payObjs, offsetY);
    offsetY += payObjs._height + offset3;

    // Mid pay FS group
    payObjs = this.m_Scene.make.container();
    page.add(payObjs);
    payObjs.add(this._initPayTitle(getText("fsMidPaySymbols")));
    payObjs.add(this._initPayObj(15, getText("fsMp1")));
    payObjs.add(this._initPayObj(14, getText("fsMp2")));
    payObjs.add(this._initPayObj(13, getText("fsMp3")));
    this._sortPayObjs(payObjs, offsetY);
    offsetY += payObjs._height + offset3;

    page._height = offsetY;
    page._ready = true;
  }

  /**
   * Init page 2 obj
   */
  _updatePage2()
  {
    // avoid unused updates
    if(this.m_PayTables.length <= 0)
    {
      return;
    }

    // update the info for the page
    for(let i = 0; i < this.m_PayTables.length; i++)
    {
      let ref = this.m_PayTables[i];

      let val = "";
      let mult = this.m_Bet / this.m_WinLines.length;
      for(let j = 0; j < ref._values.length; j++)
      {
        val += window.stGameCtr.formatToCurrency(ref._values[j] * mult);
        val += "\n";
      }
      val = val.slice(0, val.length - 1);
      ref._pays.setString(val);
    }
  }

  /**
   * Init page 3 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage3(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(2);
    page._Title = getText("specialSymbols");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");
    let offsetY = 0;
    let sScale = 1.5;

    // wild symbol title
    let title = new stText(this.m_Scene);
    title.init("spTitle", this.m_Key);
    title.setSettings({ 
      x: 0, 
      y: offsetY, 
      width: area.width - 60, 
      height: 30 });
    title.setString(getText("wildSymbol"));
    title.setActive(true);
    page.add(title);
    this.addToDynamicArray(title);
    offsetY = offsetY + title.m_Settings.height;
    
    // wild symbol asset
    let symbol = this.m_Scene.add.sprite();
    window.stResMngr.setTextureToSprite(symbol, 11 + "_idleGround_00");
    symbol.setScale(sScale);
    symbol.setPosition((area.width - 60) * 0.5, offsetY + 25 + 
                       (getGameConfigParam("smRelativeSymbolSize")[1] * 0.5 * sScale));
    page.add(symbol);
    offsetY = symbol.y + (getGameConfigParam("smRelativeSymbolSize")[1] * 0.5 * sScale); 

    // wild symbol Desc
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: offsetY + 20, 
      width: area.width - 60, 
      height: area.height * 2.0 });
    desc.setString(getText("wildSymbolDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height;

    offsetY += 20;

    // Bonus symbol title
    title = new stText(this.m_Scene);
    title.init("spTitle", this.m_Key);
    title.setSettings({ 
      x: 0, 
      y: offsetY, 
      width: area.width - 60, 
      height: 30 });
    title.setString(getText("lootSymbol"));
    title.setActive(true);
    page.add(title);
    this.addToDynamicArray(title);
    offsetY = offsetY + title.m_Settings.height;
    
    // Bonus symbol asset
    symbol = this.m_Scene.add.sprite();
    window.stResMngr.setTextureToSprite(symbol, 12 + "_idleGround_00");
    symbol.setScale(sScale);
    symbol.setPosition((area.width - 60) * 0.5, offsetY + 25 + 
                       (getGameConfigParam("smRelativeSymbolSize")[1] * 0.5 * sScale));
    page.add(symbol);
    offsetY = symbol.y + (getGameConfigParam("smRelativeSymbolSize")[1] * 0.5 * sScale); 

    // Bonus symbol Desc
    desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: offsetY + 20, 
      width: area.width - 60, 
      height: area.height * 2.0 });
    desc.setString(getText("lootSymbolDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height;

    page._height = offsetY;
    page._ready = true;
  }

  /**
   * Init page 4 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage4(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(3);
    page._Title = getText("featureMechanics");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");

    // Page Desc
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: 0, 
      width: area.width - 60, 
      height: area.height * 5.0 });
    desc.setString(getText("featureMechanicsDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    
    page._height = desc.m_Settings.y + desc.m_Height;
    page._ready = true;
  }

  /**
   * Init page 5 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage5(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(4);
    page._Title = getText("featurePrizes");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");
    let offsetY = 0;
    let offsetX = 0;

    // Page Desc
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: 0, 
      width: area.width - 60, 
      height: area.height * 2.0 });
    desc.setString(getText("featuredPrizesDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Height + 45;

    // desc 1
    desc = new stText(this.m_Scene);
    desc.init("hpDesc2", this.m_Key);
    desc.setSettings({ 
      x: offsetX, 
      y: offsetY, 
      width: area.width - 60, 
      height: area.height });
    desc.setString(getText("fpDesc1"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height + 15;
    
    // separator h1
    let separator = this.m_Scene.add.sprite();
    window.stResMngr.setTextureToSprite(separator, "Paytables-Bar");
    separator.setDisplaySize(4, area.width - 60);
    separator.setOrigin(1, 0);
    separator.setPosition(offsetX, offsetY);
    separator.setRotation(-Math.PI * 0.5);
    page.add(separator);
    offsetY += 24;
    offsetX = 20;

    // desc 2
    desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: offsetX, 
      y: offsetY, 
      width: area.width - 80, 
      height: area.height });
    desc.setString(getText("fpDesc2"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetX = 0;
    offsetY = desc.m_Settings.y + desc.m_Height + 45;

    // desc 3
    desc = new stText(this.m_Scene);
    desc.init("hpDesc2", this.m_Key);
    desc.setSettings({ 
      x: offsetX, 
      y: offsetY, 
      width: area.width - 60, 
      height: area.height });
    desc.setString(getText("fpDesc3"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height + 15;

    // separator h2
    separator = this.m_Scene.add.sprite();
    window.stResMngr.setTextureToSprite(separator, "Paytables-Bar");
    separator.setDisplaySize(4, area.width - 60);
    separator.setOrigin(1, 0);
    separator.setPosition(offsetX, offsetY);
    separator.setRotation(-Math.PI * 0.5);
    page.add(separator);
    offsetY += 24;
    offsetX = 20;

    // desc 4
    desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: offsetX, 
      y: offsetY, 
      width: area.width - 80, 
      height: area.height });
    desc.setString(getText("fpDesc4"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetX = 0;
    offsetY = desc.m_Settings.y + desc.m_Height;

    page._height = offsetY;
    page._ready = true;
  }

  /**
   * Init page 6 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage6(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(5);
    page._Title = getText("freeSpin");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");
    let offsetY = 0;

    // Page Desc
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: 0, 
      width: area.width - 60, 
      height: area.height * 2.0 });
    desc.setString(getText("fsDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Height;

    page._height = offsetY;
    page._ready = true;
  }

  /**
   * Init page 7 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage7(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(6);
    page._Title = getText("generalInfo");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");

    // Page Desc
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: 0, 
      width: area.width - 60, 
      height: area.height * 5.0 });
    if(this.m_RTP.includes("93"))
    {
      desc.setString(getText((this.m_AvailableRtpFlag ? "generalInfoDesc_93%" : "generalInfoDescNoRTP")));
    }
    else if(this.m_RTP.includes("95"))
    {
      desc.setString(getText((this.m_AvailableRtpFlag ? "generalInfoDesc" : "generalInfoDescNoRTP")));
    }
    else if(this.m_RTP.includes("97"))
    {
      desc.setString(getText((this.m_AvailableRtpFlag ? "generalInfoDesc_97%" : "generalInfoDescNoRTP")));
    }
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    
    page._height = desc.m_Settings.y + desc.m_Height;
    page._ready = true;
  }

  /**
   * Init page 8 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage8(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(7);
    page._Title = getText("skillBalancePot");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");

    // Page Desc
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: 0, 
      width: area.width - 60, 
      height: area.height * 5.0 });
    desc.setString(getText("skillBalancePotDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    
    page._height = desc.m_Settings.y + desc.m_Height;
    page._ready = true;
  }

  /**
   * Init page 9 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage9(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(8);
    page._Title = getText("autoSpin");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");
    let offsetY = 0;

    // Page Desc
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc1", this.m_Key);
    desc.setSettings({ 
      x: 0,   
      y: offsetY, 
      width: area.width - 60, 
      height: area.height * 5.0 });
    desc.setString(getText("autoSpinDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    
    page._height = desc.m_Settings.y + desc.m_Height;
    page._ready = true;
  }

  /**
   * Init page 10 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage10(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(9);
    page._Title = getText("interfaceGlossary");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");
    let offsetY = 90;

    // Desc Image
    let descImage = this.m_Scene.add.sprite();
    descImage.setOrigin(0.5, 0);
    descImage.setPosition((area.width - 60) * 0.5, offsetY);
    page.add(descImage);
    
    page._ready = true;

    this._resizePage10();
  }

  /**
   * resize page 10 obj
   */
  _resizePage10()
  {
    // get page
    let page = this.m_Pages.getAt(9);
    if(!page._ready)
    {
      return;
    }   

    // Desc Image
    let descImage = page.getAt(0);
    if(window.stResMngr.m_Res == "1280x720")
    {
      descImage.y = 90;
      window.stResMngr.setTextureToSprite(descImage, "glossary");
    }
    else
    {
      descImage.y = -10;
      window.stResMngr.setTextureToSprite(descImage, "glossaryP");
    }
    
    page._height = descImage.y + descImage.height;
  }

  /**
   * Init page 11 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage11(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(10);
    page._Title = getText("interfaceGlossary");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");

    // Page Desc
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc2", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: 0, 
      width: area.width - 110, 
      height: area.height * 2.0 });
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);

    page._ready = true;

    this._resizePage11();
  }

  /**
   * resize page 11 obj
   */
  _resizePage11()
  {
    // get page
    let page = this.m_Pages.getAt(10);
    if(!page._ready)
    {
      return;
    }   

    // Page Desc
    let desc = page.getAt(0);

    if(window.stResMngr.m_Res == "1280x720")
    {
      desc.setString(getText("interfaceGlossaryDescL"));
    }
    else
    {
      desc.setString(getText("interfaceGlossaryDescP"));
    }

    page._height = desc.m_Settings.y + desc.m_Height;
  }

  /**
   * Init page 12 obj
   * 
   * @param {Number} _OffsetX
   * @param {Number} _OffsetY
   */
  _initPage12(_OffsetX, _OffsetY)
  {
    // get page
    let page = this.m_Pages.getAt(11);
    page._Title = getText("credits");
    page._Slider = 0;
    page._OffsetX = _OffsetX;
    page._OffsetY = _OffsetY;
    page.setPosition(_OffsetX, _OffsetY);

    let area = this.getParam("area");
    let offsetY = 0;

    // Page SUBTITTLE 
    let desc = new stText(this.m_Scene);
    desc.init("hpDesc4", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: offsetY, 
      width: area.width - 60, 
      height: area.height * 2.0 });
    desc.setString(getText("creditsDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height;

    // Page desc
    desc = new stText(this.m_Scene);
    desc.init("hpDesc3", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: offsetY + 30, 
      width: area.width - 60, 
      height: area.height * 2.0 });
    desc.setString(getText("creditsNames"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height;

    // rules desc
    desc = new stText(this.m_Scene);
    desc.init("hpDesc4", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: offsetY, 
      width: area.width - 60, 
      height: area.height });
    desc.setString(getText("rulesDesc"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height;

    // rules date
    desc = new stText(this.m_Scene);
    desc.init("hpDesc3", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: offsetY, 
      width: area.width - 60, 
      height: area.height });
    desc.setString(getText("rulesDate"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height;
    
    // The version
    desc = new stText(this.m_Scene);
    desc.init("hpDesc3", this.m_Key);
    desc.setSettings({ 
      x: 0, 
      y: offsetY, 
      width: area.width - 60, 
      height: area.height });
    desc.setString("v" + getGameConfigParam("gameBuild"));
    desc.setActive(true);
    page.add(desc);
    this.addToDynamicArray(desc);
    offsetY = desc.m_Settings.y + desc.m_Height;

    page._height = offsetY;
    page._ready = true;
  }

  /**
   * Return a text with pay title
   * 
   * @param {string} _Title
   */
  _initPayTitle(_Title)
  {
    let area = this.getParam("area");

    let title = new stText(this.m_Scene);
    title.init("ptTitle", this.m_Key);
    title.setSettings({ 
      x: 0, 
      y: 0, 
      width: area.width - 60, 
      height: 35 });
    title.setString(_Title);
    title.setActive(true);
    this.addToDynamicArray(title);
    
    return title;
  }

  /**
   * Return a container with the pay obj
   * 
   * @param {Number} _SymbolID
   * @param {string} _Title
   */
  _initPayObj(_SymbolID, _Title)
  {
    let offset1 = 8;
    _SymbolID = (_SymbolID < 10 ? "0" + _SymbolID : _SymbolID);

    // obj to wok on
    let payObj = this.m_Scene.make.container();

    // get values and coincidences settings
    let values = [];
    let coincidences = "";
    for(let i = 0; i < this.m_PayTableInfo.length; i++)
    {
      if(this.m_PayTableInfo[i]._symbolType == _SymbolID)
      {
        for(let j = this.m_PayTableInfo[i]._info.length - 1; j >= 0; j--)
        {
          coincidences += this.m_PayTableInfo[i]._info[j]._coincidence.toString();
          coincidences += "\n";

          values.push(this.m_PayTableInfo[i]._info[j]._pay);
        }
        coincidences = coincidences.slice(0, coincidences.length - 1);

        break;
      }
    }

    // sub title
    let title = new stText(this.m_Scene);
    title.init("ptSubTitle", this.m_Key);
    title.setString(_Title);
    title.setSettings({ 
      x: 15, 
      y: 0, 
      width: 450, 
      height: 30 });
    title.setActive(true);
    payObj.add(title);
    this.addToDynamicArray(title);
    payObj._height = title.m_Settings.height;
    
    // all background
    let background = new st9Slice(this.m_Scene);
    background.init("ptBackground", this.m_Key);
    background.setSettings({
      x: 0, 
      y: title.m_Settings.height + offset1, 
      width: title.m_Settings.x + title.m_Settings.width, 
      height: 180 });
    background.disableInteractive();
    payObj.add(background);
    this.addToDynamicArray(background);
    payObj._height += offset1;
    payObj._height += background.m_Settings.height;
    payObj._width = background.m_Settings.width;

    // line background
    let lineBackground = new st9Slice(this.m_Scene);
    lineBackground.init("ptGround", this.m_Key);
    lineBackground.setSettings({ 
      x: background.m_Settings.x + 140, 
      y: background.m_Settings.y + 8, 
      width: ((background.m_Settings.width - 148) ) | 0, 
      height: (background.m_Settings.height - 16) | 0 });
    lineBackground.disableInteractive();
    payObj.add(lineBackground);
    this.addToDynamicArray(lineBackground);
    
    // lines
    let lines = new stText(this.m_Scene);
    lines.init("ptLines", this.m_Key);
    lines.setSettings({ 
      x: lineBackground.m_Settings.x, 
      y: lineBackground.m_Settings.y + 8, 
      width: 50, 
      height: lineBackground.m_Settings.height - 16 });
    lines.setString(coincidences);
    lines.setActive(true);
    payObj.add(lines);
    this.addToDynamicArray(lines);

    // separator
    let separator = this.m_Scene.add.sprite();
    window.stResMngr.setTextureToSprite(separator, "Paytables-Bar");
    separator.setOrigin(0, 0);
    separator.setPosition(lines.m_Settings.x + lines.m_Settings.width, 
                          lineBackground.m_Settings.y + 6);
    separator.setDisplaySize(4, lineBackground.m_Settings.height - 12);
    payObj.add(separator);

    // pays
    let pays = new stText(this.m_Scene);
    pays.init("ptPays", this.m_Key);
    pays.setSettings({ 
      x: separator.x + 4, 
      y: lines.m_Settings.y, 
      width: lineBackground.m_Settings.width - lines.m_Settings.width - 4, 
      height: lines.m_Settings.height });
    pays.setActive(true);
    payObj.add(pays);
    this.addToDynamicArray(pays);

    // symbol
    let symbol = this.m_Scene.add.sprite();
    window.stResMngr.setTextureToSprite(symbol, _SymbolID + "_idleGround_00");
    symbol.setPosition((lineBackground.m_Settings.x * 0.5) | 0, 
                       (background.m_Settings.y + (background.m_Settings.height * 0.5)) | 0);
    symbol.setDisplaySize(120, 88);
    payObj.add(symbol);

    // save the reference
    this.m_PayTables.push({ 
      _pays: pays, 
      _values: values, 
    });

    return payObj;
  }

  /**
   * Sort the given pay objects to fit in the area
   * 
   * @param {Phaser.GameObjects.Container} _PayObjs
   * @param {Number} _OffsetY
   */
  _sortPayObjs(_PayObjs, _OffsetY)
  {
    let offset2 = 15;
    let offset3 = 25;

    // all position offset
    _PayObjs.setPosition(0, _OffsetY);
    _PayObjs._height = 0;

    // internal objects
    let offsetX = 80;
    let offsetY = _PayObjs.getAt(0).m_Settings.height + offset2;
    _PayObjs._height += offsetY;
    
    for(let i = 1; i < _PayObjs.length; i++)
    {
      _PayObjs.getAt(i).setPosition(offsetX, offsetY);

      /*if(i % 2)
      {
        offsetX = _PayObjs.getAt(i)._width + 38;
        _PayObjs._height += _PayObjs.getAt(i)._height;
      }
      else*/
      {
        offsetY += _PayObjs.getAt(i)._height + offset3;
        _PayObjs._height += _PayObjs.getAt(i)._height + offset3;
      }
    }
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
