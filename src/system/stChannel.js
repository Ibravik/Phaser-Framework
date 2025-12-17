
import Phaser from "phaser";
import { getGameConfigParam } from "../utilities/stUtilities";

/**
 * @classdesc
 * Class to manage a sound channel.
 *
 * @class stChannel
 */
export default class
{
  /**
   * Constructor.
   */
  constructor(_scene)
  {
    /**
     * Save instance of assigned scene to future var declarations
     *
     * @name m_Scene
     * @type {Phaser.Scene}
     */
    this.m_Scene = _scene;

    /**
     * Map of sounds this channel has
     * 
     * @name m_Sounds
     * @type {Array}
     */
    this.m_Sounds = [];

    /**
     * Channel id
     * 
     * @name m_Key
     * @type {string}
     */
    this.m_Key = "channelID";

    /**
     * Channel mute flag
     * 
     * @name m_MuteFlag
     * @type {boolean}
     */
    this.m_MuteFlag = false;

    /**
     * Channel volume
     * 
     * @name m_Volume
     * @type {number}
     */
    this.m_Volume = 0;
  }

  /************************************************************************/
	/* Public class fn                                                      */
  /************************************************************************/
  /**
   * Initializes channel
   * 
   * @param {string} _Key -Channel id 
   */
  init(_Key)
  {
    this.m_Key = _Key;
  }

  /**
   * Adds a new sound in this channel"s map
   * 
   * @param {string} _Key -Sound id
   * @param {Phaser.Sound.BaseSound} _Sound -Sound object
   */
  addSound(_Key, _Sound)
  {
    // Take sound to work with
    for(let i = 0; i < this.m_Sounds.length; i++)
    {
      if(this.m_Sounds[i]._key == _Key &&
         this.m_Scene.cache.audio.has(_Key))
      {
        return ;
      }
    }

    // set channel settings
    _Sound.mute = this.m_MuteFlag;
    _Sound.volume = this.m_Volume;

    // Sound not found
    this.m_Sounds.push({ _key : _Key, _sound : _Sound});
  }

  /**
   * Plays a sound in this channel
   * 
   * @param {string} _Key -Sound key name
   * @param {object} _Config -Configuration to play the sound
   */
  play(_Key, _Config = null)
  {
    // Take sound to work with
    let sound = this._getSound(_Key)

    // Sound not found
    if(!sound)
    {
      return;
    }

    // Check if there"s a config to set
    if(_Config)
    {
      sound.play("", _Config);
    }
    else
    {
      sound.play();
    }
    
    // mute
    sound.mute = this.m_MuteFlag;
  }

  /**
   * Stops a sound in the channel
   * 
   * @param {string} _Key -Sound key name
   */
  stop(_Key)
  {
    // Take sound to work with
    let sound = this._getSound(_Key)

    // Sound not found
    if(!sound)
    {
      return;
    }

    // stop
    if(sound.isPlaying)
    {
      sound.stop();
    }
  }

  /**
   * Pause a sound in chanel
   * 
   * @param {string} _Key -Sound key name
   */
  pause(_Key)
  {
    // Take sound to work with
    let sound = this._getSound(_Key)

    // Sound not found
    if(!sound)
    {
      return;
    }

    // pause
    if(sound.isPlaying)
    {
      sound.pause();
    }
  }

  /**
   * Resume a sound in chanel
   * 
   * @param {string} _Key -Sound key name
   */
  resume(_Key)
  {
    // Take sound to work with
    let sound = this._getSound(_Key)

    // Sound not found
    if(!sound)
    {
      return;
    }

    // resume
    sound.resume();
  }

  /**
   * Mute a sound in chanel
   * 
   * @param {string} _Key -Sound key name
   * @param {boolean} _Mute -Sound key name
   */
  setMute(_Key, _Mute)
  {
    // Take sound to work with
    let sound = this._getSound(_Key)

    // Sound not found
    if(!sound)
    {
      return;
    }

    // mute
    sound.mute = _Mute;
  }

  /**
   * Stops all the sounds in this channel, also if are paused
   */
  stopAll()
  {
    for (let i = 0; i < this.m_Sounds.length; i++) 
    {
      if(this.m_Sounds[i]._sound.isPlaying)
      {
        this.m_Sounds[i]._sound.stop();
      }
    }
  }

  /**
   * Pauses all the sounds playing in this channel
   */
  pauseAll()
  {
    for (let i = 0; i < this.m_Sounds.length; i++) 
    {
      if(this.m_Sounds[i]._sound.isPlaying)
      {
        this.m_Sounds[i]._sound.pause();
      }
    }
  }

  /**
   * Resumes all the paused sounds in this channel
   */
  resumeAll()
  {
    for (let i = 0; i < this.m_Sounds.length; i++) 
    {
      this.m_Sounds[i]._sound.resume();
    }
  }

  /**
   * Mutes this channel
   * 
   * @param {boolean} _Mute -Sound key name
   */
  muteAll(_Mute)
  {
    this.m_MuteFlag = _Mute;

    for (let i = 0; i < this.m_Sounds.length; i++) 
    {
      this.m_Sounds[i]._sound.mute = this.m_MuteFlag;
    }
  }

  /**
   * Sets volume to this channel
   * 
   * @param {number} _Volume -Volume (a value between 0 "silence" and 1 "full volume")
   */
  volume(_Volume)
  {
    // check that volume are valid
    let newVolume = Math.min(Math.max(_Volume, 0), 1);

    // Update volume
    this.m_Volume = newVolume;
    for (let i = 0; i < this.m_Sounds.length; i++) 
    {
      this.m_Sounds[i]._sound.volume = this.m_Volume;
    }
  }

  /**
   * Adds a listener for an specific sound event
   * 
   * @param {string} _Key -Sound"s name
   * @param {string} _event -Event name
   * @param {Function} _listener -Function that will be listening the event
   */
  addEvent(_Key, _event, _listener)
  {
    // Take sound to work with
    let sound = this._getSound(_Key)

    // Sound not found
    if(!sound)
    {
      return;
    }
    
    // Set event
    sound.once(_event, _listener);
  }

  /**
   *  Return true if the sound is currently playing
   * 
   * @param {string} _Key -Sound key name
   */
  isPlaying(_Key)
  {
    // Take sound to work with
    let sound = this._getSound(_Key)

    // Sound not found
    if(!sound)
    {
      return false;
    }

    // mute
    return sound.isPlaying;
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Return a channel if exist
   * 
   * @param {string} _Key -Sound key name
   */
  _getSound(_Key)
  {
    // avoid empty key
    if(_Key == "" || _Key == " " || _Key == "  ")
    {
      return null;
    }
    
    // Take sound to work with
    for(let i = 0; i < this.m_Sounds.length; i++)
    {
      if(this.m_Sounds[i]._key == _Key &&
         this.m_Scene.cache.audio.has(_Key))
      {
        return this.m_Sounds[i]._sound;
      }
    }
    
    if(getGameConfigParam("debugSound"))
    {
      console.warn("Sound id: " + _Key + " not found");
    }
    return null;
  }
}