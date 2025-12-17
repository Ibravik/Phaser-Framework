
import Phaser from "phaser";
import smUI from "../system/smUI";
import { showNumGrowAnim, showStandardAnim, getGameConfigParam } from "../../../../src/utilities/stUtilities";
import { eSOUND_PRIORITY } from "../../../../src/managers/stSoundManager";
import { eSLOT_MACHINE_STATE, eGAME_STATE } from "../controllers/smGameController";
import smReel from "../core/smReel";
import smWinLine from "../core/smWinLine";
import smSymbol from "../core/smSymbol";
import stText from "../../../../src/core/stText";
import stSpine from "../../../../src/core/stSpine";

/**
 * @classdesc
 * This represent a bunch of reels and symbols. 
 *  
 * @class slotMachine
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
     * Server slot machine result. This is the symbol index array that going to 
     * show in slot machine reels
     *
     * @name m_SpinResult
     * @type {Array}
     */
    this.m_SpinResult = { _UpdateFlag : false, _Array : [] };

    /**
     * Server slot machine smash buffer. This array contain the buffer to allow the k.o. smash 
     * feature per reel [[ { _symbolID : 0, _available : true } ]]
     *
     * @name m_koSmashBuffer
     * @type {Array}
     */
    this.m_koSmashBuffer = { _UpdateFlag : false, _Array : [] };

    /**
     * Server win lines result. This is the symbol index array that going to 
     * show in slot machine in win lines and the amount per line
     * { _winLine : [{ _index : 0, _visible : false }], _winAmount : 0 }
     *
     * @name m_WinResult
     * @type {Array}
     */
    this.m_WinResult = { _UpdateFlag : false, _Array : [], _Index : 0 };

    /**
     * Current enable status for quick spin
     *
     * @name m_QuickSpinFlag
     * @type {boolean}
     */
    this.m_QuickSpinFlag = false;

    /**
     * Min spin time sent by server. This can change based on country laws
     *
     * @name m_MinSpinTime
     * @type {number}
     */
    this.m_MinSpinTime = 0;

    /**
     * Current game state.
     *
     * @name m_GameState
     * @type {eGAME_STATE}
     */
    this.m_GameState = null;

    /**
     * Server KO Chanses left (smash available)
     *
     * @name m_koChances
     * @type {Number}
     */
    this.m_koChances = 0;

    /**
     * Ko game data, just the selected choise 
     *
     * @name m_koGameData
     * @type {object}
     */
    this.m_koGameData = { _reel : null, 
                          _symbol : null };

    /**
     * Server KO collect opportunity available
     *
     * @name m_koCollectOpportunity
     * @type {Boolean}
     */
    this.m_koCollectOpportunity = false;

    /**
     * Server KO align opportunity available after spin
     *
     * @name m_koSmashAlignOpportunity
     * @type {Boolean}
     */
    this.m_koSmashAlignOpportunity = false;

    /**
     * Server auto KO flag
     *
     * @name m_AutoKOFlag
     * @type {Boolean}
     */
    this.m_AutoKOFlag = false;

    /**
     * 1auto KO Start flag
     *
     * @name m_StartAutoKOFlag
     * @type {Boolean}
     */
    this.m_StartAutoKOFlag = false;

    /**
     * The flag that indicate the smash feature are active
     *
     * @name m_SmashRequestActive
     * @type {Boolean}
     */
    this.m_SmashRequestActive = false;

    // ---------------------------------Others----------------------------------
 
    /**
     * This represent the reel area. All objects attached to this container will resize to the 
     * symbol area given by transporter
     *
     * @name m_ReelArea
     * @type {Phaser.GameObjects.Container}
     */
    this.m_ReelArea = null;

    /**
     * this contain the divition separations
     *
     * @name m_DivContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_DivContainer = null;

    /**
     * Reels container to allow movement
     *
     * @name m_ReelContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_ReelContainer = null;

    /**
     * This represent the reel area. All objects attached to this container will resize to the 
     * symbol area given by transporter
     *
     * @name m_ReelWinArea
     * @type {Phaser.GameObjects.Container}
     */
    this.m_ReelWinArea = null;

    /**
     * Chest mark container
     *
     * @name m_HintContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_HintContainer = null;   

    /**
     * Align ray anim controller
     *
     * @name m_AlignRay 
     * @type {Phaser.GameObjects.Container}
     */
    this.m_AlignRay = null;

    /**
     * Win line graphic object
     *
     * @name m_WinLine
     * @type {smWinLine}
     */
    this.m_WinLine = null;

    /**
     * Multiple win line array objs
     *
     * @name m_MultipleWinLine
     * @type {Phaser.GameObjects.Container}
     */
    this.m_MultipleWinLine = null;

    /**
     * line Amount dynamic text
     *
     * @name m_LineAmount
     * @type {stText}
     */
    this.m_LineAmount = null;

    /**
     * Smash container
     *
     * @name m_SmashContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_SmashContainer = null;

    /**
     * Reel delay index
     *
     * @name m_ReelIndex
     * @type {number}
     */
    this.m_ReelIndex = 0;

    /**
     * Big win feedback ends
     *
     * @name m_WinMessageCompleteFlag
     * @type {boolean}
     */
    this.m_WinMessageCompleteFlag = false;

    /**
     * the winlines shows at least once
     *
     * @name m_WinLinesOnceFlag
     * @type {boolean}
     */
    this.m_WinLinesOnceFlag = false;

    /**
     * Avoid lazy anim for better performance
     * 
     * @name m_AvoidLazyAnimFlag
     * @type {boolean}
     */
    this.m_AvoidLazyAnimFlag = true;

    /**
     * Slot machine is ready to stop by min spin time config
     *
     * @name m_ReadyToStopByIdleTimeFlag
     * @type {boolean}
     */
    this.m_ReadyToStopByIdleTimeFlag = false;

    /**
     * UI mask
     *
     * @name m_Mask
     * @type {Phaser.graphics}
     */
    this.m_Mask = null;

    /**
     * Smash dark mask
     *
     * @name m_SmashMask
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_SmashMask = null;

    /**
     * Smash dark mask animation controller
     *
     * @name m_SmashMaskAnimCtrl
     * @type {Phaser.GameObjects.tweens}
     */
    this.m_SmashMaskAnimCtrl = null;

    /**
     * Stores bonus win result from the server
     *
     * @name m_BonusWinResult
     * @type {Object}
     */
    this.m_BonusWinResult = {};

    /**
     * if the signal to available bonus arrives before the last spin, don't change the 
     * info
     *
     * @name m_AlignFlag
     * @type {boolean}
     */
    this.m_AlignFlag = false;

    /**
     * Know if the autoplay is enable in the server
     *
     * @name m_AutoplayEnableFlag
     * @type {boolean}
     */
    this.m_AutoplayEnableFlag = false;

    /**
     * Know if the autoplay is paused in the server
     *
     * @name m_AutoplayPauseFlag
     * @type {boolean}
     */
    this.m_AutoplayPauseFlag = false;

    /**
     * Current idle time
     *
     * @name m_IdleTime
     * @type {Number}
     */
    this.m_IdleTime = 0;
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Slot machine init
   * 
   * @param {string} _SceneKey
   */
  init(_SceneKey) 
  {
    /**
     * Default class init
     */
    super.init(_SceneKey);

    // init ui mask 
    this.m_Mask = this.m_Scene.make.graphics();

    // Symbol objects array creation
    this._initReelObjs();

    // Create the Win background and symbol array
    this._initWinObjs();

    // create smash anim object
    this._initSmashObj();

    // Set default symbol configuration 
    this._setDefaultReelSettings();

    // Bind the buttons whit their respective function
    this._bindFunctions();

    // set active
    this._setActiveFlag();
  }

  /**
   * Slot machine update
   */
  update()
  {
    /**
     * Default class init
     */
    super.update();
  }

  /**
   * resize the slot machine. a bBox is needed for resize this element
   */
  resize()
  {
    /**
     * Default class resize
     */
    super.resize();
   
    // get the area
    let symbolArea = this.getAreaObj("reelSymbols");

    // Check the scale factor in X
    let lengthX = getGameConfigParam("smSlotReelConfig")[1] * 
                  getGameConfigParam("smRelativeSymbolSize")[0];
    lengthX += (getGameConfigParam("smSlotReelConfig")[1] - 1) * 
                getGameConfigParam("smSymbolOffset")[0];
    let scaleX = symbolArea.width / lengthX;

    // Check the scale factor in Y
    let lengthY = getGameConfigParam("smSlotReelConfig")[0] * 
                  getGameConfigParam("smRelativeSymbolSize")[1];
    lengthY += (getGameConfigParam("smSlotReelConfig")[0] - 1) * 
                getGameConfigParam("smSymbolOffset")[1];
    let scaleY = symbolArea.height / lengthY;

    // Select the lowest scale to fit both
    let scale = scaleX > scaleY ? scaleY : scaleX;

    // Find the new position
    let posX = symbolArea.x + (symbolArea.width * 0.5);
    let posY = symbolArea.y + (symbolArea.height * 0.5);

    // set new reel area config
    this.m_ReelArea.setPosition(posX, posY);
    this.m_ReelArea.setScale(scale, scale);

    // set new reel win area config
    this.m_ReelWinArea.setPosition(posX, posY);
    this.m_ReelWinArea.setScale(scale, scale);

    // set dark mask
    this.m_DarkMask.setDisplaySize(window.stResMngr.m_ResObj._Width * (1 / scale), 
                                   window.stResMngr.m_ResObj._Height * (1 / scale));

    // resize the ui mask
    this._resizeMask(symbolArea);
  }

  /**
   * Know if the reel is ready to stop
   */
  readyToStop()
  {
    let readyToStop = true;
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {      
      readyToStop = (readyToStop && this._getReel(i).readyToStop());
    }

    if(readyToStop && 
       this.m_SpinResult._UpdateFlag && 
       this.m_WinResult._UpdateFlag && 
       (this.m_ReadyToStopByIdleTimeFlag || 
        !window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSLAMSTOP])))
    {
      this.m_SpinResult._UpdateFlag = false; 
      this.m_WinResult._UpdateFlag = false;
      this.m_ReadyToStopByIdleTimeFlag = false;

      return true;
    }

    return false;
  }

  /**
   * Know if the reel is already stop
   */
  alreadyStop()
  {
    let alreadyStop = true;
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {      
      alreadyStop = alreadyStop && this._getReel(i).alreadyStop();
    }
    
    return alreadyStop;
  }

  /**
   * Know if the reels are playing win anim
   */
  winPlaying()
  {
    // Busy win line anim
    if((this.m_WinPerLineAnimCtrl && this.m_WinPerLineAnimCtrl.isPlaying()) || 
       (this.m_WinPerLineAmountAnimCtrl && this.m_WinPerLineAmountAnimCtrl.isPlaying()))
    {
      return true;
    }
    
    return false;
  }

  /**
   * Prepare the win Symbols to show the current win pay line
   * 
   * @param {object} _LineData
   */
  prepareWinSymbols(_LineData)
  {
    // Clear the last win line
    let _WinLineConfig = { 
      _ShowLine : _LineData._showWinLine,
      _Back : this.getParam("winLineBack"), 
      _FromBeginning : this.getParam("winLineShowFromBeginning"),
      _Animated : this.getParam("animWinLine"), 
      _StatKey : this.getParam("statWinLineKey"), 
      _StaticHeight : this.getParam("statWinLineHeight"), 
      _AnimKey : this.getParam("animWinLineKey"),
      _AnimLoop : this.getParam("animWinLineLoop"), 
      _AnimOffset : this.getParam("animWinLineOffset"),
      _AnimWinHeight : this.getParam("animWinLineHeight"), 
      _AnimNoWinHeight : this.getParam("animNoWinLineHeight"),
      _Sinistrodextral : this.getParam("sinistrodextral"), };
    this.m_WinLine.setConfig(_WinLineConfig);

    // Set symbol positions
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    { 
      // Get reel to work on
      let reel = this._getReel(i);
      let symbol = reel.getWinSymbol();

      // reset win symbol if nedded
      if(symbol)
      {
        symbol.visible = true;
      }

      // Set win info
      reel.setWinResult(_LineData._winLine[i]);

      // Get symbol to work on
      symbol = reel.getWinSymbol();

      // Position
      let x = reel.x + symbol.x;
      let y = reel.y + symbol.y;
    
      // Set positions for winline
      if(i < 1)
      {
        this.m_WinLine.beginLine(x, y, symbol.getTypeID(), _LineData._winLine[i]._visible);
      }
      else
      {
        this.m_WinLine.addVertex(x, y, symbol.getTypeID(), _LineData._winLine[i]._visible);
      }

      // turn off reel symbols
      reel.playWinAnim(this.getParam("winLineBack"), _LineData._showWinLine);
    } 
    
    // Show winline
    this.m_WinLine.endLine();
    this.m_WinLine.setActive(true);
    this.m_DarkMask.visible = true;
  }

  /**
   * Prepare the win Symbols to show the current win pay line
   * 
   * @param {object} _LinesData
   */
  prepareWinSymbolsMWL(_LinesData)
  {
    this._setMaxIndexMWL(_LinesData.length);
    let matrix = this._getVisibleWinLineMatrix(_LinesData);

    for(let i = 0; i < _LinesData.length; i++)
    {
      // line to work on
      let winLine = this._getWinLineMWL(i);
      let lineData = _LinesData[i];

      // Clear the last win line
      let _WinLineConfig = { 
        _ShowLine : lineData._showWinLine,
        _Back : this.getParam("winLineBack"), 
        _FromBeginning : this.getParam("winLineShowFromBeginning"),
        _Animated : this.getParam("animWinLine"), 
        _StatKey : this.getParam("statWinLineKey"), 
        _StaticHeight : this.getParam("statWinLineHeight"), 
        _AnimKey : this.getParam("animWinLineKey"),
        _AnimLoop : this.getParam("animWinLineLoop"), 
        _AnimOffset : this.getParam("animWinLineOffset"),
        _AnimWinHeight : this.getParam("animWinLineHeight"), 
        _AnimNoWinHeight : this.getParam("animNoWinLineHeight"),
        _Sinistrodextral : this.getParam("sinistrodextral"), };
      winLine.setConfig(_WinLineConfig);
      winLine.setDepth(_LinesData.length - i);

      // Set symbol positions
      for(let j = 0; j < getGameConfigParam("smSlotReelConfig")[1]; j++)
      { 
        // Get reel to work on
        let reel = this._getReel(j);

        // Set win info
        reel.setWinResult(lineData._winLine[j]);

        // Get symbol to work on
        let symbol = reel.getWinSymbol();

        // Position
        let x = reel.x + symbol.x;
        let y = reel.y + symbol.y;
      
        // Set positions for winline
        if(j < 1)
        {
          winLine.beginLine(x, y, symbol.getTypeID(), lineData._winLine[j]._visible);
          
        }
        else
        {
          winLine.addVertex(x, y, symbol.getTypeID(), lineData._winLine[j]._visible);
        }
        if(matrix[j][lineData._winLine[j]._index - 1] && !lineData._winLine[j]._visible)
        {
          winLine.m_Symbol.getAt(j).visible = false;
        }

        // turn off reel symbols
        reel.playWinAnim(this.getParam("winLineBack"), lineData._showWinLine);
      } 
    
      // Show winline
      winLine.endLine();
      winLine.setActive(true);
    }
    this.m_MultipleWinLine.sort("depth");
    this.m_DarkMask.visible = true;
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Initialize the reel object array for slot machine
   */
  _initReelObjs()
  {
    // The reel area for all obj attached 
    this.m_ReelArea = this.m_Scene.add.container();
    this.m_ReelArea.setDepth(this.length);
    this.add(this.m_ReelArea);

    // Add reel divs
    let info = window.stResMngr.getTextureInfo("reel");
    if(info)
    {
      this.m_DivContainer = this.m_Scene.add.container();
      this.m_ReelArea.add(this.m_DivContainer);
    }
    
    // add reels
    this.m_ReelContainer = this.m_Scene.add.container();
    this.m_ReelArea.add(this.m_ReelContainer);
    this.m_ReelContainer._landIndex = [];
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {      
      // reel division
      if(this.m_DivContainer)
      {
        let newDiv = this.m_Scene.add.sprite();
        window.stResMngr.setTextureToSprite(newDiv, "reel");
        this.m_DivContainer.add(newDiv);
      }
      
      // reel
      let newReel = new smReel(this.m_Scene); 
      this.m_ReelContainer.add(newReel);
      newReel.init();
      newReel.setReelIndex(i);

      // set smash callback 
      for(let j = 0; j < newReel.m_SymbolContainer.length; j++)
      {
        newReel.m_SymbolContainer.getAt(j).bindOnDown(this._startSmashSymbol.bind(this, newReel));
        newReel.m_SymbolContainer.getAt(j)._smash = false;
      }

      // assign anticipation config to the reel object
      newReel._antConfig = { _animObj : [], _showAnt : [], _showLand : [], _antAnimKey : [],
                             _symbolType : [], _timeOffset : [], _landSoundKey: [],
                             _antSoundKey: []};

      // Set settings to anticipation anim to the reel
      for(let j = 0; j < getGameConfigParam("smSpecialSymbolConfig").length; j++)
      {
        // settings to work on
        let antSettings = getGameConfigParam("smSpecialSymbolConfig")[j];

        // Spine
        let antRef = [];
        let antBack = new stSpine(this.m_Scene, "Anticipation", this.m_Key);
        let antFront = new stSpine(this.m_Scene, "Anticipation", this.m_Key);
        newReel.addAt(antBack, 0);
        newReel.addAt(antFront, newReel.length);
        antRef.push({ obj: antBack, id: antSettings._animBack });
        antRef.push({ obj: antFront, id: antSettings._animFront });
        this.addToDynamicArray(antBack);
        this.addToDynamicArray(antFront);

        // Config
        let antAnimKey = antSettings._antAnimKey;
        let symbolType = antSettings._symbolType;
        let timeOfset = antSettings._stopSpinTimeOffset;
        let landSoundKey = antSettings._landSoundKey;
        let antSoundKey = antSettings._antSoundKey;

        // Add config
        newReel._antConfig._animObj.push(antRef);
        newReel._antConfig._antAnimKey.push(antAnimKey);
        newReel._antConfig._symbolType.push(symbolType);
        newReel._antConfig._timeOffset.push(timeOfset);  
        newReel._antConfig._landSoundKey.push(landSoundKey); 
        newReel._antConfig._antSoundKey.push(antSoundKey);  
      }

      // set list
      for(let j = 0; j < getGameConfigParam("smSpecialSymbolConfig").length; j++)
      {  
        newReel._antConfig._showAnt.push(false);
        newReel._antConfig._showLand.push(false);
      }
    }
    for(let i = 0; i < getGameConfigParam("smSpecialSymbolConfig").length; i++)
    {
      this.m_ReelContainer._landIndex.push(0);
    }

    // set dark mask settings
    this.m_ReelArea.add(this.m_DarkMask);
    this.m_DarkMask.setOrigin(0.5, 0.5);
    this.m_DarkMask.visible = false;
  }

  /**
   * Initialize the Win object array for slot machine
   */
  _initWinObjs()
  {
    // The reel win area for all obj attached 
    this.m_ReelWinArea = this.m_Scene.add.container();
    this.m_ReelWinArea.setDepth(this.getParam("winLayer"));
    
    // Set the hint mark
    this.m_HintContainer = this.m_Scene.add.container();
    this.m_ReelWinArea.add(this.m_HintContainer);
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {
      let mark = new stSpine(this.m_Scene, "HintArrow", this.m_Key);
      this.m_HintContainer.add(mark);
      this.addToDynamicArray(mark);
    }

    // Add align ray 
    this.m_AlignRay = this.m_Scene.make.container();
    let ray1 = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    let ray2 = new stSpine(this.m_Scene, "WinLine", this.m_Key);
    this.m_AlignRay.add(ray1);
    this.m_AlignRay.add(ray2);
    this.m_ReelWinArea.add(this.m_AlignRay);
    this.addToDynamicArray(ray1);
    this.addToDynamicArray(ray2);

    // Add Win line
    this.m_WinLine = new smWinLine(this.m_Scene);
    this.m_ReelWinArea.add(this.m_WinLine);
    this.m_WinLine.init();
    this.m_WinLine.setActive(false);

    // add multiple win line obj
    this.m_MultipleWinLine = this.m_Scene.add.container();
    this.m_ReelWinArea.add(this.m_MultipleWinLine);
    for(let i = 0; i < this.getParam("mwlBuffer"); i++)
    {
      let winline = new smWinLine(this.m_Scene);
      this.m_MultipleWinLine.add(winline);
      winline.init();
      winline.setActive(false);
    }
    
    // add win amount
    this.m_LineAmount = new stText(this.m_Scene);
    this.m_LineAmount.init("lineWin");
    this.m_LineAmount.setSettings(this.getParam("lineAmountSetting"));
    this.m_ReelWinArea.add(this.m_LineAmount);
    this.addToDynamicArray(this.m_LineAmount);
  }

  /**
   * Initialize the smash sprite
   */
  _initSmashObj()
  {
    // smash mask
    this.m_SmashMask = this.m_Scene.add.sprite();
    window.stResMngr.setTextureToSprite(this.m_SmashMask, "black");
    this.m_SmashMask.setScale(100, 100);
    this.m_SmashMask.setAlpha(0.0);
    this.m_ReelWinArea.add(this.m_SmashMask);

    // gral container
    this.m_SmashContainer = this.m_Scene.add.container();
    this.m_ReelWinArea.add(this.m_SmashContainer);

    // per reel container
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    { 
      let reel = this.m_Scene.add.container();
      this.m_SmashContainer.add(reel);

      // anim per symbol
      let total = getGameConfigParam("smSlotReelConfig")[0] + getGameConfigParam("SymbolExtra");
      for(let i = 0; i < total; i++)
      {
        // anim per reel
        let smashAnim = this.m_Scene.add.sprite();
        reel.add(smashAnim);

        // fn anim start
        smashAnim.on("animationstart", function()
        {
          this.visible = true;
        }.bind(smashAnim));

        // fn anim end
        smashAnim.on("animationcomplete", function()
        {
          this.visible = false;
        }.bind(smashAnim));
      }
    }
  }

  /**
   * Set the spin anticipation settings from last spin result info
   * 
   */
  _setAnticipationSettings()
  {
    // Clean anticipation
    this._resetAntSettings();

    // Check per config
    for(let i = 0; i < getGameConfigParam("smSpecialSymbolConfig").length; i++)
    {
      // reset settings
      this.m_ReelContainer._landIndex[i] = 0;

      // constant
      let config = getGameConfigParam("smSpecialSymbolConfig")[i];

      // set anticipation settings
      this._setAnt(config, i);
    }
  }

  /**
   * Set settings for normal anticipation
   * 
   */
  _setAnt(_Config, _Index)
  {
    // if anticipation didnt come :C
    if(this.m_koSmashBuffer._Array == null)
    {
      return;
    }

    // constant
    let acumulator = 0;
    let min = _Config._minCoincidences;
    let offset = getGameConfigParam("SymbolExtra") * 0.5;
    let lineIndex = 0;
    let reelAntIndex = 0;
    
    // find in slot(reel)
    for(let i = 0; i < _Config._reelLandIndex.length; i++) 
    {
      // constant
      let reelIndex = _Config._reelLandIndex[i];
      let reel = this.m_SpinResult._Array[reelIndex];
      let reelBuffer = this.m_koSmashBuffer._Array[reelIndex];
           
      // show ant
      if(min <= _Config._reelLandIndex.length - i && 
         acumulator >= _Config._minToShow)
      {
        this._getReel(reelIndex)._antConfig._showAnt[_Index] = true;
      }
    
      // find in reel(symbol)
      let index = reel.indexOf(_Config._symbolType);

      let hintFlag = false;
      for(let j = 0; j < reelBuffer.length; j++)
      {
        if(reelBuffer[j]._id == _Config._symbolType)
        {
          hintFlag = true;
        }
      }

      if(index >= offset && 
         index <= ((reel.length - 1) - offset))
      {
        // show land
        this._getReel(reelIndex)._antConfig._showLand[_Index] = true;
        
        // acumulator to 0 if not concecutive
        if(_Config._alignLine && 
           lineIndex != index)
        {
          lineIndex = index;
          acumulator = 0;
          min = _Config._minCoincidences;
        }
        
        if (_Config._consecutiveReel)
        {
          if(reelAntIndex + acumulator != reelIndex)
          {
            acumulator = 0;
            min = _Config._minCoincidences;
            reelAntIndex = reelIndex;
          }
        }
        acumulator++;
        min--;
      }
      else if(hintFlag && !_Config._alignLine)
      {
        if (_Config._consecutiveReel)
        {
          if(reelAntIndex + acumulator != reelIndex)
          {
            acumulator = 0;
            min = _Config._minCoincidences;
            reelAntIndex = reelIndex;
          }
        }
        acumulator++;
        min--;
      }
      else
      {
        if (_Config._consecutiveReel)
        {
          acumulator = 0;
          min = _Config._minCoincidences;
          reelAntIndex = reelIndex;
        }
      }
    }
  }

  /**
   * clean anticipation settings
   * 
   */
  _resetAntSettings(_Config, _Index)
  {
    // Clean anticipation
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {    
      for(let j = 0; j < getGameConfigParam("smSpecialSymbolConfig").length; j++)
      {  
        this._getReel(i)._antConfig._showAnt[j] = false;
        this._getReel(i)._antConfig._showLand[j] = false;
      }
    }
  }

  /**
   * Play the animation to update the line win anim
   * 
   *  @param {object} _LineData
   */
  _playWinPerLineAnim(_LineData)
  {
    this._finishWinPerLineAnim();

    // Play anim only if the big win anim isn't active
    if(window.stGameCtr.getUIActive("winMessage") || this.m_GameState == eGAME_STATE.kBONUSGAME) 
    {
      this.m_LineAmount.setAlpha(0.0);
    }
    else
    {
      this.m_LineAmount.setAlpha(1.0);
    }
    
    // get reel and symbol
    let symbolIndex = 0;
    let reelIndex = 0;
    let visible = 0;
    for(let i = 0; i < _LineData._winLine.length; ++i)
    {
      visible = visible + _LineData._winLine[i]._visible;
      if(visible == 3)
      {
        reelIndex = i;
        symbolIndex = _LineData._winLine[i]._index;

        break;
      }
    }
    let reel = this._getReel(reelIndex);
    let symbol = reel.m_SymbolContainer.getAt(symbolIndex);
    
    // Set X position with third reel's X position
    this.m_LineAmount.x = reel.x;
    this.m_LineAmount.y = symbol.y;

    // Show standard grow amount anim
    let animConfig = { _InitAmount : 0,
                       _EndAmount : _LineData._winAmount, 
                       _Time : this.getParam("lineGrowAmountTime")};
    this.m_WinPerLineAnimCtrl = showNumGrowAnim(this.m_LineAmount, animConfig);
    
    // Show standard animation
    animConfig = { _ShowScale : this.getParam("lineShowScale"), 
                   _ShowEase : this.getParam("lineShowEase"),
                   _ShowTime : this.getParam("lineShowTime"),
                   _GrowScale : this.getParam("lineGrowScale"),
                   _GrowEase : this.getParam("lineGrowEase"),
                   _GrowTime : this.getParam("lineGrowTime"), 
                   _HideDelayTime : this.getParam("lineHideDelayTime"),
                   _HideScale : this.getParam("lineHideScale"), 
                   _HideEase : this.getParam("lineHideEase"), 
                   _HideTime : this.getParam("lineHideTime"),
                   _OnComplete : this._finishWinPerLineAnim.bind(this) };
    this.m_WinPerLineAmountAnimCtrl = showStandardAnim(this.m_LineAmount, animConfig);
  }

  /**
   * Finish win per line anim
   */
  _finishWinPerLineAnim()
  {
    // erase old controller
    if(this.m_WinPerLineAnimCtrl)
    {
      this.m_WinPerLineAnimCtrl.stop();
      this.m_WinPerLineAnimCtrl = null;
    }
    if(this.m_WinPerLineAmountAnimCtrl)
    {
      this.m_WinPerLineAmountAnimCtrl.stop();
      this.m_WinPerLineAmountAnimCtrl = null;
    }

    // Update visibility
    this.m_LineAmount.visible = false;
  }

  /**
   * Reset HL elements
   */
  _resetAll()
  {
    // Reset reels
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {   
      let reel = this._getReel(i);
      if(window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN]))
      {
        reel.initSymbolTypes();
      }
      reel.resetReel();
      reel = this.m_SmashContainer.getAt(i);
      for(let j = 0; j < reel.length; j++)
      {
        reel.getAt(j).anims.stop();
      }
    }
    this.m_ReelIndex = 0;

    // Reset hl symbols
    this.m_WinLine.stopAll();
    this._stopMWL();

    // Reset win per line
    this._finishWinPerLineAnim();

    // Reset to defaults
    this.m_WinResult._Index = 0;
    this.m_WinMessageCompleteFlag = false;
    this.m_WinLinesOnceFlag = false;
  }

  /**
   * Reset Smash symbol settings
   */
  _resetSmash()
  {
    // Reset reels
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {   
      let reel = this._getReel(i);

      for(let j = 0; j < reel.m_SymbolContainer.length; j++)
      {
        reel.m_SymbolContainer.getAt(j)._smash = false;
      }
    }
  }

  /**
   * Initialization of regulation timer. The min time for each spin is given by 
   * server and established by regulation laws
   */
  _initRegulationTimer()
  {
    // Reset flags
    this.m_ReadyToStopByIdleTimeFlag = false; 

    // if quick spin is enable, then the stop is inmediate
    if(this.m_QuickSpinFlag)
    {
      this.m_ReadyToStopByIdleTimeFlag = true; 
    }
    else
    {
      let spinIdleTime = new Number(Math.max(this.getParam("minGlobalSpinTime"), this.m_MinSpinTime));
      spinIdleTime -= this.getParam("startSpinBounceTime"); // - first bounce
      spinIdleTime -= this.getParam("startSpinTimeOffset") * 
                      (getGameConfigParam("smSlotReelConfig")[1] - 2); // - startSpin offset
      spinIdleTime -= this.getParam("stopSpinBounceTime"); // - last bounce
      spinIdleTime -= this.getParam("stopSpinTimeOffset") * 
                      (getGameConfigParam("smSlotReelConfig")[1] - 2); // - startSpin offset

      setTimeout(function()
      {
        this.m_ReadyToStopByIdleTimeFlag = true; 
      }.bind(this), Math.max(spinIdleTime, 1));
    }
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update game state data
    window.stGameCtr.__subDataUpdate("GameState", 
                                     this._setGameState.bind(this));

    // Update Allow symbol data
    window.stGameCtr.__subDataUpdate("SymbolArray",
                                     this._setAllowSymbol.bind(this));

    // Update spin result data
    window.stGameCtr.__subDataUpdate("SpinResult",
                                     this._setSpinResult.bind(this));

    // Update ko result data
    window.stGameCtr.__subDataUpdate("KoSmashBuffer",
                                     this._setkoSmashBuffer.bind(this));

    // Update spin result data
    window.stGameCtr.__subDataUpdate("WinResult",
                                     this._setWinResult.bind(this));

    // Update quick spin data
    window.stGameCtr.__subDataUpdate("EnableQuickSpin",
                                     this._setQuickSpin.bind(this));

    // Update Min spin time
    window.stGameCtr.__subDataUpdate("MinSpinTime",
                                     this._setMinSpinTime.bind(this));

    // Update ko result data
    window.stGameCtr.__subDataUpdate("KoResult",
                                     this._setkoResult.bind(this));

    // Update ko chances data
    window.stGameCtr.__subDataUpdate("KoChances",
                                     this._setkoChances.bind(this));

    // Update ko game data
    window.stGameCtr.__subDataUpdate("KoGameData",
                                     this._setkoGameData.bind(this));

    // Update bonus game data
    window.stGameCtr.__subDataUpdate("EnableKoCollect", 
                                      this._setkoCollectOpportunity.bind(this));

    // Update bonus game data
    window.stGameCtr.__subDataUpdate("EnableKoAlign", 
                                      this._setkoSmashAlignOpportunity.bind(this));

    // Update bonus win result
    window.stGameCtr.__subDataUpdate("BonusGameWinResult", 
                                      this._setBonusWinResult.bind(this));

    // Update autoplay enable data                        
    window.stGameCtr.__subDataUpdate("EnableAutoplay", 
                                     this._setAutoplayEnableFlag.bind(this));

    // Update autoplay enable data                        
    window.stGameCtr.__subDataUpdate("PauseAutoplay", 
                                     this._setAutoplayPauseFlag.bind(this));

    // Update auto KO flag
    window.stGameCtr.__subDataUpdate("EnableAutoKo",
                                     this._setAutoKOFlag.bind(this));

    // Update Smash request flag
    window.stGameCtr.__subDataUpdate("SmashRequestActive",
                                     this._setSmashRequestActive.bind(this));

    // Bind dummy state fn
    this.bindOnEnterStateFn(this._onInitEnter.bind(this), eSLOT_MACHINE_STATE.kINIT);

    // Bind idle state fn
    this.bindOnEnterStateFn(this._onIdleEnter.bind(this), eSLOT_MACHINE_STATE.kIDLE);
    this.bindOnUpdateStateFn(this._onIdleUpdate.bind(this), eSLOT_MACHINE_STATE.kIDLE);

    // Bind spin state fn
    this.bindOnEnterStateFn(this._onSpinEnter.bind(this), eSLOT_MACHINE_STATE.kSPIN);
    this.bindOnUpdateStateFn(this._onSpinUpdate.bind(this), eSLOT_MACHINE_STATE.kSPIN);
    this.bindOnExitStateFn(this._onSpinExit.bind(this), eSLOT_MACHINE_STATE.kSPIN);

    // Bind stop state fn
    this.bindOnEnterStateFn(this._onStopEnter.bind(this), eSLOT_MACHINE_STATE.kSTOP);
    this.bindOnUpdateStateFn(this._onStopUpdate.bind(this), eSLOT_MACHINE_STATE.kSTOP);

    // Bind slam stop state fn
    this.bindOnEnterStateFn(this._onSlamStopEnter.bind(this), eSLOT_MACHINE_STATE.kSLAMSTOP);
    this.bindOnUpdateStateFn(this._onSlamStopUpdate.bind(this), eSLOT_MACHINE_STATE.kSLAMSTOP);

    // Bind Win state fn
    this.bindOnEnterStateFn(this._onWinEnter.bind(this), eSLOT_MACHINE_STATE.kWIN);
    this.bindOnUpdateStateFn(this._onWinUpdate.bind(this), eSLOT_MACHINE_STATE.kWIN);
    this.bindOnExitStateFn(this._onWinExit.bind(this), eSLOT_MACHINE_STATE.kWIN);
  }

  /**
   * Set game state  
   * 
   * @param {eGAME_STATE} _GameState 
   */
  _setGameState(_GameState)
  {
    // update game state
    this.m_GameState = _GameState;

    // update symbol csetting
    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    if(proceed && 
       this.m_GameState == eGAME_STATE.kBASEGAME &&
       this.m_koChances > 0)
    {
      this._setSymbolEnable(true);
    }
    else
    {
      this._setSymbolEnable(false);
    }
  }

  /**
   * Set allow symbol from server
   *
   * @param {Array} _AllowSymbolArray
   */
  _setAllowSymbol(_AllowSymbolArray)
  {
    // Send the results to the reels
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {     
      this._getReel(i).setAllowSymbolArray(_AllowSymbolArray);
    }
  }

  /**
   * Set spin result from server
   *
   * @param {Array} _SpinResult
   */
  _setSpinResult(_SpinResult)
  {
    // Update flag
    this.m_SpinResult._UpdateFlag = true; 

    // Save current spin result
    this.m_SpinResult._Array = _SpinResult;

    // Send the results to the reels
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {     
      this._getReel(i).setSpinResult(this.m_SpinResult._Array[i]);
    }
  }

  /**
   * Set ko result from server
   *
   * @param {Array} _koSmashBuffer
   */
  _setkoSmashBuffer(_koSmashBuffer)
  {
    // Update flag
    this.m_koSmashBuffer._UpdateFlag = true; 

    // Save current spin result
    this.m_koSmashBuffer._Array = _koSmashBuffer;

    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    // Look for hint changes
    if(proceed)
    {
      for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
      {      
        this._showAvailableChest(i);
      }
    }
  }

  /**
   * Set win result from server
   *
   * @param {Array} _WinResult
   */
  _setWinResult(_WinResult)
  {
    // Update flag
    this.m_WinResult._UpdateFlag = true;

    // Update result
    this.m_WinResult._Array = _WinResult;
  }

  /**
   * Set quick spin enable state from server
   *
   * @param {boolean} _EnableFlag
   */
  _setQuickSpin(_EnableFlag)
  {
    // Update flag
    this.m_QuickSpinFlag = _EnableFlag;
  }

  /**
   * Set Min spin time from server
   *
   * @param {boolean} _Time
   */
  _setMinSpinTime(_Time)
  {
    // Update flag
    this.m_MinSpinTime = _Time;
  }

  /**
   * Set ko smash result
   *
   * @param {Array} _Array
   */
  _setkoResult(_Array)
  {
    // avoid bad calls
    if(this.m_GameState != eGAME_STATE.kKOGAME)
    {
      return;
    }

    // Send the results to the reels
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {     
      let reel = this._getReel(i);
      reel.setKOResult(_Array[i]);
      reel.setSpinResult(_Array[i]);
    }

    // play smash anim
    this._playSmashAnim();

    // Play reel fall anim
    this._playFallReelAnim();
  }
    
  /**
   * Set ko smash result
   *
   * @param {Number} _Number
   */
  _setkoChances(_Number)
  {
    this.m_koChances = _Number;

    // update symbol csetting
    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    if(proceed && 
       this.m_GameState == eGAME_STATE.kBASEGAME &&
       this.m_koChances > 0)
    {
      this._setSymbolEnable(true);
    }
    else
    {
      this._setSymbolEnable(false);
    }
  }

   /**
   * Set ko game data
   *
   * @param {Object} _Object
   */
  _setkoGameData(_Object)
  {
    this.m_koGameData = _Object;
  }

  /**
   * Updates collect opportunity info
   * 
   * @param {Boolean} _koCollectOpportunity - Collect opportunity flag
   */
  _setkoCollectOpportunity(_koCollectOpportunity)
  {
    this.m_koCollectOpportunity = _koCollectOpportunity;
    this.m_AlignFlag = this.m_koCollectOpportunity;
  }

  /**
   * Updates align opportunity info
   * 
   * @param {Boolean} _koSmashAlignOpportunity - Collect opportunity flag
   */
  _setkoSmashAlignOpportunity(_koSmashAlignOpportunity)
  {
    this.m_koSmashAlignOpportunity = _koSmashAlignOpportunity;

    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT]);

    // Look for hint changes
    if(proceed)
    {
      for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
      {      
        this._showAvailableChest(i);
      }
    }
  }
  
  /**
   * Set auto ko flag
   *
   * @param {Boolean} _Flag
   */
  _setAutoKOFlag(_Flag)
  {
    this.m_AutoKOFlag = _Flag;
  }

  /**
   * Set smash request flag
   * 
   * @param {Boolean} _SmashRequestActive
   */
  _setSmashRequestActive(_SmashRequestActive)
  {
    this.m_SmashRequestActive = _SmashRequestActive;
  }

  /**
   * set results for first time 
   */
  _onInitEnter()
  {
    // Reset reels
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    { 
      this._showAvailableChest(i);

      let reel = this._getReel(i);
      reel.initSymbolTypes();
      for(let j = 0; j < reel.m_SpinResult.length; j++)
      {
        let symbol = reel.m_SymbolContainer.getAt(j);
        if(reel.m_SpinResult[j] < 0)
        {
          symbol.playStateAnim("disable");
          symbol._smash = true;
        }
        else
        {
          symbol.playStateAnim("idle");
          symbol._smash = false;
        }
        this.m_SpinResult._Array[i][j] = symbol.getTypeID();
      }
    }

    window.stGameCtr.__updateSpinResult(this.m_SpinResult._Array);
  }

  /**
   * Return the slot machine configuration to default values, including drawing 
   * order, positions, result, etc.
   */
  _onIdleEnter()
  {
    // enable symbols only if available
    this._setSymbolEnable(this.m_GameState == eGAME_STATE.kBASEGAME && this.m_koChances > 0);
    
    // Reset reels
    this._resetAll();

    // reset flags
    this.m_SpinResult._UpdateFlag = false; 
    this.m_WinResult._UpdateFlag = false;
    this.m_IdleTime = 0;

    // Check for auto ko game
    if(this.m_AutoKOFlag)
    {
      if(window.stGameCtr.isPopUpActive())
      {
        this.m_StartAutoKOFlag = true;
      }
      else
      {
        // Starts auto ko
        this._startAutoKO();
        this.m_StartAutoKOFlag = false;
      }
    }
  }

  /**
   * idle update fn
   */
  _onIdleUpdate()
  {
    // enable symbols only if available
    this._setSymbolEnable(this.m_GameState == eGAME_STATE.kBASEGAME && this.m_koChances > 0);
    
    // Notify the game controller that the reels already stop entirely
    window.stGameCtr.setAlreadyStopFlag(this.alreadyStop() && !this.winPlaying());

    // update collect anim
    if(this.m_AlignFlag && 
       window.stGameCtr.getAlreadyStopFlag() &&
       this.m_GameState != eGAME_STATE.kBONUSGAME)
    {
      this.m_AlignFlag = false;
      this._playAlignAnim();
    } 

    // play lazy symbol anim
    this._playLazyAnim();

    // Check for auto ko game
    if(this.m_StartAutoKOFlag && !window.stGameCtr.isPopUpActive())
    {
      // Starts auto ko
      this._startAutoKO();
      this.m_StartAutoKOFlag = false;
    }
  }

  /**
   * Start the spin state
   */
  _onSpinEnter()
  {
    this.m_StartAutoKOFlag = false;

    //TODO: Check this flag is killing local server flow
    if (this.m_GameState != eGAME_STATE.kBONUSGAME && __SERVER_TYPE__ == "WMServer")
    {
      this.m_SpinResult._UpdateFlag = false; 
    }

    // enable symbols only if available
    this._setSymbolEnable(false);

    // set the chest mark
    this._hideAvailableChest();

    // Init min spin time
    this._initRegulationTimer();

    // Start spin
    this._startSpin();
  }

  /**
   * update the spin state
   */
  _onSpinUpdate()
  {
    // enable symbols only if available
    this._setSymbolEnable(false);

    // Advice the  game controller that the spin state are already in stable spin
    if(this.readyToStop())
    {
      window.stGameCtr.setReadyToStopFlag(true);
    }
  }

  /**
   * update the spin state
   */
  _onSpinExit()
  {
    // Set anticipation settings
    this._setAnticipationSettings();

    // reset smash settings
    this._resetSmash();
  }

  /**
   * Start the stop state
   */
  _onStopEnter()
  {
    // enable symbols only if available
    this._setSymbolEnable(false);

    // Start stop
    this._startStop();
  }

  /**
   * update the stop state
   */
  _onStopUpdate()
  {
    // Notify the game controller that the reels already stop entirely
    window.stGameCtr.setAlreadyStopFlag(this.alreadyStop() && !this.winPlaying());
  }

  /**
   * Start the slam stop state
   */
  _onSlamStopEnter()
  {
    // enable symbols only if available
    this._setSymbolEnable(false);

    // Start slam stop
    this._startSlamStop();
  }

  /**
   * update the slam stop state
   */
  _onSlamStopUpdate()
  {
    // Notify the game controller that the reels already stop entirely
    window.stGameCtr.setAlreadyStopFlag(this.alreadyStop() && !this.winPlaying());
  }

  /**
   * Start the win state
   */
  _onWinEnter()
  {
    // enable symbols only if available
    this._setSymbolEnable(false);

    // reset hl elements
    this._resetAll();
    this.m_WinLine.setActive(false);
    this._hideMWL();
  }

  /**
   * update the win state
   */
  _onWinUpdate()
  {
    // reset flags
    this.m_SpinResult._UpdateFlag = false; 
    this.m_WinResult._UpdateFlag = false;
    let skipWinMessage = false;

    // Reset win lines to show if big win feedback ends
    if(!this.m_WinMessageCompleteFlag && !window.stGameCtr.getUIActive("winMessage"))
    {
      // Ignore the rest of the reels
      this.m_ReelIndex = getGameConfigParam("smSlotReelConfig")[1];
      
      // complete win message signal
      this.m_WinMessageCompleteFlag = true;
      
      // reset winline
      skipWinMessage = true;
      this._finishWinPerLineAnim();

      if(this.m_GameState != eGAME_STATE.kBONUSGAME)
      {
        this.m_WinLinesOnceFlag = false;
      }
    }

    // Show each win line
    if(!this.winPlaying() || skipWinMessage)
    {
      // Send end signal to game controller, all the win lines are already showed
      if(this.m_WinMessageCompleteFlag && 
         this.m_WinLinesOnceFlag && 
         !window.stGameCtr.getCompleteWinFeedbackFlag()) 
      {
        window.stGameCtr.winLinesComplete();
               
        return;
      }

      if(window.stGameCtr.getCompleteWinFeedbackFlag() &&  
         (this.m_koSmashAlignOpportunity || 
          this.m_koCollectOpportunity || 
          this.m_GameState == eGAME_STATE.kBONUSGAME || 
          this.m_AutoplayEnableFlag))
      {
        return;
      }

      if(!this.m_WinMessageCompleteFlag)
      {
        // avoid if already show it
        if(this.m_WinLinesOnceFlag)
        {
          return;
        }

        // Reset reels visible
        for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
        {      
          this._getReel(i).resetVisible();
        }

        // reset line
        this.m_WinLine.stopAll();
        this.m_WinLine.setActive(false);

        // winlines once 
        this.m_WinLinesOnceFlag = true;

        // Get current win data 
        let winData = this.m_WinResult._Array;

        // set config to hl symbols lines
        this.prepareWinSymbolsMWL(winData);

        // Show win line amount
        this._playWinPerLineAnim(this.m_WinResult._Array[0]);
      }
      else
      {
        // reset line
        this._stopMWL();
        this._hideMWL();

        // winlines once 
        if(this.m_WinResult._Index == this.m_WinResult._Array.length && 
           !this.m_WinLinesOnceFlag)
        {
          this.m_WinLinesOnceFlag = true;

          return;
        }

        // Reset reels visible
        for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
        {      
          this._getReel(i).resetVisible();
        }
        
        // update index
        this.m_WinResult._Index = this.m_WinResult._Index >= this.m_WinResult._Array.length ?
                                  0 : this.m_WinResult._Index;

        // Get current win data 
        let winLineData = this.m_WinResult._Array[this.m_WinResult._Index++];

        // set config to hl symbols
        this.prepareWinSymbols(winLineData);

        // Show win line amount
        this._playWinPerLineAnim(winLineData);
      }

      // Start hl
      this._startWin();
    }
  }

  /**
   * End the win state
   */
  _onWinExit()
  {
    // Reset HL elements
    this._resetAll();

    // Hide hl elements
    this.m_WinLine.setActive(false);
    this.m_DarkMask.visible = false;
    this._hideMWL();
  }

  /**
   * Set default symbol settings
   */
  _setDefaultReelSettings()
  {
    // total size
    let size = getGameConfigParam("smSlotReelConfig")[1] * 
               getGameConfigParam("smRelativeSymbolSize")[0];
    size += (getGameConfigParam("smSlotReelConfig")[1] - 1) * 
             getGameConfigParam("smSymbolOffset")[0];

    // left to right pos
    let xPos = size * -0.5;
    xPos += getGameConfigParam("smRelativeSymbolSize")[0] * 0.5;

    // offset between centers
    let offset = getGameConfigParam("smSymbolOffset")[0] + 
                 getGameConfigParam("smRelativeSymbolSize")[0];

    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {      
      this._getReel(i).setPosition(xPos, 0);
      this.m_HintContainer.getAt(i).setPosition(xPos + this.getParam("chestOffsetX"),
                                                this.getParam("chestOffsetY"));

      if(this.m_DivContainer)
      {
        this.m_DivContainer.getAt(i).setPosition(xPos + (offset * 0.5), 0);
      }
      xPos += offset;
    }

    // Sort depth 
    this.sort("depth");
  }

  /**
   * Init the start spin delay controller
   */
  _startSpin()
  {
    // Reset HL elements
    this._resetAll();

    // Hide hl elements
    this.m_WinLine.setActive(false);
    this.m_DarkMask.visible = false;
    this._hideMWL();
   
    // Start spin
    this.m_ReelIndex = 0;
    this._startReelSpin(0);
  }

  /**
   * Init the spin in reel
   * 
   * @param {number} _Delay
   */
  _startReelSpin(_Delay)
  {    
    // Set the delay for next reel to stop
    setTimeout(function()
    {
      // Get out if all the reels already start
      if(this.m_ReelIndex >= getGameConfigParam("smSlotReelConfig")[1] || 
         this.m_State._state != eSLOT_MACHINE_STATE.kSPIN)
      {
        return;
      }
      
      // Play reel spin anim
      let config = { _onFirstBounceStart : null,
                     _onFirstBounceEnd : null, 
                     _onSpinStart : this._startSpinMusic.bind(this, this.m_ReelIndex == 0),
                     _startBounceOffsetY : this.getParam("startSpinBounceOffsetY"),
                     _startBounceTime : this.getParam("startSpinBounceTime"),
                     _startBounceEase : this.getParam("startSpinBounceEase"),
                     _spinTime : this.getParam("spinTime"),
                     _spinEase : this.getParam("spinEase") };
      this._getReel(this.m_ReelIndex++).playSpinAnim(config);

      // Continue with the next reel
      this._startReelSpin(this.getParam("startSpinTimeOffset"));
    }.bind(this), Math.max(_Delay, 1));
  }

  /**
   * Init the end spin delay controller
   * 
   * @param {Boolean} _Play
   */
  _startSpinMusic(_Play)
  {
    if(_Play)
    {
      window.stSoundMngr.playSound("fx", "HOFKO_ReelSpin", eSOUND_PRIORITY.kLOW, {loop: true});
    }    
  }
  
  /**
   * Init the end spin delay controller
   */
  _startStop()
  {
    // Init the stop sequence
    this.m_ReelIndex = 0;
    this._startReelStop(0);
  }

  /**
   * Start the reel stop anim
   * 
   * @param {number} _Delay
   */
  _startReelStop(_Delay)
  {
    setTimeout(function()
    {
      // Get out if all the reels already stop
      if(this.m_ReelIndex >= getGameConfigParam("smSlotReelConfig")[1] || 
         this.m_State._state != eSLOT_MACHINE_STATE.kSTOP)
      {
        return;
      }

      // current reel to work on
      let reel =  this._getReel(this.m_ReelIndex++);

      // stop configuration
      let stopConfig = { _onLastBounceStart : this._onLastBounceStart.bind(this, reel), 
                         _onLastBounceEnd : null,
                         _onSpinEnd : null,
                         _onStopStart : null,
                         _stopBounceOffsetY : this.getParam("stopSpinBounceOffsetY"), 
                         _stopBounceTime : this.getParam("stopSpinBounceTime"), 
                         _stopBounceEase : this.getParam("stopSpinBounceEase") };

      // Anticipation reel behavior
      if(this.m_ReelIndex < getGameConfigParam("smSlotReelConfig")[1])
      {
        let nextReel = this._getReel(this.m_ReelIndex);

        // check if next reel need anticipation
        for(let i = 0; i < getGameConfigParam("smSpecialSymbolConfig").length; i++)
        {
          if(nextReel._antConfig._showAnt[i])
          {
            stopConfig._onSpinEnd = this._playReelAnt.bind(this, nextReel);
            i = getGameConfigParam("smSpecialSymbolConfig").length;
          }
        }
        if(!stopConfig._onSpinEnd)
        {
          stopConfig._onSpinEnd = this._stopAnticipationAnim.bind(this);
          stopConfig._onStopStart = this._startReelStop.bind(this, 
                                                          this.getParam("stopSpinTimeOffset"));
        }
      }
      else
      {
        stopConfig._onSpinEnd = this._stopAnticipationAnim.bind(this);
      }

      // Set stop configuration
      reel.playStopAnim(stopConfig);
    }.bind(this), Math.max(_Delay, 1));
  }

  /**
   * Start the reel land animation symbol behavior
   * 
   * @param {Object} _Reel
   */
  _onLastBounceStart(_Reel)
  {
    this._playReelLand(_Reel);

    this._showAvailableChest(_Reel.getReelIndex());

    if(_Reel.getReelIndex() == (getGameConfigParam("smSlotReelConfig")[1] - 1))
    {
      window.stSoundMngr.stopSound("fx", "HOFKO_ReelSpin");
    }
  }
  
  /**
   * Start the reel land animation symbol behavior
   * 
   * @param {Object} _Reel
   */
  _playReelLand(_Reel)
  {
    // return if the state change
    if(this.m_State._state != eSLOT_MACHINE_STATE.kSTOP && 
       this.m_State._state != eSLOT_MACHINE_STATE.kSLAMSTOP)
    {
      return;
    }

    // Stop reel spin sound
    if(this.m_State._state == eSLOT_MACHINE_STATE.kSTOP)
    {
      window.stSoundMngr.playSound("fx", "HOFKO_ReelStop");
    }

    // Show land in necessary symbols
    for(let i = 0; i < getGameConfigParam("smSpecialSymbolConfig").length; i++)
    {
      if(_Reel._antConfig._showLand[i])
      {
        let offset = getGameConfigParam("SymbolExtra") * 0.5;
        for(let j = offset; j < _Reel.m_SpinResult.length - offset; j++)
        {
          if(_Reel.m_SpinResult[j] == _Reel._antConfig._symbolType[i]) 
          {
            // animation
            _Reel.m_SymbolContainer.getAt(j).playStateAnim("land");

            // sound
            let index = this.m_ReelContainer._landIndex[i];
            let key = _Reel._antConfig._landSoundKey[i];
            key += "_" + (index < 10 ? "0" : "") + index;
            this.m_ReelContainer._landIndex[i]++;

            window.stSoundMngr.playSound("fx", key);
          }
        }
      }
    }
  }

  /**
   * Start the anticipation reel stop behavior
   * 
   * @param {Object} _Reel
   */
  _playReelAnt(_Reel)
  {
    // return if the state change
    if(this.m_State._state != eSLOT_MACHINE_STATE.kSTOP)
    {
      return;
    }

    // stop time for the next reel
    let stopTime = this.getParam("stopSpinTimeOffset");

    // stop prev anticipations 
    this._stopAnticipationAnim();

    // Play anticipation anim in next reel
    for(let i = 0; i < getGameConfigParam("smSpecialSymbolConfig").length; i++)
    {
      if(_Reel._antConfig._showAnt[i])
      {
        let animObj = _Reel._antConfig._animObj[i];
        if(animObj.length > 0)
        {
          animObj[0].obj.play(animObj[0].id, true);
          animObj[1].obj.play(animObj[1].id, true);

          window.stSoundMngr.playSound("fx", _Reel._antConfig._antSoundKey[i]);
        }
        if(stopTime < _Reel._antConfig._timeOffset[i])
        {
          stopTime = _Reel._antConfig._timeOffset[i];
        }
      }
    }

    // stop reel
    this._startReelStop(stopTime);
  }

  /**
   * Start the slam stop spin behavior
   */
  _startSlamStop()
  {
    // update all anticipation config
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {
      this._stopAnticipationAnim();
    }

    // Init the stop sequence
    this.m_ReelIndex = 0;
    this._startReelSlamStop(0);
  }

  /**
   * Start the slam stop spin per reel behavior
   * 
   * @param {number} _Delay
   */
  _startReelSlamStop(_Delay)
  {
    // Set the delay for next reel to stop
    setTimeout(function()
    {
      // Get out if all the reels already slam stop
      if(this.m_ReelIndex >= getGameConfigParam("smSlotReelConfig")[1] || 
         this.m_State._state != eSLOT_MACHINE_STATE.kSLAMSTOP)
      {
        return;
      }

      // current reel to work on
      let reel =  this._getReel(this.m_ReelIndex);

      // stop configuration
      let stopConfig = { _onLastBounceStart : this._onLastBounceStart.bind(this, reel), 
                         _onLastBounceEnd : null,
                         _onSpinEnd : null,
                         _onStopStart : null,
                         _stopBounceOffsetY : this.getParam("stopSpinBounceOffsetY"), 
                         _stopBounceTime : this.getParam("stopSpinBounceTime"), 
                         _stopBounceEase : this.getParam("stopSpinBounceEase") };

      // Play slam stop anim in reel
      this._getReel(this.m_ReelIndex++).playSlamStopAnim(stopConfig);
        
      // Continue with the next reel
      this._startReelSlamStop(this.getParam("slamStopSpinTimeOffset"));
    }.bind(this), Math.max(_Delay, 1));
  }

  /**
   * Change current reel state
   */
  _stopAnticipationAnim()
  {
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {
      let reel = this._getReel(i);

      // stop animation
      for(let j = 0; j < getGameConfigParam("smSpecialSymbolConfig").length; j++)
      {
        if(reel._antConfig._animObj[j][0] && reel._antConfig._animObj[j][1])
        {
          reel._antConfig._animObj[j][0].obj.stop();
          reel._antConfig._animObj[j][1].obj.stop();
        }
      }

      // stop sound 
      for(let j = 0; j < getGameConfigParam("smSpecialSymbolConfig").length; j++)
      {
        window.stSoundMngr.stopSound("fx", reel._antConfig._antSoundKey[j]);
      }
    }
  }

  /**
   * Init the win delay controller
   */
  _startWin()
  {
    // Reset to default
    this.m_ReelIndex = 0;
    this._startReelWin(0);
  }

  /**
   * Start the Win per reel behavior
   * 
   * @param {number} _Delay
   */
  _startReelWin(_Delay)
  {
    // Set the delay for next reel to stop
    setTimeout(function()
    {
      // Get out if all the reels already start
      if(this.m_ReelIndex >= getGameConfigParam("smSlotReelConfig")[1] || 
         this.m_State._state != eSLOT_MACHINE_STATE.kWIN)
      {
        return;
      }

      // play win line
      if(this.m_GameState == eGAME_STATE.kBONUSGAME ||
         (this.m_GameState == eGAME_STATE.kBASEGAME && !this.m_WinMessageCompleteFlag))
      {
        for(let i = 0; i < this.m_MultipleWinLine._maxIndex; i++)
        {
          this._getWinLineMWL(i).play(this.m_ReelIndex, "win");
        }
        this.m_ReelIndex++;
      }
      else
      {
        this.m_WinLine.play(this.m_ReelIndex++, "win");
      }
     
      // Continue with the next reel
      this._startReelWin(this.getParam("winTimeOffset"));
    }.bind(this), Math.max(_Delay, 1));
  }

  /**
   * Show if the reel have an available chest in reel
   * 
   * @param {number} _id -Reel id
   */
  _showAvailableChest(_id)
  {
    // avoid bad timing
    if(!this.m_koSmashBuffer._Array || !this.m_koSmashAlignOpportunity)
    {
      return;
    }

    // obj to work on
    let hint = this.m_HintContainer.getAt(_id);
    
    // turn on anim loop
    let visible = false;
    for(let i = 0; i < getGameConfigParam("koSmashBuffer"); i++)
    {
      if(this.m_koSmashBuffer._Array[_id][i]._available && 
         this.m_koSmashBuffer._Array[_id][i]._id == 
         getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType)
      {
        hint.play("HintArrow_Chest", true, true);
        visible = true;
      }
    }

    // turn off loop
    if(!visible)
    {
      hint.stop();
    }
  }

  /**
   * Hide all chest symbols
   */
  _hideAvailableChest()
  {
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {
      this.m_HintContainer.getAt(i).stop();
    }
  }

  /**
   * Disable all smash symbols
   * 
   * @param {Boolean} _EnableFlag
   */
  _setSymbolEnable(_EnableFlag)
  {
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    { 
      this._getReel(i).setSymbolsEnable(_EnableFlag && (!this.m_AutoplayEnableFlag || this.m_AutoplayPauseFlag));
    }
  }

  /**
   * Start smash symbol
   * 
   * @param {smReel} _Reel
   */
  _startSmashSymbol(_Reel)
  {
    // disable all symbols
    this._setSymbolEnable(false);

    // hide and stop win line
    this.m_WinLine.stopAll();
    this.m_WinLine.setActive(false);
    this._stopMWL();
    this._hideMWL();

    // Reset reels visible
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {      
      this._getReel(i).resetVisible();
    }

    // play ko sound fx
    window.stSoundMngr.playSound("fx", "HOFKO_Knockout");

    // send smash command
    window.stGameCtr.__startKOGame(_Reel.getReelIndex(), _Reel.getSmashIndex());
  }

  _prepareSymbolToSmash()
  {
    // Set symbol to smash
    let reel = this._getReel(this.m_koGameData._reel);
    let symbol = reel.m_SymbolContainer.getAt(this.m_koGameData._symbol);
    reel._setSmashSymbol(symbol);

    // disable all symbols
    this._setSymbolEnable(false);

    // hide and stop win line
    this.m_WinLine.stopAll();
    this.m_WinLine.setActive(false);
    this._stopMWL();
    this._hideMWL();

    // Reset reels visible
    for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
    {      
      this._getReel(i).resetVisible();
    }
  }

  /**
   * Start smash symbol
   */
  _startAutoKO()
  {
    // Start auto ko in server
    window.stGameCtr.__startAutoKOGame();
    
    // Check if auto ko flag still enable
    if(this.m_AutoKOFlag)
    {
      // Prepare symbol to smash
      this._prepareSymbolToSmash();

      // play ko sound fx
      window.stSoundMngr.playSound("fx", "HOFKO_Knockout");

      // play light anim
      window.stUIMngr.getUIObj("koArea").playKOLight();

      // Smash next symbol
      window.stGameCtr.__nextAutoKO();
    }
  }

  /**
   * Inits fall anim of the current reel
   */
  _playFallReelAnim()
  {
    // obj to work on
    let reel = this._getReel(this.m_koGameData._reel);

    // anim config
    let config = { _restartBounce : this.getParam("restartSmashBounce"),
                   _onFirstBounceStart : null, 
                   _onFirstBounceEnd : null, 
                   _firstBounceOffsetY : this.getParam("startFallBounceOffsetY"),
                   _firstBounceTime : this.getParam("startFallTime"),
                   _firstBounceEase : this.getParam("startFallBounceEase"),
                   _onFallStart : null, 
                   _onFallEnd : this._playKOParticlesAnim.bind(this),  
                   _fallTime : this.getParam("fallTime"),
                   _fallEase : this.getParam("fallEase"),
                   _onLastBounceStart : null, 
                   _onLastBounceEnd : null,
                   _onReelStop : this._sendNextKOSignal.bind(this),
                   _lastBounceOffsetY : this.getParam("stopFallBounceOffsetY"),
                   _lastBounceTime : this.getParam("stopFallBounceTime"),
                   _lastBounceEase : this.getParam("stopFallBounceEase"), };
    reel.playFallAnim(config);
    reel.m_SymbolContainer.getAt(0)._smash = false;
    reel.m_SymbolContainer.getAt(1)._smash = false;
    
    // Notify the game controller that the reels already stop entirely
    window.stGameCtr.setAlreadyStopFlag(false);
  }

  /**
   * Inits smash anim
   */
  _playSmashAnim()
  {
    if(window.stResMngr.animReady("KoSmash"))
    {
      // obj to work on
      let reel = this._getReel(this.m_koGameData._reel);
      let anim = this.m_SmashContainer.getAt(this.m_koGameData._reel).getAt(this.m_koGameData._symbol);

      // set settings
      anim.x = reel.x;
      anim.y = reel.m_SymbolContainer.getAt(this.m_koGameData._symbol).y;
      anim.play("KoSmash");
    }

    // play dark mask anim
    this.m_SmashMask.setAlpha(0.7);
    if(this.m_SmashMaskAnimCtrl)
    {
      this.m_SmashMaskAnimCtrl.stop();
      this.m_SmashMaskAnimCtrl = null;
    }
    this.m_SmashMaskAnimCtrl = this.m_Scene.tweens.createTimeline();
    this.m_SmashMaskAnimCtrl.add(
    {
      targets: this.m_SmashMask,
      alpha: 0,
      ease: "Linear",
      duration: this.getParam("fadeTime")
    });
    this.m_SmashMaskAnimCtrl.play();
  }

  /**
   * Inits particles anim
   * 
   * @param {smSymbol} _Symbol
   */
  _playKOParticlesAnim(_Symbol)
  {
    if(_Symbol.getTypeID() != getGameConfigParam("smSpecialSymbolConfig")[0]._symbolType &&
       _Symbol.getTypeID() != getGameConfigParam("smSpecialSymbolConfig")[0]._openSymbolType &&
       !_Symbol._smash)
    {
      _Symbol._smash = true;

      // foreground
      _Symbol.m_Foreground.setScale(0.5, 0.5);
      _Symbol.m_Foreground.once("animationcomplete", function()
      {
        this.setScale(1.0, 1.0);
      }.bind(_Symbol.m_Foreground));
      _Symbol.playStateAnim("disable");
    }
  }

  /**
   * Updates bonus win result
   * 
   * @param {Object} _bonusWinResult -Bonus result data
   */
  _setBonusWinResult(_bonusWinResult)
  {
    if(_bonusWinResult != null)
    {
      this.m_BonusWinResult = _bonusWinResult;
    }
  }

  /**
   * set autoplay enable data
   * 
   * @param {boolean} _EnableFlag 
   */
  _setAutoplayEnableFlag(_EnableFlag)
  {
    this.m_AutoplayEnableFlag = _EnableFlag;
  }

  /**
   * set autoplay pause data
   * 
   * @param {boolean} _PauseFlag 
   */
  _setAutoplayPauseFlag(_PauseFlag)
  {
    this.m_AutoplayPauseFlag = _PauseFlag;
  }

  /**
   * Init the win delay controller
   */
  _startAlign()
  {
    // Reset to default
    this.m_ReelIndex = 0;
    this.m_DarkMask.visible = false;

    // start symbol anim
    this._startReelAlign(0);

    // Play Ray Anim
    setTimeout(function()
    {
      // avoid all if the anim isn't ready
      if(!this.m_koCollectOpportunity)
      {
        return;
      }

      // Search for the win y position chests line
      let lineIndex1 = 0;
      for(let i = 0; i < this.m_BonusWinResult._winLine.length; ++i)
      {
        if(this.m_BonusWinResult._winLine[i]._visible)
        {
          lineIndex1 = this.m_BonusWinResult._winLine[i]._index;
          break;
        }
      }

      let lineIndex2 = 0;
      for(let i = this.m_BonusWinResult._winLine.length - 1; i >= 0; --i)
      {
        if(this.m_BonusWinResult._winLine[i]._visible)
        {
          lineIndex2 = this.m_BonusWinResult._winLine[i]._index;
          break;
        }
      }
      
      // obj to work on
      let reel = this._getReel(0);
      let symbol1 = reel.m_SymbolContainer.getAt(lineIndex1);
      let symbol2 = reel.m_SymbolContainer.getAt(lineIndex2);
      
      // play the anim in the position
      let ray1 = this.m_AlignRay.getAt(0);
      let ray2 = this.m_AlignRay.getAt(1);
      
      ray1.setPosition(0, symbol1.y);
      ray2.setPosition(0, symbol2.y);
      ray1.play("Line_Start", false, false);
      ray2.play("Line_Start", false, false);

      // play the sound
      window.stSoundMngr.playSound("fx", "HOFKO_CollectPrompt");
    }.bind(this), Math.max(this.getParam("yellowRayTimeOffset"), 1));
  }

  /**
   * Start the Win per reel behavior
   * 
   * @param {number} _Delay
   */
  _startReelAlign(_Delay)
  {
    // Set the delay for next reel to stop
    setTimeout(function()
    {
      // Get out if all the reels already start
      if(this.m_ReelIndex >= getGameConfigParam("smSlotReelConfig")[1] || 
         this.m_State._state != eSLOT_MACHINE_STATE.kIDLE || 
         this.m_GameState != eGAME_STATE.kBASEGAME)
      {
        return;
      }

      // play win line
      this.m_WinLine.play(this.m_ReelIndex++, "align");

      // Continue with the next reel
      this._startReelAlign(this.getParam("alignTimeOffset"));
    }.bind(this), Math.max(_Delay, 1));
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
    this.m_Mask.moveTo(_Area.x + (_Area.width * 0.012),
                       _Area.y);
    this.m_Mask.lineTo(_Area.x + _Area.width - (_Area.width * 0.012),
                       _Area.y);
    this.m_Mask.lineTo(_Area.x + _Area.width,
                       _Area.y + (_Area.height * 0.024));
    this.m_Mask.lineTo(_Area.x + _Area.width,
                       _Area.y + _Area.height - (_Area.height * 0.024));
    this.m_Mask.lineTo(_Area.x + _Area.width - (_Area.width * 0.012),
                       _Area.y + _Area.height);
    this.m_Mask.lineTo(_Area.x + (_Area.width * 0.012),
                       _Area.y + _Area.height);
    this.m_Mask.lineTo(_Area.x,
                       _Area.y + _Area.height - (_Area.height * 0.024));
    this.m_Mask.lineTo(_Area.x,
                       _Area.y + (_Area.height * 0.024));
    this.m_Mask.fillPath();  

    this.m_ReelArea.mask = new Phaser.Display.Masks.GeometryMask(this.m_Scene, this.m_Mask);
  }

  /**
   * Sets this UI as interactive and creates it"s custom hit area
   */
  _setHitArea()
  {
    // get the area
    let area = this.getAreaObj("reelSymbols");

    // set the config inputs
    if(this.input == null)
    {
      this.m_HitGeom = new Phaser.Geom.Rectangle(0, 0, area.width, area.height);
    }
    else
    {
      this.input.hitArea.setTo(0, 0, area.width, area.height);
    }
    
    // Set input whit custom settings
    if(this.input == null && this.m_HitGeom != null)
    {
      this.setInteractive(
      { 
        hitArea : this.m_HitGeom,
        hitAreaCallback : this.m_HitGeom.constructor.Contains, 
        useHandCursor : false,
        draggable : false
      });
    }

    if(this.m_EnableFlag)
    {
      this.setInteractive();
    }
    else
    {
      this.disableInteractive();
    }
  }

  /**
   * return the asked reel
   * 
   * @param {Number} _reelIndex
   */
  _getReel(_reelIndex)
  {
    return this.m_ReelContainer.getAt(_reelIndex);
  }

  /**
   * return the asked winline from multiple winlines
   * 
   * @param {Number} _winLineIndex
   */
  _getWinLineMWL(_winLineIndex)
  {
    if(_winLineIndex >= this.m_MultipleWinLine.length)
    {
      let winline = new smWinLine(this.m_Scene);
      this.m_MultipleWinLine.add(winline);
      winline.init();
      winline.setActive(false);
    }
    
    return this.m_MultipleWinLine.getAt(_winLineIndex);
  }

  /**
   * stop all multiple winlines
   */
  _stopMWL()
  {
    for(let i = 0; i < this.m_MultipleWinLine.length; i++)
    {
      this.m_MultipleWinLine.getAt(i).stopAll();
    }
  }

  /**
   * stop all multiple winlines
   */
  _hideMWL()
  {
    for(let i = 0; i < this.m_MultipleWinLine.length; i++)
    {
      this.m_MultipleWinLine.getAt(i).setActive(false);
    }
  }

  /**
   * set the current line index used in multiple lines
   * 
   * @param {Number} _maxIndex
   */
  _setMaxIndexMWL(_maxIndex)
  {
    this.m_MultipleWinLine._maxIndex = _maxIndex;
  }

  /**
   * Plays yellow ray animation
   */
  _playAlignAnim()
  {
    if(this.m_koCollectOpportunity)
    {
      // reset all possible winlines
      this.m_WinLine.setActive(false);
      this._hideMWL();
      
      // Set all settings for win obj 
      this.prepareWinSymbols(this.m_BonusWinResult);

      // start the anim
      this._startAlign();
    }
    else
    {
      this.m_AlignRay.getAt(0).stop();
      this.m_AlignRay.getAt(1).stop();
      window.stSoundMngr.stopSound("fx", "HOFKO_CollectPrompt");
    }
  }

  /**
   * Play lazy anims in symbols if nothing is happening in amount of time
   */
  _playLazyAnim()
  {
    let proceed = window.stGameCtr.secureStateToProceed([eSLOT_MACHINE_STATE.kSPIN, 
                                                         eSLOT_MACHINE_STATE.kSTOP, 
                                                         eSLOT_MACHINE_STATE.kSLAMSTOP,
                                                         eSLOT_MACHINE_STATE.kINIT,
                                                         eSLOT_MACHINE_STATE.kWIN]);

    if(this.m_GameState != eGAME_STATE.kBASEGAME || !proceed || !this.alreadyStop())
    {
      this.m_IdleTime = 0;
      return;
    }
    this.m_IdleTime += window.stGame.loop.delta;

    if(this.m_IdleTime >= this.getParam("lazyAnimTimeOffset"))
    {
      this.m_IdleTime = 0;
      let offset = getGameConfigParam("SymbolExtra") * 0.5;

      for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[1]; i++)
      {  
        let reel = this._getReel(i);
        this.m_AvoidLazyAnimFlag = !this.m_AvoidLazyAnimFlag;

        for(let j = 0 + offset; j < reel.m_SymbolContainer.length - offset; j++)
        {
          this.m_AvoidLazyAnimFlag = !this.m_AvoidLazyAnimFlag;

          if(!this.m_AvoidLazyAnimFlag)
          {
            let symbol = reel.m_SymbolContainer.getAt(j);

            if(!symbol._smash)
            {
             symbol.playStateAnim("lazy");
            }
          }
        }    
      }
      this.m_AvoidLazyAnimFlag = !this.m_AvoidLazyAnimFlag;
    }
  }

