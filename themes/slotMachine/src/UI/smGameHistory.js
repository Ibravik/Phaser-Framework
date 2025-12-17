
import smUI from "../system/smUI";
import { clamp, getText, getGameConfigParam, rand } from "../../../../src/utilities/stUtilities";
import stText from "../../../../src/core/stText";
import smSymbol from "../core/smSymbol";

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
     * Current game history obj. This object have all the game entrances for the last n games in
     * server
     *
     * @name m_GameHistory
     * @type {Array}
     */
    this.m_GameHistory = [];

    /**
     * 	The brand used for things like displaying logos. If not passed defaults to 'gjg'
     *
     * @name m_Branding
     * @type {String}
     */
    this.m_Branding = "";

    // ----------------------------Class members--------------------------------
    
    /**
     * UI mask
     *
     * @name m_Mask
     * @type {Phaser.graphics}
     */
    this.m_Mask = null;

    /**
     * Base container
     *
     * @name m_History
     * @type {Phaser.GameObjects.Container}
     */
    this.m_History = null;
    
    /**
     * List of wager events
     *
     * @name m_Groups
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Groups = null;

    /**
     * Wager event
     *
     * @name m_Event
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Event = null;

    /**
     * current selected wager info
     *
     * @name m_Info
     * @type {Object}
     */
    this.m_GroupInfo = null;

    /**
     * Loading sprite
     * 
     * @name m_LoadingSprite
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_LoadingSprite = null;

    /**
     * True if we want to rotate the loading sprite
     * 
     * @name m_PlayLoadingRotation
     * @type {Boolean}
     */
    this.m_StartLoading = false;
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

    // init group container
    this._createExtraObjs();
    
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
    // reset last view
    if(this.visible != this.m_ActiveFlag)
    {
      this.m_Groups.visible = false;
      this.m_Event.visible = false;
    }

    /**
     * Default class update
     */
    super.update();

    // Init loading anim
    if(this.visible && this.m_StartLoading)
    {
      this.m_LoadingSprite.visible = true;
      this.m_LoadingSprite.rotation += 0.01;
    }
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
    let current = this.get9SliceObj("bgMid").m_Settings;

    // get current scale
    let scale = Math.min(current.width / relative.width, current.height / relative.height);
    
    // set the position por the main container
    this.m_History.setPosition(current.x, current.y);

    // set the container scale
    this.m_History.setScale(scale, scale);

    // resize the ui mask
    this._resizeMask(current);

    // update logo visible
    this._updateBrandLogo();

    // Set loading position
    this.m_LoadingSprite.setPosition(current.x + (330  * scale), 
                                     current.y + (400  * scale));
  }

  /**
   * Set flag to start the anim
   */
  startLoading()
  {
    this.m_StartLoading = true;
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
   /**
   * Create extra objects the interface needs
   */
  _createExtraObjs()
  {
    // reference obj
    let area = this.getParam("area");
    this.getButtonObj("historyData").visible = false;

    // init ui mask 
    this.m_Mask = this.m_Scene.make.graphics();

    // base container
    this.m_History = this.m_Scene.make.container();
    this.m_History.setDepth(this.length);
    this.add(this.m_History);

    // wager array
    this.m_Groups = this.m_Scene.make.container();
    this.m_Groups.setDepth(this.m_History.length);
    this.m_History.add(this.m_Groups);
    this.m_Groups.add(this._createGroup());

    // waguer
    this.m_Event = this.m_Scene.make.container();
    this.m_Event.setDepth(this.m_History.length);
    this.m_Event._Index = 0;
    this.m_History.add(this.m_Event);
  
    // wager text
    let desc = new stText(this.m_Scene);
    desc.init("ghGroup", this.m_Key);
    this.m_Event.add(desc);
    this.addToDynamicArray(desc);
    this.m_Event._desc = desc;

    // wager default reels
    let reels = this._createWinSlot();
    this.m_Event.add(reels);
    this.m_Event._reels = reels;

    // wager win 
    let win = this.m_Scene.make.container();
    win.add(this._createWinObj());
    this.m_Event.add(win);
    this.m_Event._Win = win;

    // Create loading sprite
    this.m_LoadingSprite = this.m_Scene.add.sprite();
    this.m_LoadingSprite.setTexture("loadingSpinner");
    this.add(this.m_LoadingSprite);
  }

  /**
   * Initialize the reel object array for slot machine example
   */
  _createWinSlot()
  {
    // The reel area for all obj attached 
    let reelArea = this.m_Scene.make.container();
    reelArea.x = 40;
    
    // Add reel divs
    let info = window.stResMngr.getTextureInfo("reel");
    let divContainer = null;
    if(info)
    {
      divContainer = this.m_Scene.make.container();
      reelArea.add(divContainer);
      reelArea._divContainer = divContainer;
    }
  
    // set reel border
    let border = this.m_Scene.add.sprite();
    border.setOrigin(0, 0);
    border.setPosition(-7, -35);
    border.setScale(1, 1.1);
    window.stResMngr.setTextureToSprite(border, "reelsGame_reels_1280x720");
    reelArea.add(border);
    reelArea._border = border;   
    
    // reel obj
    let reelContainer = this.m_Scene.make.container();
    reelArea.add(reelContainer);
    reelArea._reelContainer = reelContainer;
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {      
      // reel
      for(let j = 0; j < getGameConfigParam("smSlotReelConfig")[0]; j++)
      { 
        let symbol = new smSymbol(this.m_Scene); 
        reelContainer.add(symbol);
        symbol.init();
        symbol.m_Foreground.setScale(0.5, 0.5);
        symbol.setEnable(false);
        this.addToDynamicArray(symbol);
      }

      // reel division
      if(divContainer && i < (getGameConfigParam("smSlotReelConfig")[1] - 1))
      {
        let newDiv = this.m_Scene.add.sprite();
        window.stResMngr.setTextureToSprite(newDiv, "reel");
        divContainer.add(newDiv);
      }
    }

    // winline line XD
    let line = this.m_Scene.make.graphics();
    reelArea.add(line);
    reelArea._line = line;

    return reelArea;
  }

  /**
   * Init individual win info 
   */
  _createWinObj()
  {
    // group for all
    let win = this.m_Scene.make.container();
    let area = this.getParam("area");

    // text
    let desc = new stText(this.m_Scene);
    desc.init("ghGroup", this.m_Key);
    desc.setSettings({ 
      x: 40, 
      y: 0, 
      width: area.width - 60, 
      height: area.height
    });
    win.add(desc);
    this.addToDynamicArray(desc);
    win._desc = desc;

    // reels
    let reels = this._createWinSlot();
    win.add(reels);
    win._reels = reels;

    return win;
  }

  /**
   * Init individual wager info
   */
  _createGroup()
  {
    // group for all
    let group = this.m_Scene.make.container();
    let area = this.getParam("area");

    // BG
    let background = this.m_Scene.add.sprite();
    group.add(background);
    group._background = background;
    
    // desc
    let desc = new stText(this.m_Scene);
    desc.init("ghGroup", this.m_Key);
    desc.setSettings({ 
      x: 60, 
      y: 0, 
      width: area.width - 110, 
      height: area.height 
    });
    group.add(desc);
    this.addToDynamicArray(desc);
    group._desc = desc;

    // bind callbacks
    background.on("pointerover", this._onGroupHover.bind(this, desc, background));
    background.on("pointerout", this._onGroupOut.bind(this, desc, background));
    background.on("pointerdown", this._onGroupClick.bind(this, group));
    
    return group;
  }

  /**
   * Reset reel area config :S
   * 
   * @param {Object} _reelArea
   * @param {Array} _spinResult
   * @param {Object} _winInfo
   */
  _resetReelArea(_reelArea, _spinResult, _winInfo = null)
  {
    // relative area to work on
    let area = this.getParam("area");

    // reset containers
    _reelArea.add(_reelArea._line);

    // reset line
    _reelArea._line.clear();
    _reelArea._line.lineStyle(5, 0x58bff1, 1.0);

    // get positions and scale settings
    _reelArea._lengthX = getGameConfigParam("smSlotReelConfig")[1] * 
                         getGameConfigParam("smRelativeSymbolSize")[0];
    _reelArea._lengthX += (getGameConfigParam("smSlotReelConfig")[1] - 1) * 
                           getGameConfigParam("smSymbolOffset")[0];
    let scale = (area.width - 100) / _reelArea._lengthX;

    _reelArea._lengthY = getGameConfigParam("smSlotReelConfig")[0] * 
                         getGameConfigParam("smRelativeSymbolSize")[1];
    _reelArea._lengthY += (getGameConfigParam("smSlotReelConfig")[0] - 1) * 
                           getGameConfigParam("smSymbolOffset")[1];
    scale = (scale < (area.height / _reelArea._lengthY) ? scale : (area.height / _reelArea._lengthY));

    let offsetX = getGameConfigParam("smSymbolOffset")[0] + 
                  getGameConfigParam("smRelativeSymbolSize")[0];

    let offsetY = getGameConfigParam("smSymbolOffset")[1] + 
                  getGameConfigParam("smRelativeSymbolSize")[1];

    let xPos = getGameConfigParam("smRelativeSymbolSize")[0] * 0.5;

    let yPos = getGameConfigParam("smRelativeSymbolSize")[1] * 0.5;

    let symbolIndex = 0;

    let winLine = [];

    let oc = 0;

    _reelArea._line.beginPath();

    // set all settings to the symbols
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {      
      // reel
      let posY = yPos;
      for(let j = 0; j < getGameConfigParam("smSlotReelConfig")[0]; j++)
      { 
        let symbol = _reelArea._reelContainer.getAt(symbolIndex++);
        let type = (_spinResult[i][j] < 0 ? rand(0, 10) : _spinResult[i][j]);
        let state = (_spinResult[i][j] < 0 ? "disable" : "idle");
        
        // add win line
        if(_winInfo)
        {
          state = (_spinResult[i][j] < 0 ? "disable" : "noWin");
          _reelArea._line.visible = (_winInfo.pid >= 0);
          if((_winInfo.line[i] - 1) == j)
          {
            if(oc == 0)
            {
              _reelArea._line.moveTo(xPos, posY);
            }
            else
            {
              _reelArea._line.lineTo(xPos, posY);
            }
    
            if(oc < _winInfo.oc)
            {
              if(_winInfo.m.includes("ScatterPattern") && _winInfo.t.includes("sw"))// cash only
              {
                state = "align";
              }
              else
              {
                state = "win";
              }
            }
            else
            {
              state = "noWin";
            }
            winLine.push(symbol);
            oc++;
          }
        }
        symbol.setPosition(xPos, posY);
        symbol.setTypeID(type);
        symbol.playStateAnim(state);

        posY += offsetY;
      }
      
      // divition
      if(_reelArea._divContainer && i < (getGameConfigParam("smSlotReelConfig")[1] - 1))
      {
        let x = xPos + 
                (getGameConfigParam("smRelativeSymbolSize")[0] * 0.5) + 
                (getGameConfigParam("smSymbolOffset")[1] * 0.5);
        let y = _reelArea._lengthY * 0.5;

        _reelArea._divContainer.getAt(i).setPosition(x, y);
      }
      xPos += offsetX;
    }

    // finish win line info
    _reelArea._line.strokePath();
    _reelArea._reelContainer.add(_reelArea._line);
    for(let j = 0; j < winLine.length; j++)
    {
      _reelArea._reelContainer.bringToTop(winLine[j]);
    }

    // set scale settings
    _reelArea.setScale(scale, scale);
    _reelArea._lengthY *= scale;
    _reelArea._lengthX *= scale;
  }

  /**
   * Update wager info array in game history
   */
  _resetGroups()
  {
    // obj to work on
    let offsetY = 40;
    let area = this.getParam("area");
    
    // reset buffer
    for(let i = 0; i < this.m_Groups.length; i++)
    {
      this.m_Groups.getAt(i).visible = false;
    }

    // set text
    for(let i = 0; i < this.m_GameHistory.length; i++)
    {
      // get current group
      let group = null;
      if(i < this.m_Groups.length)
      {
        group = this.m_Groups.getAt(i);
      }
      else
      {
        group = this._createGroup();
        this.m_Groups.add(group);
      }
      
      // get settings 
      let info = this.m_GameHistory[i];
      let date = info._date.toLocaleDateString(info._locale);
      let time = info._date.toLocaleTimeString(info._locale);
      let bet = window.stGameCtr.formatToCurrency(info._bet);
      let rewards = info._rewards;

      // set group settings
      group.y = offsetY;
      group.visible = true;
      group._info = info;

      // set Text
      group._desc.m_Text = "";
      group._desc.m_Style = null;
      group._desc.setString(
        getText("history_date") + " " + date + "    " + getText("history_starttime") + " " + time + 
        "\n" + getText("bet") + " " + bet + "    " + getText("history_rewards") + " " + rewards); 
      group._desc.setStyleFromJson(window.stResMngr.getTextStyleByID("GH_Thick_Green_LeftTop"));     
      group._desc.setActive(true);
    
      // set background
      group._background.x = group._desc.m_Settings.x + (group._desc.m_Settings.width * 0.5);
      group._background.y = group._desc.m_Settings.y + (group._desc.m_Height * 0.5);
      window.stResMngr.setTextureToSprite(group._background, "gameHistory_historyData_btn_idle_720x1280");
      group._background.setInteractive();
      
      // Y buffer
      if(i < this.m_GameHistory.length - 1)
      {
        offsetY += group._desc.m_Height;
      }
      offsetY += 30;
    }
  
    // final settings
    this.m_Event.y = 0;
    this.m_Event._height = 0;
    this.m_Event.visible = false;

    this.m_Groups.y = 0;
    this.m_Groups._height = offsetY;
    this.m_Groups.visible = true;

    let slider = this.getSliderObj("sideScrollBG");
    slider.setValue(0);
    slider.visible = offsetY > area.height;

    this.getButtonObj("rightArrow").visible = false;
    this.getButtonObj("leftArrow").visible = false;
    this.getTextObj("gameHistoryPages").visible = false;
  }

  /**
   * Update info for only one wager
   * 
   * @param {Number} _Index
   */
  _resetEvent(_Index)
  {
    // obj to work on 
    this.m_Event._Index = clamp(_Index, 0, this.m_GroupInfo._events.length - 1);
    let area = this.getParam("area");
    this.getTextObj("gameHistoryPages").setString(
      this.m_Event._Index + 1 + " - " + 
      this.m_GroupInfo._events.length);
    let offsetY = 38;

    // reset buffer
    for(let i = 0; i < this.m_Event._Win.length; i++)
    {
      this.m_Event._Win.getAt(i).visible = false;
    }

    // get settings 
    let info = this.m_GroupInfo._events[this.m_Event._Index];
    let roundID = info.data.g;
    let date = info._date.toLocaleDateString(info._locale);
    let time = info._date.toLocaleTimeString(info._locale);
    let balance = (info._wallet >= 0 ? window.stGameCtr.formatToCurrency(info._wallet) : "");
    let bet = (info.bet > 0 ? window.stGameCtr.formatToCurrency(info.bet) : "");
    let win = window.stGameCtr.formatToCurrency(info._totalWin);
    let wins = info._wins.toString();

    // set text 
    this.m_Event._desc.m_Text = "";
    this.m_Event._desc.m_Style = null;
    this.m_Event._desc.setString(
      getText("history_roundID") + " " +  
      "\n" + roundID + 
      "\n" + "    " + getText("history_date") + " " + date + //theDate.toLocaleString();
      "\n" + "    " + getText("history_starttime") + " " + time + 
      "\n" + 
      "\n" + getText("history_transaction") + " " + 
      (balance != "" ? "\n" + "    " + getText("history_startbalance") + " " + balance : "") +
      (bet != "" ? "\n" + "    " + getText("history_totalbet") + " " + bet : "") +
      (info._fsOn ? "\n" + "    " + getText("history_freespinstotalwin") + " " + window.stGameCtr.formatToCurrency(info._currentFsWin) : "") +  
      "\n" + "    " + (info._fsOn ? getText("history_freespinsinglewin") :  getText("history_win")) + " " + win + 
      "\n" + "    " + getText("history_numberofwins") + " " + wins); 
    this.m_Event._desc.setStyleFromJson(window.stResMngr.getTextStyleByID("GH_Thick_Green_LeftTop"));     
    this.m_Event._desc.setActive(true);
    this.m_Event._desc.setSettings({ 
      x: 40, 
      y: offsetY, 
      width: area.width - 60, 
      height: area.height * 2
    });
    
    // Set default reel if no wins found
    if(info.data.wins.length <= 0)
    {
      offsetY += this.m_Event._desc.m_Height + 35;
      this.m_Event._reels.visible = true;

      this._resetReelArea(this.m_Event._reels, info._spinResult);
      this.m_Event._reels.y = offsetY;
    }
    else
    {
      offsetY += this.m_Event._desc.m_Height + 30;
      this.m_Event._reels.visible = false;
    }
    
    // win info
    let winIndex = 0;
    for(let i = 0; i < info.data.wins.length; i++)
    {
      // get info to show
      let winInfo = info.data.wins[i];

      // check only valid lines to show
      if(!winInfo.m || !winInfo.t || 
         (!(winInfo.m.includes("cash") && winInfo.t.includes("bw")) && // cash
          !(winInfo.b.includes("scp") && winInfo.t.includes("bw")) && // skill
          !(winInfo.m.includes("Line") && winInfo.t.includes("sw")) &&  // line/fsline
          !(winInfo.m.includes("ScatterPattern") && winInfo.t.includes("sw")))) // chest
      {
        continue;
      }
      winIndex++;

      // Get  obj to work on
      let winObj = null;
      if(i < this.m_Event._Win.length)
      {
        winObj = this.m_Event._Win.getAt(i);
      }
      else
      {
        winObj = this._createWinObj();
        this.m_Event._Win.add(winObj);
      }

      // win obj settings
      winObj.visible = true;
      winObj.y = offsetY;

      // get settings
      let line = "";
      if(winInfo.m)
      {
        if(winInfo.m.includes("Line"))
        {
          line = getText("history_linewin");
        }
        else if(winInfo.m.includes("ScatterPattern"))
        {
          line = getText("history_lootboxalign");
        }
        else if(winInfo.m.includes("cash"))
        {
          line = getText("history_lootboxcashprize");
        }
        else if(winInfo.m.includes("scp"))
        {
          line = getText("history_skillbalancepot");
        }
      }      

      // update text
      winObj._desc.m_Text = "";
      winObj._desc.m_Style = null;
      winObj._desc.setString(
        "    " + getText("history_win") + " " + winIndex + 
        (line != "" ? "\n" + "        " + getText("history_wintype") + " " + line : "" ) +
        (winInfo.pid >= 0 ? "\n" + "        " + getText("history_linenumber") + " " + winInfo.pid : "" ) +
        (winInfo.pid >= 0 ? "\n" + "        " + getText("history_linedirection") + " -->" : "" ) +
        (winInfo.oc ? "\n" + "        " + getText("history_numberofsymbols") + " " + winInfo.oc : "" ) +
        (winInfo.w > 0 ? "\n" + "        " + getText("history_winamount") + " " + window.stGameCtr.formatToCurrency(winInfo.w) : "")); 
      winObj._desc.setStyleFromJson(window.stResMngr.getTextStyleByID("GH_Thick_Green_LeftTop"));     
      winObj._desc.setActive(true);

      // unpdate reels
      this._resetReelArea(winObj._reels, info._spinResult, winInfo);
      winObj._reels.y = winObj._desc.m_Height + 35;
      offsetY += winObj._reels.y + winObj._reels._lengthY + 50;
    }
    offsetY -= 70;

    // final settings
    this.m_Event.y = 0;
    this.m_Event._height = offsetY;
    this.m_Event.visible = true;

    this.m_Groups.y = 0;
    this.m_Groups._height = offsetY;
    this.m_Groups.visible = false;

    let slider = this.getSliderObj("sideScrollBG");
    slider.setValue(0);
    slider.visible = offsetY > area.height;

    this.getButtonObj("rightArrow").visible = (this.m_Event._Index < this.m_GroupInfo._events.length - 1);
    this.getButtonObj("leftArrow").visible = (this.m_Event._Index > 0);
    this.getTextObj("gameHistoryPages").visible = true;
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
    
    this.m_History.mask = new Phaser.Display.Masks.GeometryMask(this.m_Scene, this.m_Mask);
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update help page info
    window.stGameCtr.__subDataUpdate("GameHistory", 
                                     this._setGameHistory.bind(this));

    // Update sound FX mute flag data
    window.stGameCtr.__subDataUpdate("Branding",
                                     this._setBranding.bind(this));

    // next btn
    this.getButtonObj("rightArrow").bindOnPressed(this._onNextClick.bind(this));

    // prev menu btn
    this.getButtonObj("leftArrow").bindOnPressed(this._onPrevClick.bind(this));

    // help page slider
    this.getSliderObj("sideScrollBG").bindOnDrag(this._onDrag.bind(this));

    // close button
    this.getButtonObj("close").bindOnPressed(this._onCloseClick.bind(this));

    // dark mask
    this.bindOnPressedDarkMask(this._onMaskClick.bind(this));
  }

  /**
   * Set game history info
   * 
   * @param {Array} _GameHistory
   */
  _setGameHistory(_GameHistory)
  {
    // Stop loading
    this.m_StartLoading = false;
    this.m_LoadingSprite.visible = false;
    this.m_LoadingSprite.rotation = 0;

    // Set history data
    this.m_GameHistory = _GameHistory;
    this._resetGroups();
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
   * drag slider
   */
  _onDrag()
  {
    let area = this.getParam("area");
    let slider = this.getSliderObj("sideScrollBG");
    let height = 0;
    if(this.m_Groups.visible)
    {
      height = this.m_Groups._height;
    }
    else if(this.m_Event.visible)
    {
      height = this.m_Event._height;
    }
    
    let y = slider.getValue() * (area.height - height);
    this.m_Groups.y = y;
    this.m_Event.y = y;
  }

  /**
   * Changes help page to next one
   */
  _onNextClick()
  {
    this._resetEvent(this.m_Event._Index + 1);
  }

  /**
   * Changes help page to previous one
   */
  _onPrevClick()
  {
    this._resetEvent(this.m_Event._Index - 1);
  }

  /**
   * Close btn 
   */
  _onCloseClick()
  {
    if(this.m_Event.visible)
    {
      this._resetGroups();

      return;
    }
    window.stGameCtr.__hideUI();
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
   * Update info for only one wager
   * 
   * @param {Object} _Group
   */
  _onGroupClick(_Group)
  {
    this.m_GroupInfo = _Group._info;
    this._resetEvent(0);
  }

  /**
   * Set text hover style
   * 
   * @param {stText} _Row
   * @param {Object} _Background
   */
  _onGroupHover(_Row, _Background)
  {
    _Row.setStyleFromJson(window.stResMngr.getTextStyleByID("GH_Plain_White_LeftTop"));
    window.stResMngr.setTextureToSprite(_Background, "gameHistory_historyData_btn_hover_720x1280");
    _Background.setInteractive();
  }

  /**
   * Set text normal style
   * 
   * @param {stText} _Row
   * @param {Object} _Background
   */
  _onGroupOut(_Row, _Background)
  {
    _Row.setStyleFromJson(window.stResMngr.getTextStyleByID("GH_Thick_Green_LeftTop"));
    window.stResMngr.setTextureToSprite(_Background, "gameHistory_historyData_btn_idle_720x1280");
    _Background.setInteractive();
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
