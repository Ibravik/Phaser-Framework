
import Phaser from "phaser";
import stParticleEmitter from "../system/stParticleEmitter";
import { getGameConfigParam, isiPad, logWarning } from "../utilities/stUtilities";

/**
 * @classdesc
 * This handle the particle emitter created by UI
 *
 * @class stParticleSystem
 */
export default class extends Phaser.GameObjects.Container
{
  /**
   * Constructor.
   *
   * @param {Phaser.Scene} _Scene 
   */
  constructor(_Scene)
  {
    /**
     * Default class constructor
     */
    super(_Scene);
    _Scene.add.existing(this);

    /**
     * Scene reference
     * 
     * @name m_Scene
     * @type {Phaser.Scene}
     */
    this.m_Scene = _Scene;

    /**
     * key of UI objject owner
     *
     * @name m_UIKey
     * @type {string}
     */
    this.m_UIKey = null;

    /**
     * Obj settings
     * 
     * @name m_Settings
     * @type {Object}
     */
    this.m_Settings = null;

    /**
     * Particle manager
     * 
     * @name m_System
     * @type {Phaser.GameObjects.Particles}
     */
    this.m_System = null;

    /**
     * Particle style
     * 
     * @name m_Style
     * @type {object}
     */
    this.m_Style = null;

    /**
     * Object key assigned by UI
     *
     * @name m_ObjKey
     * @type {string}
     */
    this.m_ObjKey = null;

    /**
     * system active flag
     * 
     * @name m_ActiveFlag
     * @type {Boolean}
     */
    this.m_ActiveFlag = false;
    
    /**
     * Particle json config
     * 
     * @name m_Config
     * @type {Boolean}
     */
    this.m_Config = null;
  }

  /************************************************************************/
	/* Public class fn                                                      */
  /************************************************************************/
 /**
   * Initializes the text
   * 
   * @param {string} _ObjKey
   * @param {string} _UIKey
   */
  init(_ObjKey, _UIKey)
  {
    // Assign object key
    this.m_ObjKey = _ObjKey;

    // Assign the ui key
    this.m_UIKey = _UIKey;
    
    // Set style
    this.m_Style = window.stResMngr.getParticleStyleByParticleID(this.m_ObjKey);
  }

  /**
   * Sets system configuration
   * 
   * @param {JSON} _Settings 
   */
  setSettings(_Settings)
  {
    // Save settings
    this.m_Settings = _Settings;

    // Place particle
    this.setPosition(this.m_Settings["x"], this.m_Settings["y"]);

    // prepare config for emitter
    this._initEmitter();
  }
  
  /**
   * Starts emitter
   */
  start()
  {
    if(!this.m_System)
    {
      this._initEmitter();
    }

    if(this.m_System && !this.m_ActiveFlag)
    {
      this.add(this.m_System);

      this.m_ActiveFlag = true;
      if(this.m_Config.frequency >= 0)
      {
        this.getEmitter().start();
      }
      else
      {
        this.getEmitter().explode();
      }
    }
  }

  /**
   * Stops emitter
   */
  stop()
  {
    if(this.m_System)
    {
      this.remove(this.m_System);

      this.m_Scene.children.remove(this.m_System);
      this.m_ActiveFlag = false;
      this.getEmitter().stop();
      this.getEmitter().killAll();
    }
  }

  /**
   * Returns emitter
   */
  getEmitter()
  {
    if(this.m_System)
    {
      return this.m_System.emitters.first;
    }
    else
    {
      return null;
    }
  }

  /**
   * Set new style from jscon config
   * 
   * @param {JSON} _Style
   */
  setStyleFromJson(_Style)
  {
    if(this.m_Style != _Style)
    {
      // Set new style
      this.m_Style = _Style;
      
      // update emitter
      this._initEmitter();
    }
  }

  /**
   * Kill current system
   */
  killSystem()
  {
    this.remove(this.m_System, true);
    this.m_System = null;
    this.m_Style = null;
    this.m_Config = null;
  }

