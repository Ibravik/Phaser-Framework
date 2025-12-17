
import stUI from "../../../../src/system/stUI";
import { eSLOT_MACHINE_STATE } from "../controllers/smGameController";

/**
 * @classdesc
 * This is a base class to show a new UI or a different one. All the UI derived 
 * from this base class
 *  
 * @class gjgHUD
 */
export default class extends stUI 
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
    
    // -----------------------------State functions-----------------------------
    
     /**
     * Current state of the reel
     *
     * @name m_State
     * @type {Object}
     */
		this.m_State = { _state : null, _onEnter : null, _onExit : null, _onUpdate : null };

    /**
     * init state fn (_onEnter, _onExit, _onUpdate) to call in the states changes
     *
     * @name m_InitFn
     * @type {Object}
     */
    this.m_InitFn = { _onEnter : function(){}, _onExit : function(){}, 
                      _onUpdate : function(){} };

		/**
     * idle state fn (_onEnter, _onExit, _onUpdate) to call in the states changes
     *
     * @name m_IdleFn
     * @type {Object}
     */
    this.m_IdleFn = { _onEnter : function(){}, _onExit : function(){}, 
                      _onUpdate : function(){} };

		/**
     * Spin state fn (_onEnter, _onExit, _onUpdate) to call in the states changes
     *
     * @name m_SpinFn
     * @type {Object}
     */
    this.m_SpinFn = { _onEnter : function(){}, _onExit : function(){}, 
                      _onUpdate : function(){} };

		/**
     * Stop state fn (_onEnter, _onExit, _onUpdate) to call in the states changes
     *
     * @name m_StopFn
     * @type {Object}
     */
    this.m_StopFn = { _onEnter : function(){}, _onExit : function(){}, 
                      _onUpdate : function(){} };

		/**
     * Slam stop state fn (_onEnter, _onExit, _onUpdate) to call in the states changes
     *
     * @name m_SlamStopFn
     * @type {Object}
     */
    this.m_SlamStopFn = { _onEnter : function(){}, _onExit : function(){}, 
                          _onUpdate : function(){} };

		/**
     * Win state fn (_onEnter, _onExit, _onUpdate) to call in the states changes
     *
     * @name m_WinFn
     * @type {Object}
     */
    this.m_WinFn = { _onEnter : function(){}, _onExit : function(){}, 
                          _onUpdate : function(){} };
  }

  /************************************************************************/
	/* Public class fn                                                      */
  /************************************************************************/
  /**
   * UI init
	 * 
   * @param {String} _SceneKey
	 * @param {String} _UIKey
   */
  init(_SceneKey, _UIKey)
  {
    /**
     * Default class init
     */
    super.init(_SceneKey, _UIKey);

    // set specific input fn to button
    for(let i = 0; i < this.m_ButtonList.length; i++)
    {
      this.m_ButtonList[i].m_ButtonContainer.on("pointerdown", 
                                                window.stGameCtr.__endWin, 
                                                window.stGameCtr);
    } 

    // set specific input fn to cb
    for(let i = 0; i < this.m_CheckBoxList.length; i++)
    {
      this.m_CheckBoxList[i].m_ButtonContainer.on("pointerdown", 
                                                  window.stGameCtr.__endWin, 
                                                  window.stGameCtr);
    } 

    // set specific input fn to slider
    for(let i = 0; i < this.m_SliderList.length; i++)
    {
      this.m_SliderList[i].m_ButtonContainer.on("pointerdown", 
                                                window.stGameCtr.__endWin, 
                                                window.stGameCtr);
    }

    // set specific input fn to text
    for(let i = 0; i < this.m_TextList.length; i++)
    {
      this.m_TextList[i].m_Pharagraph.on("pointerdown", 
                                         window.stGameCtr.__endWin, 
                                         window.stGameCtr);
    } 

    // set specific input fn to 9slice
    for(let i = 0; i < this.m_9SliceList.length; i++)
    {
      this.m_9SliceList[i].setEnable(true);
      this.m_9SliceList[i].on("pointerdown", 
                              window.stGameCtr.__endWin, 
                              window.stGameCtr);
    } 
  }

  /**
   * resize the UI
   */
  resize()
  {
    /**
     * Default class resize
     */
    super.resize();
  }

  /**
   * Change current UI state
   * 
   * @param {eSLOT_MACHINE_STATE} _SlotMachineState
   */
  setState(_SlotMachineState)
  {
    if(this.m_State._state != _SlotMachineState)
    {
      // exit from current state
      if(this.m_State._onExit)
      {
      this.m_State._onExit();
      }
      
      // Update state
      this.m_State._state = _SlotMachineState;

      // Update current state settings
      this._updateStateSettings();

      // Enter on new state
      if(this.m_State._onEnter)
      {
        this.m_State._onEnter();
      }
    }
  }  
  
  /**
   * Hide win objects if the UI have one
   */
  hideWinObj()
  {
  }

  /**
   * Bind the on exit functionality for the given state
   * 
   * @param {Function} _Func
   * @param {eSLOT_MACHINE_STATE} _State
   */
  bindOnExitStateFn(_Func, _State)
  {
    switch(_State)
    {
      case eSLOT_MACHINE_STATE.kINIT:
      {
        this.m_InitFn._onExit = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kIDLE:
      {
        this.m_IdleFn._onExit = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kSPIN:
      {
        this.m_SpinFn._onExit = _Func;
      }
      break; 
      case eSLOT_MACHINE_STATE.kSTOP:
      {
        this.m_StopFn._onExit = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kSLAMSTOP:
      {
        this.m_SlamStopFn._onExit = _Func;
      }
      break; 
      case eSLOT_MACHINE_STATE.kWIN:
      {
        this.m_WinFn._onExit = _Func;
      }
      break;
      default:
      {
      }
      break;
    }
  }
  
  /**
   * Bind the on update functionality for the given state
   * 
   * @param {Function} _Func
   * @param {eSLOT_MACHINE_STATE} _State
   */
  bindOnUpdateStateFn(_Func, _State)
  {
    switch(_State)
    {
      case eSLOT_MACHINE_STATE.kINIT:
      {
        this.m_InitFn._onUpdate = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kIDLE:
      {
        this.m_IdleFn._onUpdate = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kSPIN:
      {
        this.m_SpinFn._onUpdate = _Func;
      }
      break; 
      case eSLOT_MACHINE_STATE.kSTOP:
      {
        this.m_StopFn._onUpdate = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kSLAMSTOP:
      {
        this.m_SlamStopFn._onUpdate = _Func;
      }
      break; 
      case eSLOT_MACHINE_STATE.kWIN:
      {
        this.m_WinFn._onUpdate = _Func;
      }
      break;
      default:
      {
      }
      break;
    }
  }
  
  /**
   * Bind the on enter functionality for the given state
   * 
   * @param {Function} _Func
   * @param {eSLOT_MACHINE_STATE} _State
   */
  bindOnEnterStateFn(_Func, _State)
  {
    switch(_State)
    {
      case eSLOT_MACHINE_STATE.kINIT:
      {
        this.m_InitFn._onEnter = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kIDLE:
      {
        this.m_IdleFn._onEnter = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kSPIN:
      {
        this.m_SpinFn._onEnter = _Func;
      }
      break; 
      case eSLOT_MACHINE_STATE.kSTOP:
      {
        this.m_StopFn._onEnter = _Func;
      }
      break;
      case eSLOT_MACHINE_STATE.kSLAMSTOP:
      {
        this.m_SlamStopFn._onEnter = _Func;
      }
      break; 
      case eSLOT_MACHINE_STATE.kWIN:
      {
        this.m_WinFn._onEnter = _Func;
      }
      break;
      default:
      {
      }
      break;
    }
  }
  
  /**
   * UI update
   */
  update()
  {
    /**
     * Default class update
     */
    super.update();

    // Update current state
    if(this.m_State._onUpdate)
    {
      this.m_State._onUpdate();
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
	/**
   * Update state settings to the new state
   */
  _updateStateSettings()
  {
    // Update state fn settings
    this.m_State._onEnter = null;
    this.m_State._onExit = null;
    this.m_State._onUpdate = null;

    switch(this.m_State._state)
    {
      case eSLOT_MACHINE_STATE.kINIT:
      {
          this.m_State._onEnter = this.m_InitFn._onEnter;
          this.m_State._onExit = this.m_InitFn._onExit;
          this.m_State._onUpdate = this.m_InitFn._onUpdate;
      }
      break;
      case eSLOT_MACHINE_STATE.kIDLE:
      {
          this.m_State._onEnter = this.m_IdleFn._onEnter;
          this.m_State._onExit = this.m_IdleFn._onExit;
          this.m_State._onUpdate = this.m_IdleFn._onUpdate;
      }
      break;
      case eSLOT_MACHINE_STATE.kSPIN:
      {
          this.m_State._onEnter = this.m_SpinFn._onEnter;
          this.m_State._onExit = this.m_SpinFn._onExit;
          this.m_State._onUpdate = this.m_SpinFn._onUpdate;
      }
      break; 
      case eSLOT_MACHINE_STATE.kSTOP:
      {
          this.m_State._onEnter = this.m_StopFn._onEnter;
          this.m_State._onExit = this.m_StopFn._onExit;
          this.m_State._onUpdate = this.m_StopFn._onUpdate;
      }
      break;
      case eSLOT_MACHINE_STATE.kSLAMSTOP:
      {
          this.m_State._onEnter = this.m_SlamStopFn._onEnter;
          this.m_State._onExit = this.m_SlamStopFn._onExit;
          this.m_State._onUpdate = this.m_SlamStopFn._onUpdate;
      }
      break; 
      case eSLOT_MACHINE_STATE.kWIN:
      {
          this.m_State._onEnter = this.m_WinFn._onEnter;
          this.m_State._onExit = this.m_WinFn._onExit;
          this.m_State._onUpdate = this.m_WinFn._onUpdate;
      }
      break;
      default:
      {
      }
      break;
    }
  }
}
