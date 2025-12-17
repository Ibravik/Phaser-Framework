
import Phaser from 'phaser'
import { Plugin as NineSlicePlugin } from '../../../node_modules/phaser3-nineslice'
import * as SpinePlugin from '../../../node_modules/phaser/plugins/spine/dist/SpinePlugin';

/**
 * This is the default configuration to create the scenes.   
 * https://photonstorm.github.io/phaser3-docs/Phaser.Types.Core.html#.GameConfig
 */
export default
{
  /**
   * The width of the game, in game pixels.
   * 
   * integer | string	<optional> 
   */
  //width : 1280,                     

  /**
   * The height of the game, in game pixels.
   * 
   * integer | string	<optional>
   */
  //height : 720,                    

  /**
   * Simple scale applied to the game canvas. 2 is double size, 0.5 is half size, etc.
   * 
   * number	<optional>
   */
  //zoom : 1.0,                         

  /**
   * The size of each game pixel, in canvas pixels. Values larger than 1 are "high" resolution.
   * 
   * number	<optional>
   */
  //resolution : 1.0,   

  /**
   * Which renderer to use. Phaser.AUTO, Phaser.CANVAS, Phaser.HEADLESS, or Phaser.WEBGL. AUTO 
   * picks WEBGL if available, otherwise CANVAS.
   * 
   * number	<optional>
   */
  type: Phaser.WEBGL,

  /**
   * The DOM element that will contain the game canvas, or its id. If undefined or if the named 
   * element doesn't exist, the game canvas is inserted directly into the document body. If 
   * null no parent will be used and you are responsible for adding the canvas to your 
   * environment.
   * 
   * HTMLElement | string	<optional>
   */
  parent: 'content',

  /**
   * Provide your own Canvas element for Phaser to use instead of creating one.
   * 
   * HTMLCanvasElement	<optional>
   */
  //canvas : null,	

  /**
   * CSS styles to apply to the game canvas instead of Phasers default styles.
   * 
   * string	<optional>
   */
  //canvasStyle	: null,   

  /**
   * Provide your own Canvas Context for Phaser to use, instead of creating one.
   * 
   * <optional>
   */
  //context :	CanvasRenderingContext2D,

  /**
   * A scene or scenes to add to the game. If several are given, the first is started; the 
   * remainder are started only if they have { active: true }. See the sceneConfig argument in 
   * Phaser.Scenes.SceneManager#add.
   * 
   * Phaser.Scene | Array.<Phaser.Scene> | Phaser.Types.Scenes.SettingsConfig | 
   * Array.<Phaser.Types.Scenes.SettingsConfig> | 
   * Phaser.Types.Scenes.CreateSceneFromObjectConfig | 
   * Array.<Phaser.Types.Scenes.CreateSceneFromObjectConfig> | 
   * function | Array.<function()>	<optional>
   */
  //scene: [stBootScene, stSplashScene, stGameScene],

  /**
   * Seed for the random number generator.
   * 
   * Array.<string>	<optional>
   */
  //seed = null,

  /**
   * The title of the game. Shown in the browser console.
   * 
   * string	<optional>
   */
  //title: '',

  /**
   * The URL of the game. Shown in the browser console.
   * 
   * string	<optional>
   */
  //url: 'http://phaser.io',

  /**
   * The version of the game. Shown in the browser console.
   * 
   * string	<optional>
   */
  //version: '',

  /**
   * Automatically call window.focus() when the game boots. Usually necessary to capture input 
   * events if the game is in a separate frame.
   * 
   * boolean	<optional>
   */
  autoFocus: true,

  /**
   * Input configuration, or false to disable all game input.
   * 
   * boolean | Phaser.Types.Core.InputConfig	<optional>
   */
  input: true,

  /**
   * Disable the browser's default 'contextmenu' event (usually triggered by a right-button 
   * mouse click).
   * 
   * boolean	<optional>
   */
  //disableContextMenu : false,	

  /**
   * Whether the game canvas will have a transparent background.
   * 
   * boolean	<optional>
   */
  //transparent : false,	

  /**
   * Configuration for the banner printed in the browser console when the game starts.
   * 
   * boolean | Phaser.Types.Core.BannerConfig	<optional>
   */
  //banner : false,

  /**
   * The background color of the game canvas. The default is black.
   * 
   * string | number	<optional>
   */
  backgroundColor: 0x000000,

  /**
   * Game loop configuration.
   * 
   * 	Phaser.Types.Core.FPSConfig	<optional>
   */
  fps:
  {
    /**
     * The minimum acceptable rendering rate, in frames per second.
     * 
     * integer	<optional>
     */
    //min: 5,

    /**
     * The optimum rendering rate, in frames per second.
     * 
     * integer	<optional>
     */
    //target: 60,

    /**
     * Use setTimeout instead of requestAnimationFrame to run the game loop.
     * 
     * boolean	<optional>
     */
    //forceSetTimeOut: false,

    /**
     * Calculate the average frame delta from this many consecutive frame intervals.
     * 
     * integer	<optional>
     */
    //deltaHistory: 30,

    /**
     * The amount of frames the time step counts before we trust the delta values again.
     * 
     * integer	<optional>
     */
    //panicMax: 120,

    /**
     * Apply delta smoothing during the game update to help avoid spikes?
     * 
     * 	boolean	<optional>
     */
    smoothStep: false
  },

  /**
   * Physics configuration.
   * 
   * Phaser.Types.Core.PhysicsConfig	<optional>
   */
  physics:
  {
    /**
     * The default physics system. It will be started for each scene. Phaser provides 'arcade',
     * 'impact', and 'matter'.
     * 
     * string	<optional>
     */
    //default	: 'matter',	

    /**
     * Arcade Physics configuration.
     * 
     * Phaser.Types.Physics.Arcade.ArcadeWorldConfig	<optional>
     */
    //arcade	: {},	

    /**
     * Impact Physics configuration.
     * 
     * Phaser.Types.Physics.Impact.WorldConfig	<optional>
     */
    //impact	: {},	

    /**
     * Matter Physics configuration.
     * 
     * Phaser.Types.Physics.Matter.MatterWorldConfig	<optional>
     */
    //matter	: {},	
  },

  /**
   * Game renderer configuration.
   * 
   * Phaser.Types.Core.RenderConfig	<optional>
   */
  render:
  {
    /**
     * When set to true, WebGL uses linear interpolation to draw scaled or rotated textures, 
     * giving a smooth appearance. When set to false, WebGL uses nearest-neighbor interpolation, 
     * giving a crisper appearance. false also disables antialiasing of the game canvas itself, 
     * if the browser supports it, when the game canvas is scaled.
     * 
     * boolean	<optional>
     */
    antialias: true,

    /**
     * Sets the antialias property when the WebGL context is created. Setting this value does 
     * not impact any subsequent textures that are created, or the canvas style attributes.
     * 
     * boolean	<optional>
     */
    antialiasGL: false,

    /**
     * When set to true it will create a desynchronized context for both 2D and WebGL. See 
     * https://developers.google.com/web/updates/2019/05/desynchronized for details.
     * 
     * boolean	<optional>
     */
    //desynchronized : false,	

    /**
     * Sets antialias and roundPixels to true. This is the best setting for pixel-art games.
     * 
     * boolean	<optional>
     */
    //pixelArt : false,	

    /**
     * Draw texture-based Game Objects at only whole-integer positions. Game Objects without 
     * textures, like Graphics, ignore this property.
     * 
     * boolean	<optional>
     */
    roundPixels: true,

    /**
     * Whether the game canvas will be transparent. Boolean that indicates if the canvas 
     * contains an alpha channel. If set to false, the browser now knows that the backdrop is 
     * always opaque, which can speed up drawing of transparent content and images.
     * 
     * boolean	<optional>
     */
    //transparent	: false,

    /**
     * Whether the game canvas will be cleared between each rendering frame.
     * 
     * boolean	<optional>
     */
    clearBeforeRender: false,

    /**
     * In WebGL mode, the drawing buffer contains colors with pre-multiplied alpha.
     * 
     * boolean	<optional>
     */
    //premultipliedAlpha : true,	

    /**
     * Let the browser abort creating a WebGL context if it judges performance would be 
     * unacceptable.
     * 
     * boolean	<optional>
     */
    //failIfMajorPerformanceCaveat : false,	

    /**
     * "high-performance", "low-power" or "default". A hint to the browser on how much device 
     * power the game might use.
     * 
     * string	<optional>
     */
    powerPreference: "low-power",

    /**
     * The default WebGL batch size.
     * 
     * integer	<optional>
     */
    //batchSize : 2000,

    /**
     * The maximum number of lights allowed to be visible within range of a single Camera in 
     * the LightManager.
     * 
     * integer	<optional>
     */
    maxLights	: 1,

    /**
     * The mipmap magFilter to be used when creating WebGL textures.
     * 
     * string	<optional>
     */
    mipmapFilter: 'LINEAR'
  },

  /**
   * The Scale Manager configuration.
   * 
   * Phaser.Types.Core.ScaleConfig	<optional>
   */
  scale:
  {
    /**
     * The base width of your game. Can be an integer or a string: '100%'. If a string it will 
     * only work if you have set a parent element that has a size.
     * 
     * integer | string	<optional>
     */
    width: '100%',

    /**
     * The base height of your game. Can be an integer or a string: '100%'. If a string it will 
     * only work if you have set a parent element that has a size.
     * 
     * integer | string	<optional>
     */
    height: '100%',

    /**
     * The zoom value of the game canvas.
     * 
     * Phaser.Scale.ZoomType | integer	<optional>
     */
    //zoom: 1,

    /**
     * The rendering resolution of the canvas. This is reserved for future use and is currently 
     * ignored.
     * 
     * number	<optional>
     */
    //resolution: 1,

    /**
     * The DOM element that will contain the game canvas, or its id. If undefined, or if the 
     * named element doesn't exist, the game canvas is inserted directly into the document body. 
     * If null no parent will be used and you are responsible for adding the canvas to your 
     * environment.
     * 
     * HTMLElement | string	<optional>
     */
    //parent : <nullable>,

    /**
     * Is the Scale Manager allowed to adjust the CSS height property of the parent and/or 
     * document body to be 100%?
     * 
     * boolean	<optional>
     */
    expandParent: true,

    /**
     * The scale mode.
     * 
     * Phaser.Scale.ScaleModeType	<optional>
     */
    mode: Phaser.Scale.NONE,

    /**
     * The minimum width and height the canvas can be scaled down to.
     * 
     * WidthHeight	<optional>
     */
    //min	

    /**
     * The maximum width the canvas can be scaled up to.
     * 
     * WidthHeight	<optional>
     */
    //max

    /**
     * Automatically round the display and style sizes of the canvas. This can help with 
     * performance in lower-powered devices.
     * 
     * boolean	<optional>
     */
    autoRound: true,

    /**
     * Automatically center the canvas within the parent?
     * 
     * Phaser.Scale.CenterType	<optional>
     */
    autoCenter: Phaser.Scale.NO_CENTER,

    /**
     * How many ms should elapse before checking if the browser size has changed?
     * 
     * integer	<optional>
     */
    resizeInterval: 0,

    /**
     * The DOM element that will be sent into full screen mode, or its id. If undefined Phaser 
     * will create its own div and insert the canvas into it when entering fullscreen mode.
     * 
     * HTMLElement | string	<optional>
     */
    //fullscreenTarget : <nullable>,
  },

  /**
   * Config object containing various sound settings.
   */
  audio:
  {
    /**
     * Use HTML5 Audio instead of Web Audio.
     */
    disableWebAudio: false,

    /**
     * An existing Web Audio context.
     */
    //context

    /**
     * Disable all audio output.
     */
    noAudio: false,

  },

  /**
   * External plug in
   */
  plugins: {
    global: [NineSlicePlugin.DefaultCfg],
    scene: [
      {
        key: 'SpinePlugin',
        plugin: window.SpinePlugin,
        mapping: 'spine'
      }
    ]
  },

  localStorageName: 'phaseres6webpack',
}
