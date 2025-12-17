
import { getGameConfigParam } from "../../../../src/utilities/stUtilities";
import stResourceManager from "../../../../src/managers/stResourceManager";
import { logError, logWarning } from "../../../../src/utilities/stUtilities";

/**
 * @classdesc
 * This manager Allow to control all the loaded assets from an atlas or from raw 
 * data. It also saves all the information if the asset have one. 
 *  
 * @class stResourceManager
 */
export default class extends stResourceManager 
{
  /************************************************************************/
  /* Default class fn                                                     */
  /************************************************************************/
  /**
   * Constructor.
   */
  constructor() 
  {
    /**
     * Default class constructor
     */
    super();

    /**
     * Symbol animation dictionary
     *
     * @name m_SymbolDictionary
     * @type {Array}
     */
    this.m_SymbolDictionary = new Array();
  }

  /****************************************************************************/
  /* Public class fn                                                          */
  /****************************************************************************/
  /**
   * Attaches the manager to a phaser scene. Its necessary to do this when the 
   * manager is sent to another scene in the start fn
   * 
   * @param {String} _SceneKey
   */
  setActiveScene(_Scene, _SceneKey)
  {
    // save scene key 
    this.m_SceneKey = _SceneKey;

    // Set new scene
    this.m_Scene = _Scene;

    // set load callback for complete data loading
    this.m_Scene.load.on("complete", function(_obj)
    {
      this.m_DataReady = true;
      if(this.m_PostloadStart && !this.m_PostLoadComplete)
      {
        // last loated sounds
        window.stSoundMngr.addSounds();

        // init symbol anims 
        this._initSymbolStateAnimations();

        this.m_PostLoadComplete = true;       
      }

      // anticipation animations
      this._initFrameAnims(this.m_LoadKey);

      // particle animations
      this._initParticleAnimations();
    }.bind(this));

    // Setload error callback function to given scene
    this.m_Scene.load.on("loaderror", function(_obj)
    {
      // If the file don"t exist 
      if(_obj.xhrLoader.status == 404)
      {
        return;
      }

      // Try to reload
      let fileData = {key : _obj.key, type : _obj.type};
      if(this._addToRetryList(fileData))
      {
        logWarning(_obj.key + " at path " + _obj.url + " loading failed, retrying now");

        let file = new Phaser.Loader.File(this.m_Scene.load, {type : _obj.type,
                                                              key : _obj.key,
                                                              url : _obj.url});

        this.m_Scene.load.addFile(file);
      }
      else
      {
        logError(_obj.key + " at path " + _obj.url + " loading failed");
      }
    }.bind(this));

    // Create the dummy sprite
    this.m_DummySprite = this.m_Scene.add.sprite();
    this.m_DummySprite.visible = false;
  }

  /**
   * return the symbol animation dyctionary by ID
   * 
   * @param {Number} _SymbolID
   */
  getSymbolAnimDictionaryByTypeID(_SymbolID)
  {
    if(_SymbolID < this.m_SymbolDictionary.length)
    {
      return this.m_SymbolDictionary[_SymbolID];
    }
    return null;
  }