/**
 * Returns the visible win line matrix to know which symbol will appear in the win message
 * 
 * @param {Object} _linesData -Win lines data 
 */
  _getVisibleWinLineMatrix(_linesData)
  {
    let matrix = [];

    // Create winline visibility matrix
    for(let j = 0; j < getGameConfigParam("smSlotReelConfig")[1]; j++)
    {
      let reel = [];
      matrix.push(reel);
      for(let i = 0; i < getGameConfigParam("smSlotReelConfig")[0]; i++)
      {
        reel.push(false);
      }
    }

    // Update matrix
    for(let i = 0; i < _linesData.length; i++)
    {
      let lineData = _linesData[i];

      for(let j = 0; j < lineData._winLine.length; ++j)
      {
        if(lineData._winLine[j]._visible)
        {
          matrix[j][lineData._winLine[j]._index - getGameConfigParam("SymbolExtra") * 0.5] = true;
        }
      }
    }

    return matrix;
  }

  /**
   * Recursive function used to send the next ko signal when its all ready
   */
  _sendNextKOSignal()
  {
    setTimeout(function()
    {
      if(this.m_AutoKOFlag)
      {
        if(!this.m_SmashRequestActive)
        {
          if(window.stGameCtr.__isNextAutoKo())
          {
            // Prepare symbol to smash
            this._prepareSymbolToSmash();

            // play ko sound fx
            window.stSoundMngr.playSound("fx", "HOFKO_Knockout");
            
            // play light anim
            window.stUIMngr.getUIObj("koArea").playKOLight();
          }
          window.stGameCtr.__nextAutoKO();
        }
        else
        {
          this._sendNextKOSignal();
        }
      }
      else
      {
        window.stGameCtr.__endKOGame();
      }
    }.bind(this), Math.max(this.getParam("autoKOTimeout"), 1)); 
  }
}
