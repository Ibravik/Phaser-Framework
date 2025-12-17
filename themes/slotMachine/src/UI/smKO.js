
import Phaser from "phaser";
import smUI from "../system/smUI";
import { eSLOT_MACHINE_STATE, eGAME_STATE } from '../controllers/smGameController';
import { getGameConfigParam } from "../../../../src/utilities/stUtilities";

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

    // -------------------------------SERVER DATA-------------------------------

    /**
     * Server ko meter buffer. This array contain all the info per metter for ko meter.
     * [ { _current : 0 } ]
     *
     * @name m_koMeterBuffer
     * @type {Array}
     */
    this.m_koMeterBuffer = { _UpdateFlag : false, _Array : [] };

    /**
     * Server KO Chanses left (smash available)
     *
     * @name m_koChances
     * @type {Number}
     */
    this.m_koChances = 0;

    // ---------------------------------Others----------------------------------
    /**
     * Chain mark container
     *
     * @name m_ChainContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_ChainContainer = null;

    /**
     * Fill mark container
     *
     * @name m_FillContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_FillContainer = null;

    /**
     * Anims container
     *
     * @name m_AnimContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_AnimContainer = null;

    /**
     * Current game state.
     *
     * @name m_GameState
     * @type {eGAME_STATE}
     */
    this.m_GameState = null;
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

    // init the chain and meter 
    this._initMark();

    // Bind the buttons whit their respective function
    this._bindFunctions();
  }

  /**
   * UI update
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
     * Default class init
     */
    super.resize();
   
    // set the positions for the marks
    for(let i = 0; i < getGameConfigParam("koMeter"); i++)
    {
      let reference = this.getSpriteObj("koReady" + i);

      if(this.m_ChainContainer)
      {
        this.m_ChainContainer.getAt(i).setPosition(reference.x, reference.y);
      }
      this.m_FillContainer.getAt(i).setPosition(reference.x, reference.y);

      this.m_AnimContainer.getAt(i).setPosition(reference.m_Settings.cx, 
                                                reference.m_Settings.cy);
    }
  }

  /**
   * Plays ko meter light when smash
   */
  playKOLight()
  {
    if(this.m_AnimContainer)
    {
      if(this.m_koChances - 1 >= 0)
      {
        let anim = this.m_AnimContainer.getAt(this.m_koChances - 1);
        anim.play("KoOpportunityLight");
      }
    }
  }
  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Init the marks for meters
   */
  _initMark()
  {
    // Create the container for all marks
    this.m_FillContainer = this.m_Scene.add.container();
    this.m_FillContainer.setDepth(this.length);
    this.add(this.m_FillContainer);

    // Create the container for all marks
    let info = window.stResMngr.getTextureInfo("koChains") &&
               window.stResMngr.getTextureInfo("koChainsInactive");
    if(info)
    {
      this.m_ChainContainer = this.m_Scene.add.container();
      this.m_ChainContainer.setDepth(this.length);
      this.add(this.m_ChainContainer);
    }

    // Create the container for all anims
    if(window.stResMngr.animReady("KoOpportunityLight"))
    {
      this.m_AnimContainer = this.m_Scene.add.container();
      this.m_AnimContainer.setDepth(this.length);
      this.add(this.m_AnimContainer);
    }

    // add sprites
    for(let i = 0; i < getGameConfigParam("koMeter"); i++)
    {
      // Fill
      let fill = this.m_Scene.add.sprite();
      fill.setOrigin(0, 0);
      fill.visible = false; 
      this.m_FillContainer.add(fill);

      // Chain
      if(this.m_ChainContainer)
      {
        let chain = this.m_Scene.add.sprite();
        chain.setOrigin(0, 0);
        chain.visible = false; 
        this.m_ChainContainer.add(chain);
      }
      
      // Anim
      if(this.m_AnimContainer)
      {
        let anim = this.m_Scene.add.sprite();
        this.m_AnimContainer.add(anim);
        anim.on("animationstart", function() {
          this.visible = true;
        }.bind(anim));
        anim.on('animationcomplete', function() {
          this.visible = false;
        }.bind(anim));
      }
      
    }
  }

  /**
   * Bind the functionality with the respective button
   */
  _bindFunctions()
  {
    // Update Allow symbol data
    window.stGameCtr.__subDataUpdate("KoMeterBuffer",
                                     this._setKoMeterBuffer.bind(this));

    // Update ko chances data
    window.stGameCtr.__subDataUpdate("KoChances",
                                     this._setkoChances.bind(this));

    // Update game state data
    window.stGameCtr.__subDataUpdate("GameState", 
                                     this._setGameState.bind(this));

    // Bind idle state fn
    this.bindOnUpdateStateFn(this._onIdleUpdate.bind(this), eSLOT_MACHINE_STATE.kIDLE);

    // Bind Win state fn
    this.bindOnUpdateStateFn(this._onWinUpdate.bind(this), eSLOT_MACHINE_STATE.kWIN);
  }

  /**
   * Set meter buffer from server
   *
   * @param {Array} _koMeterBuffer
   */
  _setKoMeterBuffer(_koMeterBuffer)
  {
    // Update flag
    this.m_koMeterBuffer._UpdateFlag = true; 

    // Update result
    this.m_koMeterBuffer._Array = _koMeterBuffer;
  }

  /**
   * Set ko smash result
   *
   * @param {Number} _Number
   */
  _setkoChances(_Number)
  {
    this.m_koChances = _Number;
  }

  /**
   * idle update fn
   */
  _onIdleUpdate()
  {
    // set the meter mark in ko
    this._setMeterMark();
  }

  /**
   * update the win state
   */
  _onWinUpdate()
  {
    // set the meter mark in ko
    this._setMeterMark();
  }

  /**
   * update the meter
   */
  _setMeterMark()
  {
    if(this.m_koMeterBuffer._UpdateFlag)
    {
      this.m_koMeterBuffer._UpdateFlag = false;
      this.getGroup("koReady").visible = false;
      this.getGroup("koInactive").visible = false;

      for(let i = 0; i < getGameConfigParam("koMeter"); i++)
      {
        let chain = null;
        if(this.m_ChainContainer)
        {
          chain =  this.m_ChainContainer.getAt(i);
          window.stResMngr.setTextureToSprite(chain, (this.m_koChances > 0 ? "koChains" : 
                                                    "koChainsInactive"));
          chain.visible = true;
        }
        let fill = this.m_FillContainer.getAt(i);

        // set settings
        fill.visible = true;

        if(this.m_koMeterBuffer._Array[i]._current <= 0)
        {
          fill.visible = false;
        }
        else if(this.m_koMeterBuffer._Array[i]._current >= getGameConfigParam("koMeterFull"))
        {
          if(this.m_ChainContainer)
          {
            chain.visible = false;
          }
          window.stResMngr.setTextureToSprite(fill, "koFill_05");
        }
        else
        {
          for(let j = 0; j <= getGameConfigParam("koMeterFull"); j++)
          {
            if(this.m_koMeterBuffer._Array[i]._current <= j)
            {
              window.stResMngr.setTextureToSprite(this.m_FillContainer.getAt(i), 
                                                  "koFill_0" + j);
  
              break;
            }
          }
        }
        this.getGroup("koReady").visible = this.getGroup("koReady").visible || fill.visible;
        this.getGroup("koInactive").visible = !this.getGroup("koReady").visible;
      }
    }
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
  }
}
