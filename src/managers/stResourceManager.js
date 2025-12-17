
import Phaser from "phaser";
import stGameConfig from "../system/config/stGameConfig";
import WebFontLoader from "webfontloader";
import { logError, logWarning, objectValues } from "../utilities/stUtilities";
import { getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * This manager Allow to control all the loaded assets from an atlas or from raw 
 * data. It also saves all the information if the asset have one. 
 *  
 * @class stResourceManager
 */
export default class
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
     * Save instance of assigned scenne to future var declarations
     *
     * @name m_Scene
     * @type {Phaser.Scene}
     */
    this.m_Scene = null;
    
    /**
     * Last load section key
     *
     * @name m_LoadKey
     * @type {String}
     */
    this.m_LoadKey = null;

    /**
     * Load atlas index to generate the load atlas key
     *
     * @name m_AtlasKeyID
     * @type {int}
     */
    this.m_AtlasKeyID = 1;

    /**
     * Load json index to generate the load json key
     *
     * @name m_JsonID
     * @type {int}
     */
    this.m_JsonID = 1;

    /**
     * Becomes true when the neded fonts are ready loaded
     *
     * @name m_FontReady
     * @type {boolean}
     */
    this.m_FontReady = false;

    /**
     * Becomes true when the neded assets are ready loaded
     *
     * @name m_DataReady
     * @type {boolean}
     */
    this.m_DataReady = false;

    /**
     * Becomes true when the neded animations are already loaded
     *
     * @name m_PostLoadComplete
     * @type {boolean}
     */
    this.m_PostLoadComplete = false;

    /**
     * Becomes true when the postload start
     *
     * @name m_PostloadStart
     * @type {boolean}
     */
    this.m_PostloadStart = false;

    /**
     * Load dummy sprite. 
     *
     * @name m_DummySprite
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_DummySprite = null;

    /**
     * Reference to the current language strings
     *
     * @name m_DefaultLangStr
     * @type {Object}
     */
    this.m_DefaultLangStr = null;

    /**
     * Reference to the current language strings
     *
     * @name m_LangStr
     * @type {Object}
     */
    this.m_LangStr = null;

    /**
     * Reference to the current font styles
     *
     * @name m_FontStyles
     * @type {Object}
     */
    this.m_FontStyles = null;

    /**
     * Reference to the current text config
     *
     * @name m_TextConfig
     * @type {Object}
     */
    this.m_TextConfig = null;

    /**
     * Current resolution
     *
     * @name m_Res
     * @type {string}
     */
    this.m_Res = null;

    /**
     * Current resolution int object
     *
     * @name m_ResObj
     * @type {Object}
     */
    this.m_ResObj = { _Width: 0, _Height: 0 };

    /**
     * List of all audio data in each channel
     *
     * @name m_Channels
     * @type {Array}
     */
    this.m_Channels = [{ _channel : "dummy", _sounds: [] }];

    /**
     * List of all assets can"t be loaded
     *
     * @name m_RetryList
     * @type {Array}
     */
    this.m_RetryList = new Array();

    /**
     * List of all fonts loated in post load mode x64
     *
     * @name m_LoadedFonts
     * @type {Array}
     */
    this.m_LoadedFonts = new Array();

    /**
     * List of all textures loated in post load mode x64
     *
     * @name m_LoadedTextures
     * @type {Array}
     */
    this.m_LoadedTextures = new Array();

    /**
     * List of all frame by frame anims ready in the resource manger
     *
     * @name m_FrameAnimKeys
     * @type {Array}
     */
    this.m_FrameAnimKeys = new Array();

    /**
     * List of all anims ready in the resource manger
     *
     * @name m_SpineAnimKeys
     * @type {Array}
     */
    this.m_SpineAnimKeys = new Array();

    /**
     * List of all spine obj to search anims in them
     *
     * @name m_SpineObj
     * @type {Array}
     */
    this.m_SpineObj = new Array();

    /**
     * Current download path
     *
     * @name m_Path
     * @type {String}
     */
     this.m_Path = "";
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
   * This will try to load the current theme config and if it"s a succesfull 
   * load it will continue loading data. This method is called only in boot 
   * scene. DO NOT USE IT IN OTHER SCENES, YOU MUST USE "loadData" 
   * METHOD INSTEAD.
   * 
   * @param {String} _Path
   */
  preload(_Path = __DATA_PATH__)
  {
    // Set default to false
    this.m_DataReady = false;
    this.m_FontReady = false;
    this.m_PostLoadComplete = false;
    this.m_PostloadStart = false;
    
    // load the default data
    this._setPath("./resources/assets/");
    this.m_Scene.load.image("error", "error.png");
    this.m_Scene.load.image("empty", "empty.png");
    this.m_Scene.load.image("black", "black.png");
    this.m_Scene.load.image("particle", "particle.png");
    this.m_Scene.load.image("9Slice", "9Slice.png");

    // set path for preload
    this.m_Path = _Path;
    this._setPath(_Path); 

    // Overrides configuration file
    let key = __CONFIG_OVERRIDE__;
    let loader = this.m_Scene.load.json(key, "config/" + key + ".json");
    loader.once("filecomplete-json-" + key, function()
    {
      // override all game config vars
      this._overrideGameConfig();
      
      // UI configuration file
      key = getGameConfigParam("rmJsonUIConfigKey");
      loader = this.m_Scene.load.json(key, "config/" + key + ".json");
      loader.once("filecomplete-json-" + key, function()
      {
        // init ui visible array
        window.stGameCtr.initVisibleFlagUI(this.getUIJsonSettings());

        // Load scene data
        this.loadSceneUIData("stSplashScene");

        // Preload data
        this.m_LoadKey = this.m_JsonID + "json";
        this.loadData(["preloadData"]);

        // Load text config
        this._loadText();

        // Load Particle config
        this._loadParticles();

        // Load hit area config
        this._loadHitAreaConfig();

        // Load 9Slice config
        this._load9Slice();
      }.bind(this));
    }.bind(this));

    // Start download
    this.m_Scene.load.start();
  }

  /**
   * This will try to load the current theme config and if it"s a succesfull 
   * load it will continue loading data. This method is called only in boot 
   * scene. DO NOT USE IT IN OTHER SCENES, YOU MUST USE "loadData" 
   * METHOD INSTEAD.* 
   * 
   * @param {String} _Path
   */
  load(_Path = __DATA_PATH__)
  {
    // Set default to false
    this.m_DataReady = false;
    this.m_FontReady = true;
    this.m_PostLoadComplete = false;
    this.m_PostloadStart = false;
    
    // set path for load
    this.m_Path = _Path;
    this._setPath(_Path); 

    // Load "load screen" data
    this.loadSceneUIData("stGameScene");

    // load data
    this.m_LoadKey = this.m_JsonID + "json";
    this.loadData(["loadData"]);

    // Start download
    this.m_Scene.load.start();
  }

  /**
   * This will try to load the current theme config and if it"s a succesfull 
   * load it will continue loading data. This method is called only in boot 
   * scene. DO NOT USE IT IN OTHER SCENES, YOU MUST USE "loadData" 
   * METHOD INSTEAD.
   * 
   * @param {String} _Path
   */
  postload(_Path = __DATA_PATH__)
  {
    // Set default to false
    this.m_DataReady = false;
    this.m_FontReady = true;
    this.m_PostLoadComplete = false;
    this.m_PostloadStart = true;

    // set path for postload
    this.m_Path = _Path;
    this._setPath(_Path); 

    // Postload data
    this.m_LoadKey = this.m_JsonID + "json";
    this.loadData(["postloadData"]);

    // Start download
    this.m_Scene.load.start();
  }

  /**
   * This will try to load the given json. If there is an error, this going to 
   * show a log in console with file path
   * 
   * @param {[string]} _jsonName  
   */
  loadData(_jsonName)
  {
    for(let i = 0; i < _jsonName.length; i++)
    {
      let key = this.m_JsonID++ + "json";
      let loader = this.m_Scene.load.json(key, "json/" + _jsonName[i] + ".json");
      loader.once("filecomplete-json-" + key, this._loadData.bind(this));
    }
  } 

  /**
   * This will try to load an image from url data
   * 
   * @param {String} _TextureKey 
   * @param {String} _DataURL   
   * @param {Function} _CallBack
   */
  loadTextureBase64(_TextureKey, _DataURL, _CallBack = null)
  {
    if(this.getTextureBase64Ready(_TextureKey))
    {
      return;
    }

    // Set default to false
    let texture = this.m_Scene.textures.addBase64(_TextureKey, _DataURL);
    this.m_LoadedTextures.push(_TextureKey);
    if(_CallBack)
    {
      texture.once('onload', _CallBack);
    }
  }

  /**
   * return true if the font is ready to use
   * 
   * @param {String} _TextureKey   
   */
  getTextureBase64Ready(_TextureKey)
  {
    for(let i = 0; i < this.m_LoadedTextures.length; i++)
    {
      if(this.m_LoadedTextures[i] == _TextureKey)
      {
        return true;
      }
    }
    return false;
  }

  /**
   * This will try to load a ttf font from url data
   * 
   * @param {String} _FontKey 
   * @param {String} _DataURL   
   */
  loadFontBase64(_FontKey, _DataURL)
  {
    if(this.getFontBase64Ready(_FontKey))
    {
      return;
    }

    // Create font face with Base64 Encode
    let font = new FontFace(_FontKey, 'url(' + _DataURL + ')');
    font.load().then(function(loaded_face) 
    {
      document.fonts.add(loaded_face);
      this.m_LoadedFonts.push(loaded_face.family);
    }.bind(this)).catch(function(error) 
    {
      logError(error);
    });
  }

  /**
   * return true if the font is ready to use
   * 
   * @param {String} _FontKey   
   */
  getFontBase64Ready(_FontKey)
  {
    for(let i = 0; i < this.m_LoadedFonts.length; i++)
    {
      if(this.m_LoadedFonts[i] == _FontKey)
      {
        return true;
      }
    }
    return false;
  }

  /**
   * Set to enter texture the corresponded sprite given by texture key
   * 
   * @param {Phaser.GameObjects.Sprite} _sprite     
   * @param {string} _objKey       
   */
  setTextureToSprite(_sprite, _objKey) 
  {
    let newObjKey;
    let info;

    // First search with resolution
    newObjKey = _objKey + "_" + this.m_Res;
    info = this.getTextureInfo(newObjKey);
    if(null != info)
    {
      _sprite.setTexture(info.key, info.frame);
      return;
    }

    // First search w/o resolution
    newObjKey = _objKey;
    info = this.getTextureInfo(newObjKey);
    if(null != info)
    {
      _sprite.setTexture(info.key, info.frame);
      return;
    }
    
    // Texture not found
    _sprite.setTexture("error");
  }

  /**
   * Returns texture data of the key frame arrived
   * 
   * @param {string} _frameName
   */
  getTextureInfo(_frameName)
  {
    let info = {key : null, frame : null};

    // then, try to find in raw data
    if(this.m_Scene.textures.exists(_frameName))
    { 
      info.key = _frameName;
      
      return info;
    }

    // First, try to find the texture in atlas
    for(let i = 1; i < this.m_AtlasKeyID; i++)
    { 
      let key = "_atlas_" + i.toString();
      if(this.m_Scene.textures.exists(key))
      {
        let atlas = this.m_Scene.textures.get(key);
        if(atlas.has(_frameName))
        {
          info.key = key;
          info.frame = _frameName;
          
          return info; 
        }
      }
    }
    return null;
  }

  /**
   * return the asked hit area in json
   * 
   * @param {string} _jsonKey 
   * @param {string} _objKey           
   */
  getHitArea(_jsonKey, _objKey) 
  {    
    let json = this.m_Scene.cache.json.get(_jsonKey);

    if(json != null && json.hasOwnProperty(_objKey) && 
       json[_objKey].hasOwnProperty(this.m_Res))
    {
      return json[_objKey][this.m_Res];
    }
    else
    {
      logWarning(_objKey + " in " + _jsonKey + "json config hit area not found, default returned");
      return json["Default"];
    }    
  }

  /**
   * Set new game size
   * 
   * @param {float} _Width
   * @param {float} _Height
   */
  resize(_Width, _Height)
  {
    this.m_Res = _Width + "x" + _Height;
    this.m_ResObj._Width = _Width;
    this.m_ResObj._Height = _Height;
  }

  /**
   * Return the config style object by given style id
   * 
   * @param {string} _TextID     
   */
  getTextStyleByTextID(_TextID) 
  {
    let style = this.m_FontStyles[this.m_TextConfig[_TextID]];

    if(style == null)
    {
      style = this.m_FontStyles["Default"];
      logWarning("Text ID : " + _TextID + " does not have defined style, Default was used")
    }

    return style;
  }

  /**
   * Return the config style object by given style id
   * 
   * @param {String} _StyleID     
   */
  getTextStyleByID(_StyleID) 
  {
    let style = this.m_FontStyles[_StyleID];

    if(style == null)
    {
      style = this.m_FontStyles["Default"];
      logWarning("Text ID : " + _TextID + " does not have defined style, Default was used")
    }

    return style;
  }

  /**
   * Return the config style object by given style id
   * 
   * @param {string} _objKey  
   */
  get9SliceStyleBy9SliceID(_objKey) 
  {
    let jsonConfig = this.m_Scene.cache.json.get(getGameConfigParam("rmJson9SliceConfigKey"));
    let jsonStyles = this.m_Scene.cache.json.get(getGameConfigParam("rmJson9SliceStyleKey"));

    let style = jsonStyles[jsonConfig[_objKey]];

    if(style)
    {
      return style;
    }
    else
    {
      logWarning("9Slice ID : " + _objKey + " does not have defined style, Default was used");
      return  jsonStyles["Default"];
    }   
  }

  /**
   * Return the config style object by given style id
   * 
   * @param {string} _ParticleID -Particle id
   */
  getParticleStyleByParticleID(_ParticleID) 
  {
    let jsonConfig = this.m_Scene.cache.json.get(getGameConfigParam("rmJsonParticleConfigKey"));
    let jsonStyles = this.m_Scene.cache.json.get(getGameConfigParam("rmJsonParticleStyleKey"));
    if(!jsonConfig || !jsonStyles)
    {
      alert("Missing particle style/config .json file")
    }

    if(jsonStyles.hasOwnProperty(jsonConfig[_ParticleID]))
    {
      return jsonStyles[jsonConfig[_ParticleID]];
    }
    logWarning("Particle ID : " + _ParticleID + 
               " does not have defined style, Default was used");

    return jsonStyles["Default"];
  }
  
  // --------------------------------UI functions-------------------------------

  /**
   * This load all the data for loading screen
   * 
   * @param {string} _SceneKey
   */
  loadSceneUIData(_SceneKey)
  {
    let jsonFile = this.getUIJsonSettings();

    // Ask if the json is a UI one by searching the folder name,
    // then check if this is the folder name they asked for
    if(jsonFile.hasOwnProperty(_SceneKey))
    {
      this.loadData(Object.keys(jsonFile[_SceneKey]));
    }
    else
    {
      return;
    }

    // Try to load all config files
    let uiKeys = Object.keys(jsonFile[_SceneKey]);
    for(let i = 0; i < uiKeys.length; i++)
    {
      if(jsonFile[_SceneKey][uiKeys[i]].hasOwnProperty("config") && 
         jsonFile[_SceneKey][uiKeys[i]]["config"])
      {
        let key = uiKeys[i] + "Config";
        let file = "json/" + key + ".json";
    
        this.m_Scene.load.json(key, file);
      }
    }
  }

  /**
   * return json setting file
   * 
   * @param {string} _UIKey
   */
  getJsonUISettingFile(_UIKey)
  {
    let jsonFile = null;

    // Get config json
    for(let i = 1; i < this.m_JsonID; i++)
    {
      // Get json to check
      jsonFile = this.m_Scene.cache.json.get(i + "json");

      // Ask if the json is a UI one by searching the folder name,
      // then check if this is the folder name they asked for
      if(jsonFile != null && jsonFile.hasOwnProperty("folderName") && 
         jsonFile["folderName"]["name"] == _UIKey)
      {
        return jsonFile;
      }
    }

    logError("UI JSON settings file Key: --" + _UIKey + "-- not found");
    return jsonFile;
  }

  /**
   * return UI json config file
   * 
   * @param {string} _UIKey
   */
  getJsonUIConfigFile(_UIKey)
  {
    return this.m_Scene.cache.json.get(_UIKey + "Config");
  }

  /**
   * Returns json file
   * 
   * @param {string} _Key -Json key name
   */
  getJsonFile(_Key)
  {
    return this.m_Scene.cache.json.get(_Key);
  }

  /**
   * return json setting UI layer
   * 
   * @param {string} _SceneKey
   * @param {string} _UIKey
   */
  getUIDepth(_SceneKey, _UIKey)
  {
    let jsonFile = this.getUIJsonSettings();

    // Ask if the json is a UI one by searching the folder name,
    // then check if this is the folder name they asked for
    if(jsonFile[_SceneKey].hasOwnProperty(_UIKey))
    {
      return jsonFile[_SceneKey][_UIKey]["layer"] + 1;
    }
  }

  /**
   * return json setting UI dark mask alpha
   * 
   * @param {string} _UIKey
   */
  getUIMaskAlpha(_UIKey)
  {
    let jsonFile = this.getUIJsonSettings();

    // Ask if the json is a UI one by searching the folder name,
    // then check if this is the folder name they asked for
    let sceneKeyList = Object.keys(jsonFile);
    for(let i = 0; i < sceneKeyList.length; i++)
    {
      if(jsonFile[sceneKeyList[i]].hasOwnProperty(_UIKey))
      {
        return jsonFile[sceneKeyList[i]][_UIKey]["DarkMaskAlpha"];
      }
    }
  }

  /**
   * return UI json setting
   */
  getUIJsonSettings()
  {
    return this.m_Scene.cache.json.get(getGameConfigParam("rmJsonUIConfigKey"));
  }

  /**
   * Create the animation in phaser and return the frame array
   * 
   * @param {string} _animationKey
   * @param {Array} _defaultFrameArray
   * @param {string} _resolution
   * @param {number} _repeat
   */
  createPhaserAnim(_animationKey, _defaultFrameArray = null, _resolution = null, _repeat = 0)
  {
    let frameArray = this._getObjTypeStateAnimFramesFromKey(_animationKey, _resolution);
    if(frameArray.length <= 0)
    {
      let info = window.stResMngr.getTextureInfo(_animationKey);
      if(info)
      {
        frameArray = [{ key : info.key, frame : info.frame }];
      }
      else if(_defaultFrameArray)
      {
        frameArray = _defaultFrameArray;
      }
      else
      {
        return null;
      }
    }
    let animKey = _animationKey + (_resolution != null ? ("_" + _resolution) : "")
    this.m_Scene.anims.create(
    {
      key : animKey, 
      frames : frameArray,
      repeat : _repeat,
      frameRate : getGameConfigParam("rmAnimFPS")
    });

    // add to list
    this.m_FrameAnimKeys.push(animKey);
    
    return frameArray;
  }

  /**
   * return true if the anim is ready
   * 
   * @param {string} _AnimKey
   */
  animReady(_AnimKey)
  {
    return (this.m_FrameAnimKeys.indexOf(_AnimKey) != -1 || 
            this.m_SpineAnimKeys.indexOf(_AnimKey) != -1);
  }

  /**
   * return true if the anim is a spine one
   * 
   * @param {string} _AnimKey
   */
  isSpineAnim(_AnimKey)
  {
    return (this.m_SpineAnimKeys.indexOf(_AnimKey) != -1);
  }

  /**
   * return true if the anim is a frame by frame one
   * 
   * @param {string} _AnimKey
   */
  isFrameAnim(_AnimKey)
  {
    return (this.m_FrameAnimKeys.indexOf(_AnimKey) != -1);
  }

  /**
   * return true if the spine obj is already loaded
   * 
   * @param {string} _AnimKey
   */
  spineDataReady(_AnimKey)
  {
    for(let i = 0; i < this.m_SpineObj.length; i++)
    {
      if(this.m_SpineObj[i]._key == _AnimKey)
      {
        return true;
      }
    }
    return false;
  }

  /**
   * return the key that contains the ask spine animation
   * 
   * @param {string} _SpineAnimName
   */
  getSpineKeyByAnimName(_SpineAnimName)
  {
    for(let i = 0; i < this.m_SpineObj.length; i++)
    {
      let keys = this.m_SpineObj[i]._obj.getAnimationList();
      if(keys.indexOf(_SpineAnimName) != -1)
      {
        return this.m_SpineAnimKeys[i];
      }
    }
    return null;
  }

  /****************************************************************************/
  /* Private class fn                                                         */
  /****************************************************************************/
  /**
   * Set download path for next files
   * 
   *  @param {string} _Path
   */
  _setPath(_Path)
  {
    this.m_Scene.load.setPath(_Path);
  }
  
  /**
   * This create the possible anticipation animations for reel
   * 
   * @param {string} _LoadKey
   */
  _initFrameAnims(_LoadKey)
  {
    let jsonFile = this.m_Scene.cache.json.get(_LoadKey);

    // Ask if the json is a UI one by searching the folder name,
    // then check if this is the folder name they asked for
    if(jsonFile != null && jsonFile.hasOwnProperty("frameAnims"))
    {
      let animKeys = Object.keys(jsonFile["frameAnims"]);
      for(let i = 0; i < animKeys.length; i++)
      {
        // Default array
        let defaultArray = [{ key : "error", frame : null }];
  
        // Trying to create the animation 
        if(jsonFile["frameAnims"][animKeys[i]].hasOwnProperty("loop"))
        {
          if(jsonFile["frameAnims"][animKeys[i]]["loop"])
          {
            this.createPhaserAnim(animKeys[i], defaultArray, null, -1);
          }
          else
          {
            this.createPhaserAnim(animKeys[i], defaultArray);
          }
        }
        else
        {
          this.createPhaserAnim(animKeys[i], defaultArray);
        }
      }
    }
  }

  /**
   * This create the particle animations
   */
  _initParticleAnimations()
  {
    // get particles styles
    let style = this.m_Scene.cache.json.get(getGameConfigParam("rmJsonParticleStyleKey"));

    // trying to create all frames array for each particle type state
    let keys = Object.keys(style);
    for(let i = 0; i < keys.length; i++)
    {
      let particleKey = style[keys[i]]["key"];

      if(!this.m_Scene.anims.exists(particleKey))
      {
        this.createPhaserAnim(particleKey, null, null, -1);
      }
    }
  }

  /**
   * Loads the current language json that contains all the strings
   */
  _loadText()
  {
    // default lang
    let key = getGameConfigParam("rmJsonDefaultLangDataKey");
    let file = "languages/" + getGameConfigParam("defaultLanguage") + ".json";
    let loader = this.m_Scene.load.json(key, file);

    loader.once("filecomplete-json-" + key, this._defaultLangStrComplete, this);     

    // Load json strings depending odn the current selected language
    if(getGameConfigParam("defaultLanguage") != getGameConfigParam("language"))
    {
      key = getGameConfigParam("rmJsonLangDataKey");
      file = "languages/" + getGameConfigParam("language") + ".json";
      loader = this.m_Scene.load.json(key, file);

      loader.once("filecomplete-json-" + key, this._langStrComplete, this);   
    }
    else
    {
      this._langStrComplete();
    }
  }

  /**
   * Load particle styles anf config
   */
  _loadParticles()
  {
    // particle style
    let key = getGameConfigParam("rmJsonParticleStyleKey");
    let file = "config/" + getGameConfigParam("rmJsonParticleStyleKey") + ".json";
    this.m_Scene.load.json(key, file);

    // particle config
    key = getGameConfigParam("rmJsonParticleConfigKey");
    file = "config/" + getGameConfigParam("rmJsonParticleConfigKey") + ".json";
    this.m_Scene.load.json(key, file);
  }
  
  /**
   * Load hit area configs
   */
  _loadHitAreaConfig()
  {
    // Load button hit area config
    let key = getGameConfigParam("rmJsonButtonHitAreaConfigKey");
    let file = "config/" + getGameConfigParam("rmJsonButtonHitAreaConfigKey") + ".json";
    this.m_Scene.load.json(key, file);

    // Load cb hit area config
    key = getGameConfigParam("rmJsonCheckBoxHitAreaConfigKey");
    file = "config/" + getGameConfigParam("rmJsonCheckBoxHitAreaConfigKey") + ".json";
    this.m_Scene.load.json(key, file);

    // Load slider hit area config
    key = getGameConfigParam("rmJsonSliderHitAreaConfigKey");
    file = "config/" + getGameConfigParam("rmJsonSliderHitAreaConfigKey") + ".json";
    this.m_Scene.load.json(key, file);
  }

  /**
   * Load 9slice styles anf config
   */
  _load9Slice()
  {
    // Load styles JSON
    let key = getGameConfigParam("rmJson9SliceStyleKey");
    let file = "config/" + getGameConfigParam("rmJson9SliceStyleKey") + ".json";
    this.m_Scene.load.json(key, file);

    // config
    key = getGameConfigParam("rmJson9SliceConfigKey");
    file = "config/" + getGameConfigParam("rmJson9SliceConfigKey") + ".json";
    this.m_Scene.load.json(key, file);
  }

  /**
   * Load data from the loaded json
   * 
   * @param {string} _key      
   */
  _loadData(_key) 
  {
    let json = this.m_Scene.cache.json.get(_key);
    
    // Read each gorup in json
    Object.keys(json).forEach(function (group)
    {
      // Read each key in json
      Object.keys(json[group]).forEach(function (key)
      {
        // Load data
        let value = json[group][key];
        if (group === "atlas")
        {
          this._setPath(this.m_Path + "assets/");
          this.m_Scene.load[group]("_atlas_" + this.m_AtlasKeyID.toString(), value["img"], value["json"]);
          this.m_AtlasKeyID++;
        }
        else if(group == "json")
        {
          this._setPath(this.m_Path + "json/");
          this.m_Scene.load.json(key, value);
        }
        else if(group == "image")
        {
          this._setPath(this.m_Path + "assets/");
          this.m_Scene.load[group](key, value);
        }
        else if(group == "cheats")
        {
          this._setPath(this.m_Path + "assets/");
          if(__DEV_OPT__)
          {
            this.m_Scene.load["atlas"]("_atlas_" + this.m_AtlasKeyID.toString(), value["img"], value["json"]);
            this.m_AtlasKeyID++;
          }  
        }
        else if(group == "audio")
        {
          this._setPath(this.m_Path + "sounds/");
          this._loadAudio(key, value);
        }
        else if(group == "spineAnims")
        {
          this._setPath(this.m_Path + "assets/");
          this._loadSpine(key, value);
        }
        else if(group == "multiatlas")
        {
          this._setPath(this.m_Path + "assets/");
          this.m_Scene.load.multiatlas("_atlas_" + this.m_AtlasKeyID.toString(), value["json"]);
          this.m_AtlasKeyID++;
        }
        this._setPath(this.m_Path);
      }, this);
    }, this);
  }

  /**
   * Load custom fonts
   * @param {[string]} _fontKeys    
   */
  _loadCustomFonts(_fontKeys)
  { 
    // Create path to load the custom fonts
    if(0 != _fontKeys.length)
    {
      // Load cusotm fonts
      for(let i = 0; i < _fontKeys.length; ++i)
      {
        let key = _fontKeys[i];
        let file = "customFonts/" + _fontKeys[i];
        
        this.m_Scene.load.bitmapFont(key, file + ".png", file + ".xml");
      }
    }
  }

  /**
   * Load external ttf fonts
   * 
   * @param {[string]} _fontKeys    
   */
  _loadTTFFonts(_fontKeys) 
  {
    // Font load config
    let WebFontConfig = 
    {
      custom: 
      {
        families: _fontKeys,
        url: [__DATA_PATH__ + "css/fonts.css"]
      },
      timeout: getGameConfigParam("rmTTFLoadTimeOut"), 
      active: function()
      { 
        this.m_FontReady = true; 
      }.bind(this),
      loading: function()
      {
      }.bind(this),
      fontactive: function()
      {
      }.bind(this),
      inactive: function()
      {
        // If the data isn found, send not found message
        logError("Failed to load all fonts");
      }.bind(this),
      fontinactive: function(_obj)
      {
        // If the data isn found, send not found message
        logWarning("Failed to load " + _obj + " font");
      }.bind(this)
    }
  
    WebFontLoader.load(WebFontConfig);
  }

  /**
   * Create a frame name list for animation from button type state key
   * 
   * @param {string} _key
   * @param {string} _resolution
   */
  _getObjTypeStateAnimFramesFromKey(_key, _resolution = null)
  {
    // load obj
    this.setTextureToSprite(this.m_DummySprite, "empty");

    // array names obj
    let currentFrame = 0;
    let frameNameArray = [];

    // search animations
    while(this.m_DummySprite.texture.key != "error")
    {
      let frame = "";
      if(getGameConfigParam("rmAnimDigits") == 1)
      {
        frame = currentFrame;
      }
      else if(getGameConfigParam("rmAnimDigits") == 2)
      {
        frame = (currentFrame < 10 ? "0" + currentFrame : currentFrame);
      }
      else if(getGameConfigParam("rmAnimDigits") == 3)
      {
        if(currentFrame < 10)
        {
          frame = "00" + currentFrame;
        }
        else if(currentFrame < 100)
        {
          frame = "0" + currentFrame;
        }
        else
        {
          frame = currentFrame;
        }
      }
      frame = _key + "_" + frame; 
      
      // if the resolution is nedeed for this...
      if(_resolution != null)
      {
        frame += "_" + _resolution;
      }
      this.setTextureToSprite(this.m_DummySprite, frame);

      // Check if the frame info is valid
      if(this.m_DummySprite.texture.key != "error")
      {
        let frameName = { key : null, frame : null };
        if(this.m_DummySprite.texture.key == frame)
        {
          frameName.key = frame;
          frameName.frame = null;
        }
        else
        {
          frameName.key = this.m_DummySprite.texture.key;
          frameName.frame = frame;
        }
        frameNameArray.push(frameName);
        currentFrame++;
      }
    }
    return frameNameArray;
  }

  /**
   * Callback to activate strings flag on complete load.
   */
  _defaultLangStrComplete()
  {
    let key = getGameConfigParam("rmJsonDefaultLangDataKey");
    this.m_DefaultLangStr = this.m_Scene.cache.json.get(key);
  }

  /**
   * Callback to activate strings flag on complete load.
   */
  _langStrComplete()
  {
    // Save strings
    this.m_LangStr = this.m_Scene.cache.json.get(getGameConfigParam("rmJsonLangDataKey"));

    // load styles
    let key = getGameConfigParam("rmJsonFontStylesKey");
    let file = "config/" + getGameConfigParam("rmJsonFontStylesKey") + ".json";
    let loader = this.m_Scene.load.json(key, file);

    loader.once("filecomplete-json-" + key, this._fontStyleComplete, this);
  }

  /**
   * Callback to activate styles flag on complete load.
   */
  _fontStyleComplete()
  {
    // Save font styles
    this.m_FontStyles = this.m_Scene.cache.json.get(getGameConfigParam("rmJsonFontStylesKey"));

    // load text config
    let key = getGameConfigParam("rmJsonTextConfigKey");
    let file = "config/" + getGameConfigParam("rmJsonTextConfigKey") + ".json";
    let loader = this.m_Scene.load.json(key, file);

    loader.once("filecomplete-json-" + key, this._textConfigComplete, this);
  }

  /**
   * Callback to activate styles flag on complete load.
   */
  _textConfigComplete()
  {
    // Save text config
    this.m_TextConfig = this.m_Scene.cache.json.get(getGameConfigParam("rmJsonTextConfigKey"));
    
    // load text config override
    let key = getGameConfigParam("rmJsonFontStyleOverrideKey");
    let file = "config/" + getGameConfigParam("rmJsonFontStyleOverrideKey") + ".json";
    let loader = this.m_Scene.load.json(key, file);

    loader.once("filecomplete-json-" + key, this._fontStyleOrideComplete, this);
  }

  /**
   * Load the fonts that the game will use
   */
  _fontStyleOrideComplete()
  {
    let stylesOride = this.m_Scene.cache.json.get(getGameConfigParam("rmJsonFontStyleOverrideKey"));
    let fontStylesKeys = Object.keys(this.m_FontStyles);

    // override all styles that need to
    if(stylesOride && stylesOride.hasOwnProperty(getGameConfigParam("language")))
    {
      // obj to work on
      let orideConfig = stylesOride[getGameConfigParam("language")];

      // override all nedded settings in current style
      let fontStylesKeys = Object.keys(this.m_FontStyles);
      for(let i = 0; i < fontStylesKeys.length; i++)
      {
        // style to work on
        let style = this.m_FontStyles[fontStylesKeys[i]];

        // override font family
        if(orideConfig.hasOwnProperty("fontFamily") && 
           orideConfig["fontFamily"].hasOwnProperty(style["config"]["fontFamily"]))
        {
          style["config"]["fontFamily"] = orideConfig["fontFamily"][style["config"]["fontFamily"]];
        }

        // override custom font family
        if(orideConfig.hasOwnProperty("fontCustom") && 
           style["config"]["custom"] && 
           orideConfig["fontCustom"].hasOwnProperty(style["config"]["fontFamily"]))
        {
          style["config"]["fontFamily"] = orideConfig["fontCustom"][style["config"]["fontFamily"]];
        }

        // override per style
        if(orideConfig.hasOwnProperty("style") &&
           orideConfig["style"].hasOwnProperty(fontStylesKeys[i]) && 
           orideConfig["style"][fontStylesKeys[i]].hasOwnProperty("config"))
        {
          let configKeys = Object.keys(orideConfig["style"][fontStylesKeys[i]]["config"]);
          for(let j = 0; j < configKeys.length; j++)
          {
            if(style["config"].hasOwnProperty(configKeys[j]))
            {
              style["config"][configKeys[j]] = orideConfig["style"][fontStylesKeys[i]]["config"][configKeys[j]];
            }
          }
        } 
      }
    }

    for(let i = 0; i < fontStylesKeys.length; i++)
    {
      // style to work on
      let style = this.m_FontStyles[fontStylesKeys[i]];

      // override font family key for current used language (RELEASE ONLY) 
      if(style["config"]["fontFamily"] != getGameConfigParam("defaultFont"))
      {
        style["config"]["fontFamily"] += (__DEV_OPT__ ? "" : "_" + getGameConfigParam("language"));
      }
    }

    // Sort styles that going to be used in the theme and remove the same ones
    let styles = [];
    let stylesConfig = objectValues(this.m_TextConfig);
    for (let i = 0; i < stylesConfig.length; i++) 
    {
      let index = styles.indexOf(stylesConfig[i]);
      if (index <= -1) 
      {
        styles.push(stylesConfig[i]);
      }
    }
  
    // Look for custom and ttf fonts that going to be used in the theme
    let ttfStylesArray = [];
    let customStylesArray = [];
    for (let i = 0; i < styles.length; ++i) 
    {
      if(!this.m_FontStyles.hasOwnProperty(styles[i]) || 
         !this.m_FontStyles[styles[i]].hasOwnProperty("config"))
      {
        logWarning("Style: " + styles[i] + "do not have a definition");  

        continue;
      }

      let config = this.m_FontStyles[styles[i]]["config"];
      if(config["custom"])
      {
        let index = customStylesArray.indexOf(config["fontFamily"]);
        if (index <= -1) 
        {
          customStylesArray.push(config["fontFamily"]);
        }
      }
      else
      {
        let index = ttfStylesArray.indexOf(config["fontFamily"]);
        if (index <= -1) 
        {
          ttfStylesArray.push(config["fontFamily"]);
        }
      }
    }
    
    // Load fonts
    this._loadCustomFonts(customStylesArray);
    this._loadTTFFonts(ttfStylesArray);
  }

  /**
   * Sets initial config data overriding the default one based by selected theme
   */
  _overrideGameConfig()
  {
    // Get config json
    let overrideConfig = this.m_Scene.cache.json.get(__CONFIG_OVERRIDE__);
    let keyList = Object.keys(overrideConfig);			

    // Create objects according to the info
    for(let i = 0; i < keyList.length; i++)
    {
      if(stGameConfig[keyList[i]] == null || stGameConfig[keyList[i]] == undefined)
      {
        logWarning("Override config key: --" + keyList[i] + "-- doesn't exist, creating now");
      }
      stGameConfig[keyList[i]] = overrideConfig[keyList[i]];
    }

    // set debuguer options
    stGameConfig.debugLogs = stGameConfig.debugLogs && __DEV_OPT__;
    stGameConfig.debugWarningLogs = stGameConfig.debugWarningLogs && __DEV_OPT__;
    stGameConfig.debugErrorLogs = stGameConfig.debugErrorLogs && __DEV_OPT__;
    stGameConfig.debugLocalServerLogs = stGameConfig.debugLocalServerLogs && __DEV_OPT__;
    stGameConfig.debugSound = stGameConfig.debugSound && __DEV_OPT__;
    stGameConfig.debugInteractive = stGameConfig.debugInteractive && __DEV_OPT__;
    stGameConfig.debugText = stGameConfig.debugText && __DEV_OPT__;
    stGameConfig.debug9Slice = stGameConfig.debug9Slice && __DEV_OPT__;
    stGameConfig.debugUI = stGameConfig.debugUI && __DEV_OPT__;
    stGameConfig.debugFPS = stGameConfig.debugFPS && __DEV_OPT__;
    stGameConfig.debugSpine = stGameConfig.debugSpine && __DEV_OPT__;
    stGameConfig.debugSpinePerformance = stGameConfig.debugSpinePerformance && __DEV_OPT__;
    stGameConfig.debugParticle = stGameConfig.debugParticle && __DEV_OPT__;
    
    // update CSS (ONLY IN RELEASE)
    this._setThemeCSS();
  }

  /**
   * Loads audio resources
   * 
   * @param {String} _Channel -JSON file
   * @param {JSON} _json -JSON file
   */
  _loadAudio(_Channel, _json)
  {
    // Iterate through channel keys (audios)
    let sounds = Object.keys(_json);

    // current channel database
    let channelData = null;

    // Search for existing channel
    for(let j = 0; j < this.m_Channels.length; j++)
    {
      if(this.m_Channels[j]._channel == _Channel)
      {
        channelData = this.m_Channels[j];
      }
    }
    if(!channelData)
    {
      channelData = { _channel : _Channel, _sounds: [] };
      this.m_Channels.push(channelData);
    }

    for(let j = 0; j < sounds.length; ++j)
    {
      for(let k = 0; k < channelData._sounds.length; k++)
      {
        if(channelData._sounds[k] == sounds[j])
        {
          return;
        }
      }

      // Create path
      let file = _json[sounds[j]];

      // Load audio
      this.m_Scene.load.audio({ key: sounds[j], url: [file + ".ogg", file + ".m4a", file + ".mp3"]});

      // push sound key in database
      channelData._sounds.push(sounds[j]);
    }
  }

  /**
   * Loads spine resources
   * 
   * @param {String} _Anim -JSON file
   * @param {JSON} _json -JSON file
   */
  _loadSpine(_Anim, _json)
  {
    let loader = this.m_Scene.load.spine(_Anim, _json["json"], _json["atlas"]);
    loader.on('complete', function()
    {
      if(window.stResMngr.spineDataReady(_Anim))
      {
        return;
      }

      let spineObj = this.m_Scene.make.spine({ key: _Anim });
      this.m_SpineObj.push({ _key : _Anim, _obj : spineObj });
      this.m_SpineAnimKeys = this.m_SpineAnimKeys.concat(spineObj.getAnimationList());
    }, this);
  }

  /**
   * Checks if the file can try reloading
   * 
   * @param {object} _fileData 
   */
  _addToRetryList(_fileData)
  {
    // If the list is empty
    if(this.m_RetryList.length == 0)
    {
      _fileData.attemps = 1;
      this.m_RetryList.push(_fileData);
      return true;
    }

    // Try to find the file in the list
    for(let i = 0; i < this.m_RetryList.length; ++i)
    {
      if(_fileData.key == this.m_RetryList[i].key &&
         _fileData.type == this.m_RetryList[i].type)
      {
        if(this.m_RetryList[i].attemps < getGameConfigParam("rmAssetMaxLoadAttemps"))
        {
          this.m_RetryList[i].attemps += 1;
          return true; 
        }
        else
        { 
          return false;
        }
      }
    }

    // If is not in the list, we add it with its first attempt
    _fileData.attemps = 1;
    this.m_RetryList.push(_fileData);
    return true;
  }

  /**
   * Set the theme css file (only for release build). This allow to use the deflated ttf font
   * for each language available in the theme
   */
  _setThemeCSS()
  {
    // Load deflated font css
    let fontStyles = document.createElement('link');
    fontStyles.rel = 'stylesheet';
    fontStyles.type = 'text/css';
    fontStyles.href = __DATA_PATH__ + "css/fonts.css";

    document.getElementsByTagName('head')[0].appendChild(fontStyles);
  }
}
 