  /****************************************************************************/
  /* Private class fn                                                         */
  /****************************************************************************/
  /**
   * This create the symbol type Ids, data keys, animation keys, etc.
   * The nomenclature name for basic symbol states is defined by following: 
   * SymbolIndex_SymbolState (i.e. 00_idle)
   */
  _initSymbolStateAnimations()
  {
    if(!getGameConfigParam("smTotalSymbolType"))
    {
      return;
    }

    // trying to create all frames array for each symbol type state
    for(let i = 0; i < getGameConfigParam("smTotalSymbolType"); i++)
    {
      // Create the symbol data states keys
      let id = (i < 10 ? "0" + i : i);

      let idleKey = id + "_idle" + "Ground";
      let idleBgKey = id + "_idle" + "Background";
      let idleFgKey = id + "_idle" + "Foreground";

      let spinKey = id + "_spin" + "Ground";
      let spinBgKey = id + "_spin" + "Background";
      let spinFgKey = id + "_spin" + "Foreground";

      let stopKey = id + "_stop" + "Ground";
      let stopBgKey = id + "_stop" + "Background";
      let stopFgKey = id + "_stop" + "Foreground";

      let slamStopKey = id + "_slamStop" + "Ground";
      let slamStopBgKey = id + "_slamStop" + "Background";
      let slamStopFgKey = id + "_slamStop" + "Foreground";

      let noWinKey = id + "_noWin" + "Ground";
      let noWinBgKey = id + "_noWin" + "Background";
      let noWinFgKey = id + "_noWin" + "Foreground";

      let winKey = id + "_win" + "Ground";
      let winBgKey = id + "_win" + "Background";
      let winFgKey = id + "_win" + "Foreground";

      let landKey = id + "_land" + "Ground";
      let landBgKey = id + "_land" + "Background";
      let landFgKey = id + "_land" + "Foreground";

      let openKey = id + "_open" + "Ground";
      let openBgKey = id + "_open" + "Background";
      let openFgKey = id + "_open" + "Foreground";

      let disableKey = id + "_disable" + "Ground";
      let disableBgKey = id + "_disable" + "Background";
      let disableFgKey = id + "_disable" + "Foreground";

      let alignKey = id + "_align" + "Ground";
      let alignBgKey = id + "_align" + "Background";
      let alignFgKey = id + "_align" + "Foreground";

      let noAlignKey = id + "_noAlign" + "Ground";
      let noAlignBgKey = id + "_noAlign" + "Background";
      let noAlignFgKey = id + "_noAlign" + "Foreground";

      let lazyKey = id + "_lazy" + "Ground";
      let lazyBgKey = id + "_lazy" + "Background";
      let lazyFgKey = id + "_lazy" + "Foreground";

      // add current symbol to Dictionary
      let dictionary = {
        id : i,
        idle : { _bg : false, _fg : false },
        spin : { _bg : false, _fg : false },
        stop : { _bg : false, _fg : false },
        slamStop : { _bg : false, _fg : false },
        noWin : { _bg : false, _fg : false },
        win : { _bg : false, _fg : false },
        land : { _bg : false, _fg : false },
        open :{ _bg : false, _fg : false },
        disable :{ _bg : false, _fg : false },
        align :{ _bg : false, _fg : false },
        noAlign :{ _bg : false, _fg : false },
        lazy :{ _bg : false, _fg : false } };

      // Default array
      let defaultArray = [{ key : "error", frame : null }];

      // Trying to create the animation for idle state
      let idleArray = this.createPhaserAnim(idleKey, defaultArray);
      dictionary.idle._bg = this.createPhaserAnim(idleBgKey);
      dictionary.idle._fg = this.createPhaserAnim(idleFgKey);

      // Trying to create the animation for Spin state
      let spinArray = this.createPhaserAnim(spinKey, idleArray);
      dictionary.spin._bg = this.createPhaserAnim(spinBgKey);
      dictionary.spin._fg = this.createPhaserAnim(spinFgKey);

      // Trying to create the animation for stop state
      this.createPhaserAnim(stopKey, spinArray);
      dictionary.stop._bg = this.createPhaserAnim(stopBgKey);
      dictionary.stop._fg = this.createPhaserAnim(stopFgKey);

      // Trying to create the animation for slam stop state
      this.createPhaserAnim(slamStopKey, spinArray);
      dictionary.slamStop._bg = this.createPhaserAnim(slamStopBgKey);
      dictionary.slamStop._fg = this.createPhaserAnim(slamStopFgKey);

      // Trying to create the animation forno win state
      this.createPhaserAnim(noWinKey, idleArray);
      dictionary.noWin._bg = this.createPhaserAnim(noWinBgKey);
      dictionary.noWin._fg = this.createPhaserAnim(noWinFgKey);

      // Trying to create the animation for win state
      let winArray = this.createPhaserAnim(winKey, idleArray);
      dictionary.win._bg = this.createPhaserAnim(winBgKey);
      dictionary.win._fg = this.createPhaserAnim(winFgKey);

      // Trying to create the animation for land state
      this.createPhaserAnim(landKey, winArray);
      dictionary.land._bg = this.createPhaserAnim(landBgKey);
      dictionary.land._fg = this.createPhaserAnim(landFgKey);

      // Trying to create the animation for open state
      this.createPhaserAnim(openKey, winArray);
      dictionary.open._bg = this.createPhaserAnim(openBgKey);
      dictionary.open._fg = this.createPhaserAnim(openFgKey);

      // Trying to create the animation for disable
      this.createPhaserAnim(disableKey, idleArray);
      dictionary.disable._bg = this.createPhaserAnim(disableBgKey);
      dictionary.disable._fg = this.createPhaserAnim(disableFgKey);

      // Trying to create the animation for align
      this.createPhaserAnim(alignKey, winArray);
      dictionary.align._bg = this.createPhaserAnim(alignBgKey);
      dictionary.align._fg = this.createPhaserAnim(alignFgKey);

      // Trying to create the animation for no align
      this.createPhaserAnim(noAlignKey, idleArray);
      dictionary.noAlign._bg = this.createPhaserAnim(noAlignBgKey);
      dictionary.noAlign._fg = this.createPhaserAnim(noAlignFgKey);

      // Trying to create the animation for align
      this.createPhaserAnim(lazyKey, idleArray);
      dictionary.lazy._bg = this.createPhaserAnim(lazyBgKey);
      dictionary.lazy._fg = this.createPhaserAnim(lazyFgKey);

      // push to library
      this.m_SymbolDictionary.push(dictionary);
    }
  }
}
