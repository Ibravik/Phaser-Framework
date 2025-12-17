
import Phaser from "phaser";
import stSprite from "../core/stSprite";
import stText from "../core/stText";
import stTextInput from "../core/stTextInput";
import stGroup from "../core/stGroup";
import stButton from "../core/stButton";
import stSlider from "../core/stSlider";
import stCheckbox from "../core/stCheckbox";
import stParticleSystem from "../core/stParticleSystem";
import st9Slice from "../core/st9Slice";
import { getGameConfigParam } from "../utilities/stUtilities";
import { logError, logWarning } from "../utilities/stUtilities";

/**
 * @classdesc
 * This is a base class to show a new UI or a different one. All the UI derived 
 * from this base class
 *  
 * @class stUI
 */
export default class extends Phaser.GameObjects.Container 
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
     * Save the ui json file according to the given key
     *
     * @name m_JsonSettings
     * @type {JSON}
     */
    this.m_JsonSettings = null;

    /**
     * Save the own ui config
     *
     * @name m_JsonConfig
     * @type {JSON}
     */
    this.m_JsonConfig = null;
    
    /**
     * Save the ui key
     *
     * @name m_Key
     * @type {String}
     */
    this.m_Key = _UIKey;

    /**
     * Save the scene key
     *
     * @name m_SceneKey
     * @type {String}
     */
    this.m_SceneKey = null;

    /**
     * Dark mask. Used to opaque all behind UI
     *
     * @name m_DarkMask
     * @type {Phaser.GameObjects.Sprite}
     */
    this.m_DarkMask = null;

    /**
     * UI container for all exept dark mask
     *
     * @name m_Container
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Container = null;

    /**
     * true if the ui is active
     *
     * @name m_ActiveFlag
     * @type {Boolean}
     */
    this.m_ActiveFlag = false;

    /**
     * true if the ui have a resize event
     *
     * @name m_ResizeFlag
     * @type {Boolean}
     */
    this.m_ResizeFlag = false;

    /**
     * Number of objects in UI
     *
     * @name m_ObjCounter
     * @type {Number}
     */
    this.m_ObjCounter = 0;

    /**
     * UI Group list
     *
     * @name m_GroupList
     * @type {Array}
     */
    this.m_GroupList = [];

    /**
     * UI sprite list
     *
     * @name m_SpriteList
     * @type {Array}
     */
    this.m_SpriteList = [];

    /**
     * UI text list
     *
     * @name m_TextList
     * @type {Array}
     */
    this.m_TextList = [];

    /**
     * UI text input list
     *
     * @name m_TextInputList
     * @type {Array}
     */
    this.m_TextInputList = [];

    /**
     * UI button list
     *
     * @name m_ButtonList
     * @type {Array}
     */
    this.m_ButtonList = [];

    /**
     * UI Check box list
     *
     * @name m_CheckBoxList
     * @type {Array}
     */
    this.m_CheckBoxList = [];

    /**
     * UI Slider list
     *
     * @name m_SliderList
     * @type {Array}
     */
    this.m_SliderList = [];

    /**
     * UI Particle list
     *
     * @name m_ParticleList
     * @type {Array}
     */
    this.m_ParticleList = [];

    /**
     * UI 9slice list
     *
     * @name m_9SliceList
     * @type {Array}
     */
    this.m_9SliceList = [];

    /**
     * Hit area config
     * 
     * @name m_HitGeom
     * @type {Object}
     */
    this.m_HitGeom = null;

    /**
     * Enable flag
     *
     * @name m_EnableFlag
     * @type {boolean}
     */
    this.m_EnableFlag = false;

    /**
     * dynamic obj list
     *
     * @name m_DynamicArray
     * @type {Array}
     */
    this.m_DynamicArray = [];
  }

  /************************************************************************/
	/* Public class fn                                                      */
	/************************************************************************/
  /**
   * UI init
	 * 
   * @param {String} _SceneKey

   */
  init(_SceneKey)
  {
    // Save the scene key
    this.m_SceneKey = _SceneKey;

		// Init the dark mask for UI
		this._initDarkMask();
		
		// Get the settings json file
    this._assignUIJson();
    
    // Create group list
    this._initGroup();

		// Create sprite list
		this._initSprite();

		// Create button list
		this._initButton();

		// Create Check box list
		this._initCheckBox();
		
		// Create sliders list
		this._initSlider();

    // Create text list
    this._initText();

    // Create text input list
    this._initTextInput();

    // Create 9slice list
    this._init9Slice();

    // Create particle list
    this._initParticle();

    // Init flag settings
    this.visible = false;

    // set active
    this._setActiveFlag();

    if(getGameConfigParam("debugUI"))
    {
      this.bindOnPressedDarkMask(function()
      {
        logWarning("debugUI On, click hanbled by: " + this.m_Key + " UI background");
      }.bind(this), false);
    }
  }

  /**
   * UI update
   */
  update()
  {
    // Update visibility
    this.visible = window.stGameCtr.getUIActive(this.m_Key);  

    // update active status
    if(this.visible != this.m_ActiveFlag)
    {
      this._setActiveFlag();
    }

    // set active if visible is diferent
    if(!this.visible)
    {
      this.m_Container.alpha = 0;
    }
    else
    {
      if(this.m_ResizeFlag)
      {
        this.resize();
      }
      this.m_Container.alpha = 1;
    }
  }

  /**
   * resize the UI
   */
  resize()
  {
    if(getGameConfigParam("debugUI"))
    {
      logWarning("debugUI On, Resize in: " + this.m_Key + " " + this.m_SceneKey);
    }
    this.m_ResizeFlag = false;

    // assign 9slice settings
    this._updateGameObjListSettings("9slice", this.m_9SliceList);

    // This reset a setting in the rasterizer, please change it RUBEN!!!!
    window.stGame.renderer.gl.pixelStorei(window.stGame.renderer.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    
    // assign group settings
    this._updateGameObjListSettings("group", this.m_GroupList);
    
		// assign sprite settings
		this._updateGameObjListSettings("sprite", this.m_SpriteList);
 
		// assign text settings
    this._updateGameObjListSettings("text", this.m_TextList);
    
    // assign text input settings
		this._updateGameObjListSettings("textInput", this.m_TextInputList);
		
		// assign button settings
		this._updateGameObjListSettings("button", this.m_ButtonList);

		// assign checkBox settings
		this._updateGameObjListSettings("checkBox", this.m_CheckBoxList);

		// assign slider settings
    this._updateGameObjListSettings("slider", this.m_SliderList);
    
    // assign particle settings
    this._updateGameObjListSettings("particle", this.m_ParticleList);

    // sorting elements
    this._sort();
    
    // update dark mask settings
    this.m_DarkMask.setDisplaySize(window.stResMngr.m_ResObj._Width, 
                                   window.stResMngr.m_ResObj._Height);

    // update ui hit area
    this._setHitArea();
  }

  /**
   * Return the group game container by key
	 * 
	 * @param {String} _objectKey
   */
  getGroup(_objectKey)
  {
		for(let i = 0; i < this.m_GroupList.length; i++)
		{
			if(this.m_GroupList[i].m_ObjKey == _objectKey)
			{
				return this.m_GroupList[i];
			}
    }
    
    // return dummy and send error message
    logError("Group ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_GroupDummy;
    }

		return null;
	}

	/**
   * Return the sprite game object by key
	 * 
	 * @param {String} _objectKey
   */
  getSpriteObj(_objectKey)
  {
		for(let i = 0; i < this.m_SpriteList.length; i++)
		{
			if(this.m_SpriteList[i].m_ObjKey == _objectKey)
			{
				return this.m_SpriteList[i];
			}
    }
    
    // return dummy and send error message
    logError("Sprite ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_SpriteDummy;
    }

		return null;
	}

	/**
   * Return the text game object by key
	 * 
	 * @param {String} _objectKey
   */
  getTextObj(_objectKey)
  {
		for(let i = 0; i < this.m_TextList.length; i++)
		{
			if(this.m_TextList[i].m_ObjKey == _objectKey)
			{
				return this.m_TextList[i];
			}
		}

		// return dummy and send error message
    logError("Text ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_TextDummy;
    }

		return null;
  }
  
  /**
   * Return the text input game object by key
	 * 
	 * @param {String} _objectKey
   */
  getTextInputObj(_objectKey)
  {
		for(let i = 0; i < this.m_TextInputList.length; i++)
		{
			if(this.m_TextInputList[i].m_ObjKey == _objectKey)
			{
				return this.m_TextInputList[i];
			}
		}

		// return dummy and send error message
    logError("Text input ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_TextInputDummy;
    }

		return null;
	}

	/**
   * Return the button game object by key
	 * 
	 * @param {String} _objectKey
   */
  getButtonObj(_objectKey)
  {
		for(let i = 0; i < this.m_ButtonList.length; i++)
		{
			if(this.m_ButtonList[i].m_ObjKey == _objectKey)
			{
				return this.m_ButtonList[i];
			}
		}

		// return dummy and send error message
    logError("Button ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_ButtonDummy;
    }

		return null;
	}

	/**
   * Return the check box game object by key
	 * 
	 * @param {String} _objectKey
   */
  getCheckBoxObj(_objectKey)
  {
		for(let i = 0; i < this.m_CheckBoxList.length; i++)
		{
			if(this.m_CheckBoxList[i].m_ObjKey == _objectKey)
			{
				return this.m_CheckBoxList[i];
			}
		}

		// return dummy and send error message
    logError("Check Box ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_CheckBoxDummy;
    }

		return null;
	}

	/**
   * Return the slider game object by key
	 * 
	 * @param {String} _objectKey
   */
  getSliderObj(_objectKey)
  {
		for(let i = 0; i < this.m_SliderList.length; i++)
		{
			if(this.m_SliderList[i].m_ObjKey == _objectKey)
			{
				return this.m_SliderList[i];
			}
		}

		// return dummy and send error message
    logError("Slider ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_SliderDummy;
    }

		return null;
  }
  
  /**
   * Return the area requested from the current UI
   * 
   * @param {String} _areaKey -Area key requested             
   */
  getAreaObj(_areaKey) 
  {
    if(this.m_JsonSettings == null)
		{
			logError(this.m_Key + " UI json tag not found");
			return;
    }
    
    if(this.m_JsonSettings["area"].hasOwnProperty(_areaKey))
    {
      if(this.m_JsonSettings["area"][_areaKey].hasOwnProperty(window.stResMngr.m_Res))
      {
        return this.m_JsonSettings["area"][_areaKey][window.stResMngr.m_Res];
      }
    }
    else
    {
      logError("Area ID: " + _areaKey + " not found");
      if(getGameConfigParam("debugUI"))
      {
        return { layer : 0, width : 0, height : 0, visible : false, y : 0, x : 0 };
      }
    }
    return null;
  }

  /**
   * Return the particle game object by key
	 * 
	 * @param {String} _objectKey
   */
  getParticleObj(_objectKey)
  {
		for(let i = 0; i < this.m_ParticleList.length; i++)
		{
			if(this.m_ParticleList[i].m_ObjKey == _objectKey)
			{
				return this.m_ParticleList[i];
			}
		}

		// return dummy and send error message
    logError("Particle ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_ParticleDummy;
    }

		return null;
  }

  /**
   * Return the 9slice game object by key
	 * 
	 * @param {String} _objectKey
   */
  get9SliceObj(_objectKey)
  {
		for(let i = 0; i < this.m_9SliceList.length; i++)
		{
			if(this.m_9SliceList[i].m_ObjKey == _objectKey)
			{
				return this.m_9SliceList[i];
			}
		}

		// return dummy and send error message
    logError("9Slice ID: " + _objectKey + " not found");

    if(getGameConfigParam("debugUI"))
    {
      return this.m_9SliceDummy;
    }

		return null;
  }

  /**
   * Function to bind new logic to pressed idle event
   * 
   * @param {Function} _Callback
   * @param {Boolean} _Once
   */
  bindOnPressedDarkMask(_Callback, _Once = false)
  {
    if(_Once)
    {
      this.once("pointerdown", _Callback);
    }
    else
    {
      this.on("pointerdown", _Callback);
    } 
  }

  /**
   * Return the config json param if exist
	 * 
   * @param {String} _ParamKey
   */
  getParam(_ParamKey)
  {
    if(getGameConfigParam("debugUI"))
    {
      let param = this.m_JsonConfig[_ParamKey];
      if(param == null || param == undefined)
      {
        logWarning(this.m_Key + " UI, Param : " + _ParamKey + " not found");
        return null;
      }
      return param;
    }
    else
    {
      return this.m_JsonConfig[_ParamKey];
    }
  }

  /**
   * Enable/disable the current UI background listeners
   * 
   * @param {boolean} _Switch
   */
  setBgEnable(_Switch)
  {
    if(this.m_EnableFlag == _Switch)
    {
      return;
    }

    this.m_EnableFlag = _Switch;
    if(this.input)
    {
      if(this.m_EnableFlag)
      {
        this.setInteractive();
      }
      else
      {
        this.disableInteractive();
      }
    }
  }

  /**
   * Enable the resize event in the next frame for this UI
   * 
   * @param {boolean} _resizeFlag
   */
  setResizeFlag(_resizeFlag)
  {
    this.m_ResizeFlag = _resizeFlag;
  }

  /**
   * Add the object to the dynamic object array. This allow the UI to manage 
   * the update/render of the object.
   * 
   * @param {Object} _dynamicObject
   */
  addToDynamicArray(_dynamicObject)
  {
    this.m_DynamicArray.push(_dynamicObject);
  }

  /**
   * Remove the object to the dynamic object array. This remove the object from the list.
   * EYE: This will erase all the references that are the same as the one that you enter
   * in param.
   * 
   * @param {Object} _dynamicObject
   */
  removeFromDynamicArray(_dynamicObject)
  {
    this.m_DynamicArray = this.m_DynamicArray.filter(function(_obj)
    { 
      return _obj !== _dynamicObject; 
    });
  }

  /**
   * Clean the array to the ashes by The ñiño.
   */
  cleanDynamicArray()
  {
    this.m_DynamicArray = [];
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Sets this UI as interactive and creates it"s custom hit area
   */
  _setHitArea()
  {
    // set the config inputs
    if(this.input == null)
    {
      this.m_HitGeom = new Phaser.Geom.Rectangle(0, 0,
                                                 window.stResMngr.m_ResObj._Width, 
                                                 window.stResMngr.m_ResObj._Height);
    }
    else
    {
      this.input.hitArea.setTo(0, 0, 
                               window.stResMngr.m_ResObj._Width, 
                               window.stResMngr.m_ResObj._Height);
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
   * Assing the json file to the UI. if the json with settings have not found, 
	 * then return and send an error message
   */
  _assignUIJson()
  {
		// Find settings json
		this.m_JsonSettings = window.stResMngr.getJsonUISettingFile(this.m_Key);
    if(this.m_JsonSettings == null)
		{
			logError(this.m_Key + " UI json tag not found");
			return;
		}

    // Find config json
    this.m_JsonConfig = window.stResMngr.getJsonUIConfigFile(this.m_Key);
    
		// Assing depht
    this.setDepth(window.stResMngr.getUIDepth(this.m_SceneKey, this.m_Key));
	}

	/**
   * return a object list by given obj key type
	 * 
	 *  @param {String} _ObjType
   */
  _createGameObjectList(_ObjType)
  {
		if(this.m_JsonSettings == null)
		{
			logError(this.m_Key + " UI json tag not found");
			return [];
		}

		// return array obj
  	let objList = [];
    
	  // Get config json
		if(this.m_JsonSettings.hasOwnProperty(_ObjType))
		{
			// Get all info 
      let keyList = Object.keys(this.m_JsonSettings[_ObjType]);

			// Create objects according to the info
			for(let i = 0; i < keyList.length; i++)
			{
				let newObj = null;

        // Select the obj type
        if(_ObjType == "group")
				{
          newObj = new stGroup(this.m_Scene);
				}
				else if(_ObjType == "sprite")
				{
					newObj = new stSprite(this.m_Scene);
				}
				else if(_ObjType == "text")
				{
					newObj = new stText(this.m_Scene);
        }
        else if(_ObjType == "textInput")
				{
					newObj = new stTextInput(this.m_Scene);
				}
				else if(_ObjType == "button")
				{
					newObj = new stButton(this.m_Scene);
				}
				else if(_ObjType == "checkBox")
				{
					newObj = new stCheckbox(this.m_Scene);
				}
				else if(_ObjType == "slider")
				{ 
          newObj = new stSlider(this.m_Scene);
        }
        else if(_ObjType == "particle")
				{ 
          newObj = new stParticleSystem(this.m_Scene);
        }
        else if(_ObjType == "9slice")
				{ 
          newObj = new st9Slice(this.m_Scene);
        }
        newObj.init(keyList[i], this.m_Key);

        // Add to UI container
        this.m_Container.add(newObj);

				// fill the list
				objList.push(newObj);
			}
		} 

    // Finish
    return objList;
	}

	/**
   * update the info from current resolution in given UI object list for UI base class
   * 
   * @param {String} _ObjType
   * @param {Array} _ObjList
   */
  _updateGameObjListSettings(_ObjType, _ObjList)
  {
		if(this.m_JsonSettings == null)
		{
			logError(this.m_Key + " UI json tag not found");
			return;
    }
    
    // If not res is set we can"t look for setting
    let _res = window.stResMngr.m_Res;
    if(null == _res)
    {
      return;
    }

    // Create objects according to the info
    for(let i = 0; i < _ObjList.length; i++)
    {
      // If current obj and key don"t exist, continue with the next one
      if(null == _ObjList[i] && null == _ObjList[i].m_ObjKey)
      {
        continue;
      }

      // Current obj to move
      let _key = _ObjList[i].m_ObjKey;
      let _obj = _ObjList[i];
      let _settings = null;
      let _groupID = null;

      // 1*- security pass
      if(!this.m_JsonSettings.hasOwnProperty(_ObjType) ||
         !this.m_JsonSettings[_ObjType].hasOwnProperty(_key) || 
         (_ObjType != "group" && !this.m_JsonSettings[_ObjType][_key].hasOwnProperty(_res)))
      {
        if(_ObjType == "sprite")
        {
          _obj.visible = false;
        }
        
        continue;
      }
      else
      {
        if(_ObjType == "sprite")
        {
          _obj.visible = true;
        }
      }

      // Find if the object have a owner group
      if(_ObjType == "group")
      {
        // Take settings
        _settings = this.m_JsonSettings[_ObjType][_key];

        // Take group ID
        if(this.m_JsonSettings[_ObjType][_key].hasOwnProperty("groupOwner"))
        {
          _groupID = this.m_JsonSettings[_ObjType][_key]["groupOwner"];
        }
      }
      else
      {
        // Take settings
        _settings = this.m_JsonSettings[_ObjType][_key][_res];

        // Take group ID
        if(this.m_JsonSettings[_ObjType][_key][_res].hasOwnProperty("groupOwner"))
        {
          _groupID = this.m_JsonSettings[_ObjType][_key][_res]["groupOwner"];
        }
      }

      // set obj settings
      _obj.setDepth(_settings["layer"] + 1);			
      _obj.setSettings(_settings);

      // Find if the object have a owner group
      if(_groupID != null && _groupID != "" )
      {
        this.getGroup(_groupID).add(_obj); 
      }
      else
      {
        this.m_Container.add(_obj);
      }
    }
  }

	/**
   * Init UI dark mask behind it
   */
  _initDarkMask()
  {
    // Create the reel Mask
    this.m_DarkMask = this.m_Scene.make.sprite();
    this.add(this.m_DarkMask);
    window.stResMngr.setTextureToSprite(this.m_DarkMask, "black");
    this.m_DarkMask.setAlpha(window.stResMngr.getUIMaskAlpha(this.m_Key));
    this.m_DarkMask.setOrigin(0, 0);

    // Init UI container
    this.m_Container = this.m_Scene.make.container();
    this.m_Container.alpha = 0;
    this.add(this.m_Container);
    
    this.m_ObjCounter = 1; 
	}
  
  /**
   * Create group list
   */
	_initGroup()
	{
    // debug dummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_GroupDummy = new stGroup(this.m_Scene);
      this.m_GroupDummy.visible = false;
    }

		// Create obj list
    this.m_GroupList = this._createGameObjectList("group");
    this.m_ObjCounter += this.m_GroupList.length; 
  }
  
	/**
   * Create sprite list
   */
	_initSprite()
	{
    // debug dummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_SpriteDummy = new stSprite(this.m_Scene);
      this.m_SpriteDummy.visible = false;
    }

		// Create obj list
    this.m_SpriteList = this._createGameObjectList("sprite");
    this.m_ObjCounter += this.m_SpriteList.length; 
	}

	/**
   * Create button list
   */
	_initButton()
	{
    // debug dummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_ButtonDummy = new stButton(this.m_Scene);
      this.m_ButtonDummy.visible = false;
    }

		// Create obj list
    this.m_ButtonList = this._createGameObjectList("button");
    this.m_ObjCounter += this.m_ButtonList.length; 
	}

	/**
   * Create Check box list
   */
	_initCheckBox()
	{
    // debug dummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_CheckBoxDummy = new stCheckbox(this.m_Scene);
      this.m_CheckBoxDummy.visible = false;
    }

		// Create obj list
    this.m_CheckBoxList = this._createGameObjectList("checkBox");
    this.m_ObjCounter += this.m_CheckBoxList.length; 
	}
		
	/**
   * Create sliders list
   */
	_initSlider()
	{
    // debug dummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_SliderDummy = new stSlider(this.m_Scene);
      this.m_SliderDummy.visible = false;
    }

    // Create obj list
    this.m_SliderList = this._createGameObjectList("slider");
    this.m_ObjCounter += this.m_SliderList.length; 
	}

	/**
   * Create text list
   */
	_initText()
	{
    // debug dummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_TextDummy = new stText(this.m_Scene);
      this.m_TextDummy.visible = false;
    }

		// Create obj list
    this.m_TextList = this._createGameObjectList("text");
    this.m_ObjCounter += this.m_TextList.length; 
  }

  /**
   * Create text input list
   */
	_initTextInput()
	{
    // debug dummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_TextInputDummy = new stTextInput(this.m_Scene);
      this.m_TextInputDummy.visible = false;
    }

		// Create obj list
    this.m_TextInputList = this._createGameObjectList("textInput");
    this.m_ObjCounter += this.m_TextInputList.length; 
  }
  
  /**
   * Create particle list
   */
	_initParticle()
	{
    // debug dummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_ParticleDummy = new stParticleSystem(this.m_Scene);
      this.m_ParticleDummy.visible = false;
    }

    // Create obj list
    this.m_ParticleList = this._createGameObjectList("particle");
    this.m_ObjCounter += this.m_ParticleList.length;
  }
  
  /**
   * Create 9Slice list
   */
  _init9Slice()
  {
    // debug ddummy
    if(getGameConfigParam("debugUI"))
    {
      this.m_9SliceDummy = new st9Slice(this.m_Scene);
      this.m_9SliceDummy.visible = false;
    }

    // Create obj list
    this.m_9SliceList = this._createGameObjectList("9slice");
    this.m_ObjCounter += this.m_9SliceList.length;
  }

	/**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
	}

  /**
   * Sort all elements in UI
   */
  _sort()
  {
    // sort all group
    for(let i = 0; i < this.m_GroupList.length; i++)
    {
      this.m_GroupList[i].sort("depth");
    }

    // Sort draw order in UI
    this.m_Container.sort("depth");
  }

  /**
   * Set active flag to all ui elements
   */
  _setActiveFlag()
  {
    this.m_ActiveFlag = this.visible;
   
    // current ui
    this.setActive(this.m_ActiveFlag);

    // Button
    for(let i = 0; i < this.m_ButtonList.length; i++)
    {
      this.m_ButtonList[i].setActive(this.m_ActiveFlag);
    } 

    // Check box
    for(let i = 0; i < this.m_CheckBoxList.length; i++)
    {
      this.m_CheckBoxList[i].setActive(this.m_ActiveFlag);
    } 

    // slider
    for(let i = 0; i < this.m_SliderList.length; i++)
    {
      this.m_SliderList[i].setActive(this.m_ActiveFlag);
    } 

    // sprite
    for(let i = 0; i < this.m_SpriteList.length; i++)
    {
      this.m_SpriteList[i].setActive(this.m_ActiveFlag);
    } 

    // text input
    for(let i = 0; i < this.m_TextInputList.length; i++)
    {
      this.m_TextInputList[i].setActive(this.m_ActiveFlag);
    } 

    // text 
    for(let i = 0; i < this.m_TextList.length; i++)
    {
      this.m_TextList[i].setActive(this.m_ActiveFlag);
    } 

    // text 
    for(let i = 0; i < this.m_TextList.length; i++)
    {
      this.m_TextList[i].setActive(this.m_ActiveFlag);
    } 

    // group 
    for(let i = 0; i < this.m_GroupList.length; i++)
    {
      this.m_GroupList[i].setActive(this.m_ActiveFlag);
    } 

    // particle 
    for(let i = 0; i < this.m_ParticleList.length; i++)
    {
      this.m_ParticleList[i].setActive(this.m_ActiveFlag);
    } 

    // 9slice 
    for(let i = 0; i < this.m_9SliceList.length; i++)
    {
      this.m_9SliceList[i].setActive(this.m_ActiveFlag);
    } 

    // current dynamic obj list 
    for(let i = 0; i < this.m_DynamicArray.length; i++)
    {
      this.m_DynamicArray[i].setActive(this.m_ActiveFlag);
    } 
  }
}
