/**
 * Default game settings. All of this settings override at the beigining of the game. Each theme have one
 */
 export default {
  // Defined constants -DO NOT TOUCH-
  resizeChances :                                   3,                          // number of try chances to get a correct resize
  resizeTimeOffset:                                 500,                        // ms to try the next resize
  resizeTimeOffsetLowEnd:                           1500,                       // ms to trye next resize in sort devices

  /**
   * Resource manager config----------------------------------------------------
   */
  rmTTFLoadTimeOut :                                10000,                      // Timeout for the ttfs to load (ms)
  rmAssetMaxLoadAttemps :                           3,                          // Times an asset can retry loading
  rmJsonDefaultLangDataKey :                        "langDefaultStringsData",   // This json contain all strings for default language
  rmJsonLangDataKey :                               "langStringsData",          // This json contain all strings for curent language
  rmJsonFontStyleOverrideKey :                      "stTextStylesLangOverride", // This json contain all font style ovverride per language

  // Config json
  rmJsonFontStylesKey :                             "stTextStyles",             // Text styles definitions and configurations
  rmJsonTextConfigKey :                             "stTextConfig",             // Text config, relation betwen text and style
  rmJsonUIConfigKey :                               "stUIConfig",               // UI general config, like wich one load and the assign layer
  rmJsonParticleStyleKey :                          "stParticleStyles",         // Particle styles definitions and configurations
  rmJsonParticleConfigKey :                         "stParticleConfig",         // Particle config, relation betwen text and style
  rmJson9SliceStyleKey :                            "st9SliceStyles",           // 9Slice styles definitions and configurations
  rmJson9SliceConfigKey :                           "st9SliceConfig",           // 9Slice config, relation betwen text and style

  rmJsonButtonHitAreaConfigKey :                    "stButtonHitAreaConfig",    // Button hit area config  
  rmJsonCheckBoxHitAreaConfigKey :                  "stCheckBoxHitAreaConfig",  // Check box hit area config  
  rmJsonSliderHitAreaConfigKey :                    "stSliderHitAreaConfig",    // Slider hit area config  

  // anim config                                    
  rmAnimFPS :                                       24,                         // Anim frame rate 
  rmAnimDigits :                                    2,                          // Set the max anim digit allowed in id(2 = anim_00 - anim_99, 3 = anim_000 - anim_999)
  
  /**
   * Debug config---------------------------------------------------------------
   */

  // Logs debug config
  debugLogs :                                       false,                      // Show all debug logs in the game
  debugWarningLogs :                                false,                      // Show all debug warning logs in the game
  debugErrorLogs :                                  false,                      // Show all debug error logs in the game
  debugLoadLogs :                                   false,                      // Show all debug logs in loading
  debugLocalServerLogs :                            false,                      // Show all debug logs in the local server

  // Debug sounds logs
  debugSound :                                      false,                      // Show all debug logs in the sound

  // Interactive objects debug config             
  debugInteractive :                                false,                      // Are the debug interactive available?
  debugInteractiveColor :                           0xFF00FF,                   // debug interactive shape color
  debugSliderAreaColor :                            0x0000FF,                   // debug interactive shape color

  // Text debug config                    
  debugText :                                       false,                      // show the text area that comes from psd
  debugTextColor :                                  0X00FFFF,                   // debug text shape color

  // 9slice debug config                    
  debug9Slice :                                     false,                      // show the 9slice area that comes from psd
  debug9SliceColor :                                0X98AED7,                   // debug 9slice shape color

  // UI debug config                    
  debugUI :                                         false,                      // UI safe mode with error logs and debug shapes

  // debug current game FPS
  debugFPS:                                         true,                       // show current fps in the game

  // debug all the spine objects
  debugSpine:                                       false,                      // show the debug draws of an spine object
  debugSpinePerformance:                            false,                      // show the debug draws of an spine object

  // debug particles
  debugParticle:                                    false,                      // show debug logs for particles

  /**
   * Game config----------------------------------------------------------------
   */
  
  // Resolution config                                   
  availableResolution :                             [[1280,720], [720,1280]],   // Available game resolutions(The aspect ratio in this resolutions help the framework to adapt the scale in different screen resolutions)

  // Framework ver
  frameworkBuild :                                  "3.0.4",                    // Framework build ver. Release ver-feature ver-x ver

  // Game ver
  gameBuild :                                       "0.0.0",                    // Game build ver. Release ver-feature ver-x ver    

  // --------------------------------LANG CONFIG
  defaultFont :                                     "arialbd",                  // The default font, allways need to have one!!!
  defaultLanguage :                                 "en",                       // The DEFAULT  native laguaje to show all the text in game                  
  language :                                        "en",                       // The language to show all the text in game
  urlLanguage :                                     "language",                 // How the language comes in the server URL   
  
  /**
   * Server Utility config----------------------------------------------------------------
   */
  serverDecimal :                                   2                           // Number of allowed decimals used in floatToInt/intToFloat fn. 
} 