  /**
   * Set active to the current int obj
   * 
   * @param {boolean} _Active 
   */
  setActive(_Active)
  {
    super.setActive(_Active);
    
    this.stop();
  }  

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Creates emitter
   */
  _initEmitter()
  {
    // get config 
    this.m_Config = this.m_Style["config"];
    if(this.m_Config.hasOwnProperty(window.stResMngr.m_Res))
    {
      this.m_Config = this.m_Config[window.stResMngr.m_Res];
    }

    // set default blend mode in ipad
    if(isiPad())
    {
      this.m_Config["blendMode"] = 0;
    }

    // set zones
    this._setParticleStyleGeom(this.m_Config);
      
    // assign scale 
    this.setScale(this.m_Style["scaleX"], this.m_Style["scaleY"]);

    // assign texture
    let key = null;
    let info = window.stResMngr.getTextureInfo(this.m_Style["key"] + "_00");
    if(info)
    {
      key = info.key;
    }
    else
    {
      info = window.stResMngr.getTextureInfo(this.m_Style["key"]);
      if(info)
      {
        key = info.key;
      }
    }
    if(!key && getGameConfigParam("debugParticle"))
    {
      logWarning("Particle : " + this.m_ObjKey + "\nUI : " + this.m_UIKey + 
                 "\nKey : " +  this.m_Style["key"] + "\n--Asset source not found--");
    }

    // assign anim
    let anim = this.m_Scene.anims.get(this.m_Style["key"]);
    if(!anim && getGameConfigParam("debugParticle"))
    {
      logWarning("Particle : " + this.m_ObjKey + "\nUI : " + this.m_UIKey + 
                 "\nKey : " +  this.m_Style["key"] + "\n--Frame source not found--");
    }

    // exit if the source is incomplete
    if(!key || !anim)
    {
      return;
    }
  
    // create phaser manager
    if(this.m_Key != key)
    {
      this.remove(this.m_System, true);
      this.m_System = null;
    }

    // create phaser manager
    if(this.m_System == null)
    {
      this.m_System = this.m_Scene.make.particles();
      this.m_Scene = this.m_Scene;
      this.m_Style = this.m_Style;
      this.m_Config = this.m_Config;
      this.m_Anim = anim;    
      this.m_Key = key; 
      this.m_System.m_Key = key; 
      this.m_System.setTexture(key);
      this.m_System.addEmitter(new stParticleEmitter(this));
    }
    else
    {
      this.getEmitter().fromJSON(this.m_Config);
    }    
    
    // update current emmiter state
    if(this.m_ActiveFlag)
    {
      this.m_ActiveFlag = false;
      this.start();
    }
    else
    {
      this.m_ActiveFlag = true;
      this.stop();
    }
  }

  /**
   * parse particles Styles
   * 
   * @param {JSON} _Config
   */
  _setParticleStyleGeom(_Config)
  {
    // emmit zone
    if(_Config.hasOwnProperty("emitZoneData"))
    {
      let data = _Config["emitZoneData"];
      let zone;

      if("rect" == data["geom"])
      {
        zone = new Phaser.Geom.Rectangle(data["x"], data["y"], data["width"], data["height"]);
      }
      else if("circle" == data["geom"])
      {
        zone = new Phaser.Geom.Circle(data["x"], data["y"], data["radius"]);
      }
      else if("ellipse" == data["geom"])
      {
        zone = new Phaser.Geom.Ellipse(data["x"], data["y"], data["width"], data["height"]); 
      }
      else if("path" == data["geom"])
      {
        let points = [];
        for(let i = 0; i < data["length"]; i++)
        {
          points.push(new Phaser.Math.Vector2(data["array"][i].x, data["array"][i].y));
        }
        zone = new Phaser.Curves.Spline(points); 
      }
      else if("polygon" == data["geom"])
      {
        zone = new Phaser.Curves.Path(data["array"][0].x, data["array"][0].y); 
        for(let i = 1; i < data["length"]; i++)
        {
          zone.lineTo(data["array"][i].x, data["array"][i].y);
        }
      }
      
      let emitterZoneData = { 
        source : zone, 
        type : data["type"] 
      };

      if(data["type"] == "edge")
      {
        emitterZoneData["quantity"] = data["quantity"];
        emitterZoneData["stepRate"] = data["stepRate"];
        emitterZoneData["yoyo"] = data["yoyo"];
        emitterZoneData["seamless"] = data["seamless"];
      }
      _Config["emitZone"] = emitterZoneData;
    }

    // death zone
    if(_Config.hasOwnProperty("deathZoneData"))
    {
      let data = _Config["deathZoneData"];
      let zone;

      if("rect" == data["geom"])
      {
        zone = new Phaser.Geom.Rectangle(data["x"], data["y"], data["width"], data["height"]);
      }
      else if("circle" == data["geom"])
      {
        zone = new Phaser.Geom.Circle(data["x"], data["y"], data["radius"]);
      }
      else if("ellipse" == data["geom"])
      {
        zone = new Phaser.Geom.Ellipse(data["x"], data["y"], data["width"], data["height"]); 
      }
      
      let deathZoneData = { source : zone, type : data["type"] };
      _Config["deathZone"] = deathZoneData;
    }
  }
}
