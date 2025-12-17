
import Phaser from "phaser"
import stPhaserConfig from "./config/stPhaserConfig"
import { getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * The game. The game is the game and nothing but the game.
 *  
 * @class Game
 */
export default class extends Phaser.Game 
{
  /************************************************************************/
  /* Default class fn                                                     */
  /************************************************************************/
  /**
   * Constructor
   */
  constructor (_scenes) 
  {
    // update scenes
    stPhaserConfig.scene = _scenes;

    /**
     * Default class constructor
     */
    super(stPhaserConfig);

    /**
     * Save instance of assigned active scene
     *
     * @name m_CurrentActiveScene
     * @type {Phaser.Scene}
     */
    this.m_CurrentActiveScene = null;

    /**
     * current scene w and h
     *
     * @name m_SceneSize
     * @type {Object}
     */
    this.m_SceneSize = { x : 0, y : 0 };

    /**
     * current window w and h
     *
     * @name m_WindowSize
     * @type {Object}
     */
    this.m_WindowSize = { x : 0, y : 0 };

    /**
     * X position when the pointer is down 
     *
     * @name m_DownPosX
     * @type {Number}
     */
    this.m_DownPosX = 0;

    /**
     * Y position when the pointer is down 
     *
     * @name m_DownPosY
     * @type {Number}
     */
    this.m_DownPosY = 0;

    /**
     * X position when the pointer is up
     *
     * @name m_UpPosX
     * @type {Number}
     */
    this.m_UpPosX = 0;

    /**
     * Y position when the pointer is up
     *
     * @name m_UpPosY
     * @type {Number}
     */
    this.m_UpPosY = 0;

    /**
     * Distance in pixels to activate fullscreen
     *
     * @name m_Threshold
     * @type {Number}
     */
    this.m_Threshold = 60;

    /** 
     * Number of frames to w8 to allow a new resize try
     *
     * @name m_FrameLockCount
     * @type {Number}
     */
    this.m_FrameLockCount = 0;
    
    /**
     * Return audio on iOs
     */
    document.getElementById("content").addEventListener("touchstart", this._setTouchStart.bind(this), false);
    document.getElementById("content").addEventListener("touchend", this._setTouchEnd.bind(this), false);
 
    /**
     * Evade zoom
     */
    document.addEventListener("touchmove", this._setTouchMove, {passive: false});
    document.body.addEventListener("touchmove", this._disableEvent, {passive: false});
    document.body.addEventListener("gesturestart", this._disableEvent, {passive: false});
    document.body.addEventListener("gestureend", this._disableEvent, {passive: false});
    document.body.addEventListener("gesturechange", this._disableEvent, {passive: false});
  }

  /************************************************************************/
  /* Public class fn                                                      */
  /************************************************************************/
  /**
   * Set the current active scene. Call when a new scene enter to active state  
   * 
   * @param {Phaser.Scene} _Scene 
   */
  setActiveScene(_Scene)
  {
    // Assign current scene
    this.m_CurrentActiveScene = _Scene;
    this.m_SceneSize.x = 0;
    this.m_SceneSize.y = 0;

    // reset window size
    this.m_WindowSize.x = 0;
    this.m_WindowSize.y = 0;

    // Add fullscreen
    this.m_CurrentActiveScene.input.on("pointerdown", this._sPointerDown, this);
    this.m_CurrentActiveScene.input.on("pointerup", this._sPointerUp, this);

    // Force first scene resize
    this._resize();
  }

  /**
   * Internal method, called automatically by the game step.
   * Monitors the elapsed time and resize interval to see if a parent bounds check needs to take place.
   *
   * @method Phaser.Scale.ScaleManager#step
   * @since 3.16.0
   *
   * @param {number} time - The time value from the most recent Game step. Typically a high-resolution timer value, or Date.now().
   * @param {number} delta - The delta value since the last frame. This is smoothed to avoid delta spikes by the TimeStep class.
   */
  step(time, delta)
  {
    super.step(time, delta);
    this.m_FrameLockCount--;

    // check for changes
    if(this.m_FrameLockCount <= 0 &&
       (this.m_WindowSize.x != window.innerWidth || 
        this.m_WindowSize.y != window.innerHeight))
    {
      this.m_FrameLockCount = (this.device.os.iPad && !this.device.browser.safari) ? 60 : 0;
      this._resize();
    }
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/
  /**
   * Resize function
   */
  async _resize()
  {
    // Reset the scroll to obtain the correct size values in low end devices
    window.scrollTo(0, 0);

    // update 
    this.m_WindowSize.x = window.innerWidth;
    this.m_WindowSize.y = window.innerHeight;

    // Obtain canvas from html
    let canvas = document.querySelector("canvas");
    
    // Try to resize canvas
    if (canvas)
    {
      // screen size
      let winWidth = this.m_WindowSize.x;
      let winHeight = this.m_WindowSize.y;
      let winAspectRatio = winWidth / winHeight;

      // Find the more closest resolution allowed by game config
      let offset = 999999.9;
      let gameWidth = 0;
      let gameHeight = 0;
      let gameAspectRatio = 0;
      let resList = getGameConfigParam("availableResolution");
      for(let i = 0; i < resList.length; i++)
      {
        let res = resList[i];
        gameAspectRatio = res[0] / res[1];
        let newOffset = Math.abs(winAspectRatio - gameAspectRatio);
        if(offset > newOffset)
        {
          offset = newOffset;
          gameWidth = res[0];
          gameHeight = res[1];
        }
      } 
      gameAspectRatio = gameWidth / gameHeight;

      // Find the canvas config
      let zoom = 1;
      let canvasWidth = winWidth;
      let canvasHeight = Math.floor(canvasWidth / gameAspectRatio);
      if(canvasHeight > winHeight)
      {
        zoom = winHeight / canvasHeight;
        canvasWidth = Math.floor(canvasWidth * zoom);
        canvasHeight = Math.floor(canvasHeight * zoom);
      }
      let offsetX = Math.floor(Math.abs(canvasWidth - winWidth) * 0.5);
      let offsetY = Math.floor(Math.abs(canvasHeight - winHeight) * 0.5);
      
      // Set canvas config
      canvas.style.width = canvasWidth + "px";
      canvas.style.height = canvasHeight + "px";
      canvas.style.top = "0px";
      canvas.style.padding = "0px 0px 0px 0px";
      canvas.style.marginLeft = offsetX + "px";
      canvas.style.marginTop = offsetY + "px";
      
      // camera update 
      this.scale.resize(gameWidth, gameHeight);
      this.m_CurrentActiveScene.cameras.resize(gameWidth, gameHeight);

      // Update camera ans scene settings
      if(this.m_CurrentActiveScene != null && 
         (this.m_SceneSize.x != gameWidth || this.m_SceneSize.y != gameHeight))
      {
        // game size
        this.m_SceneSize.x = gameWidth;
        this.m_SceneSize.y = gameHeight;

        // scene resize
        window.stResMngr.resize(gameWidth, gameHeight);
        this.m_CurrentActiveScene.resize();
      }
    }
  }

  /**
   * In swipe down gesture full screen off
   * 
   * @param {Object} _pointer -cursor position
   */
  _sPointerDown(_pointer)
  {
    this.m_DownPosX = _pointer.x;
    this.m_DownPosY = _pointer.y;
  }

  /**
   * Gesture to full screen off
   * 
   * @param {Object} _pointer 
   */
  _sPointerUp(_pointer)
  {
    this.m_UpPosX = _pointer.x;
    this.m_UpPosY = _pointer.y;

    // If mobile
    if (!this.m_CurrentActiveScene.sys.game.device.os.desktop)
    {
      // Swipe Up
      if (this.m_UpPosY < this.m_DownPosY - this.m_Threshold) 
      {
        if (!this.m_CurrentActiveScene.scale.isFullscreen) 
        {
          this.m_CurrentActiveScene.scale.toggleFullscreen();
        }
      } // Swipe down
      else if (this.m_UpPosY > this.m_DownPosY + this.m_Threshold) 
      {
        if (this.m_CurrentActiveScene.scale.isFullscreen) 
        {
          this.m_CurrentActiveScene.scale.toggleFullscreen();
        }
      }
    }
  }

  /**
   * Resume the audio for IOs
   */
  _setTouchStart()
  {
    let element = document.getElementById("content");
    this.sound.context.resume();
    element.removeEventListener("touchstart", this._setTouchStart, false);
  }

  /**
   * Resume the audio for IOs
   */
  _setTouchEnd()
  {
    let element = document.getElementById("content");
    this.sound.context.resume();
    element.removeEventListener("touchend", this._setTouchEnd, false);
  }

  /**
   * Disable scroll
   * 
   * @param {Event} _event -current event
   */
  _setTouchMove(_event)
  {
    _event = _event || window.event;
    if (_event.preventDefault)
    {
      _event.preventDefault();
    }
    _event.returnValue = false;  
  }

  /**
   * Disables gestures events
   * 
   * @param {Event} _event -current event
   */
  _disableEvent(_event)
  {
    _event.preventDefault();
  }
}

