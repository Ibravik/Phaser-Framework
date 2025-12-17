
import Phaser from "phaser";
import smUI from "../system/smUI";
import { fadeInAnim, fadeOutAnim } from "../../../../src/utilities/stUtilities";
import { eSLOT_MACHINE_STATE } from "../controllers/smGameController";
import { eSOUND_PRIORITY } from "../../../../src/managers/stSoundManager";
import stSpine from "../../../../src/core/stSpine";
import stParticleSystem from "../../../../src/core/stParticleSystem";

/**
 * @classdesc
 * This class controls the game background. 
 *  
 * @class stGameBackground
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

    // ---------------------------------Others----------------------------------
    
    /**
     * current background
     *
     * @name m_Current
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Current = null;

    /**
     * New background
     *
     * @name m_Old
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Old = null;

    /**
     * complete anim controller
     *
     * @name m_AnimCtrl
     * @type {Array}
     */
    this.m_AnimCtrl = [];

    /**
     * spine with the base game anim info
     *
     * @name m_bAnim
     * @type {stSpine}
     */
    this.m_bAnim = null;

    /**
     * spine with the free spin game anim info
     *
     * @name m_fgAnim
     * @type {stSpine}
     */
    this.m_fgAnim = null;

    /**
     * Particles
     *
     * @name m_Particle
     * @type {Phaser.GameObjects.Container}
     */
    this.m_Particle = null;
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Game background init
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

    // Base game anim
    this.m_bAnim = new stSpine(this.m_Scene, "Ambient", this.m_Key);
    this.addToDynamicArray(this.m_bAnim);

    // Free spin anim
    this.m_fgAnim = new stSpine(this.m_Scene, "Ambient_FS", this.m_Key);
    this.addToDynamicArray(this.m_fgAnim);

    // particles
    this.m_Particle = this.m_Scene.make.container();

    let particle = new stParticleSystem(this.m_Scene);
    particle.init("fs_center", this.m_Key);
    this.m_Particle.add(particle);
    this.addToDynamicArray(particle);

    particle = new stParticleSystem(this.m_Scene);
    particle.init("fs_left", this.m_Key);
    this.m_Particle.add(particle);
    this.addToDynamicArray(particle);

    particle = new stParticleSystem(this.m_Scene);
    particle.init("fs_right", this.m_Key);
    this.m_Particle.add(particle);
    this.addToDynamicArray(particle);

    particle = new stParticleSystem(this.m_Scene);
    particle.init("fs_cross", this.m_Key);
    this.m_Particle.add(particle);
    this.addToDynamicArray(particle);

    // Set default background group
    this.setBackground("normalBG");

    // turn on bg event handler
    this.setBgEnable(true);

    // set active
    this._setActiveFlag();
  }

  /**
   * Show the background by given object key
   * 
   * @param {string} _GroupKey 
   */
  setBackground(_GroupKey)
  {
    for(let i = 0; i < this.m_AnimCtrl.length; i++)
    {
      if(this.m_AnimCtrl[i])
      {
        this.m_AnimCtrl[i].stop();
        this.m_AnimCtrl[i] = null;
      }
    }
    this.m_AnimCtrl = [];
    
    // do transition
    if(this.m_Current && this.m_Current.m_ObjKey != _GroupKey)
    {
      // update the new bg
      this.m_Old = this.m_Current;
      this.m_Current = this.getGroup(_GroupKey);
      
      // update current used anim
      if(_GroupKey == "normalBG")
      {
        this.m_Current._animCtrl = this.m_bAnim;
        this.m_Current._particle = null;
      }
      else if(_GroupKey == "freeSpinsBG")
      {
        this.m_Current._animCtrl = this.m_fgAnim;
        this.m_Current._particle = this.m_Particle;
      }

      // Play bg spine anim
      this._playBgAnim();

      // fade in new bg
      let animConfig = { 
        _Duration : this.getParam("fadeInTime"), 
        _OnStart : this._updateMusic.bind(this), 
        _OnComplete : null 
      };
      this.m_AnimCtrl.push(fadeInAnim(this.m_Current, animConfig));

      if(this.m_Current._animCtrl.isReady())
      {
        animConfig = { 
          _Duration : this.getParam("fadeInTime"), 
          _OnStart : null, 
          _OnComplete : null 
        };
        this.m_AnimCtrl.push(fadeInAnim(this.m_Current._animCtrl.m_SpineObj, animConfig));
      }
      
      // fade out current bg
      animConfig = { 
        _Duration : this.getParam("fadeOutTime"), 
        _OnStart : null, 
        _OnComplete : function() 
        { 
          this.m_Old._animCtrl.stop(); 
          if(this.m_Old._particle)
          {
            for(let i = 0; i < this.m_Old._particle.length; i++)
            {
              this.m_Old._particle.getAt(i).stop();
            }
          }
        }.bind(this) 
      };
      this.m_AnimCtrl.push(fadeOutAnim(this.m_Old, animConfig));

      if(this.m_Old._animCtrl.isReady())
      {
        animConfig = { 
          _Duration : this.getParam("fadeOutTime"), 
          _OnStart : null,
          _OnComplete : null 
        };
        this.m_AnimCtrl.push(fadeOutAnim(this.m_Old._animCtrl.m_SpineObj, animConfig));
      }
      
    }
    else
    {
      for(let i = 0; i < this.m_GroupList.length; i++)
      {
        this.m_GroupList[i].setAlpha(0);
      }
      this.m_Old = null;
      this.m_Current = this.getGroup(_GroupKey);
      
      // update current used anim
      if(_GroupKey == "normalBG")
      {
        this.m_Current._animCtrl = this.m_bAnim;
        this.m_Current._particle = null;
      }
      else if(_GroupKey == "freeSpinsBG")
      {
        this.m_Current._animCtrl = this.m_fgAnim;
        this.m_Current._particle = this.m_Particle;
      }

      // Play bg spine anim
      this._playBgAnim();
      this.m_Current.setAlpha(1);
    }
  }

  /**
   * UI resize
   */
  resize()
  {
    /**
     * Default class init
     */
    super.resize();

    // update visibility
    for(let i = 0; i < this.m_AnimCtrl.length; i++)
    {
      if(this.m_AnimCtrl[i])
      {
        this.m_AnimCtrl[i].stop();
        this.m_AnimCtrl[i] = null;
      }
    }
    this.m_AnimCtrl = [];

    for(let i = 0; i < this.m_GroupList.length; i++)
    {
      this.m_GroupList[i].setAlpha(0);
    }

    if(this.m_Old)
    {
      this.m_Old._animCtrl.stop();
    }

    if(this.m_Current)
    {
      this.m_Current.setAlpha(1);
    }

    // update obj visibility
    this._playBgAnim();
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // dark mask
    this.bindOnPressedDarkMask(this._onMaskClick.bind(this));

    // on init exit
    this.bindOnExitStateFn(this._onInitExit.bind(this), eSLOT_MACHINE_STATE.kINIT);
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
   * On init exit callback
   */
  _onInitExit()
  {
    // Play base game music
    window.stSoundMngr.playSound('music', "HOFKO_BaseGameMusic", 
                                 eSOUND_PRIORITY.kMEDIUM, {loop : true});
  }

  /**
   * Update current bg
   */
  _updateMusic()
  {
    if(this.m_SceneKey == "stGameScene")
    {
      if(this.m_Current.m_ObjKey == "normalBG")
      {
        window.stSoundMngr.playSound('music', "HOFKO_BaseGameMusic", 
                                     eSOUND_PRIORITY.kMEDIUM, {loop : true});
      }
      else if(this.m_Current.m_ObjKey == "freeSpinsBG")
      {
        window.stSoundMngr.playSound('music', "HOFKO_FreeSpinsMusic", 
                                     eSOUND_PRIORITY.kMEDIUM, {loop : true});
      }
    }
  }

  /**
   * Play bg anim
   */
  _playBgAnim()
  {
    let x = window.stResMngr.m_ResObj._Width * 0.5;
    let y = window.stResMngr.m_ResObj._Height * 0.5;

    this.m_Current._animCtrl.setPosition(x, y);
    this.m_Current.add(this.m_Current._animCtrl);
    this.m_Current.bringToTop(this.m_Current._animCtrl);

    // play bg anim
    if(window.stResMngr.m_Res == "1280x720")
    {
      this.m_fgAnim.setScale(0.5);
      this.m_Current._animCtrl.play("landscape", true, true);
      this.m_Particle.getAt(0).setSettings({ x: 480, y: 380 });
      this.m_Particle.getAt(1).setSettings({ x: 0, y: 410 });
      this.m_Particle.getAt(2).setSettings({ x: 1100, y: 400 });
      this.m_Particle.getAt(3).setSettings({ x: 350, y: 350 });
    }
    else
    {
      this.m_fgAnim.setScale(1);
      this.m_Current._animCtrl.play("portrait", true, true);
      this.m_Particle.getAt(0).setSettings({ x: 183, y: 535 });
      this.m_Particle.getAt(1).setSettings({ x: 0, y: 633 });
      this.m_Particle.getAt(2).setSettings({ x: 566, y: 633 });
      this.m_Particle.getAt(3).setSettings({ x: 0, y: 1200 });
    }

    // play particles
    if(this.m_Current._particle)
    { 
      this.m_Current.add(this.m_Current._particle);
      this.m_Current.bringToTop(this.m_Current._particle);
      for(let i = 0; i < this.m_Current._particle.length; i++)
      {
        this.m_Current._particle.getAt(i).start();
      }
    }
  }
}
