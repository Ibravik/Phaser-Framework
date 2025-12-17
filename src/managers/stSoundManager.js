
import Phaser from "phaser";
import stChannel from "../system/stChannel";
import { getGameConfigParam } from "../utilities/stUtilities";

/**
 * Sound priorities 
 * 
 * kLOW - plays the sound
 * kMEDIUM - stops the sounds in the channel and plays the sound requested
 * kHIGH - stops all the sounds and plays the sound requested
 */
export const eSOUND_PRIORITY =
{
  kLOW: 0,
  kMEDIUM: 1,
  kHIGH: 2
}

/**
 * Default configuration of a sound
 */
let SoundConfig = 
Object.freeze({
	mute: false,
  volume: 1,
  rate: 1,
  detune: 0,
  seek: 0,
  loop: false,
  delay: 0
})

/**
 * @classdesc
 * Class to manage game sounds.
 *
 * @class stSoundController
 */
export default class
{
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
     * Save scene key
     *
     * @name m_SceneKey
     * @type {String}
     */
    this.m_SceneKey = null;

    /**
     * List of channels 
     * 
     * @name m_ChannelList
     * @type {Array}
     */
    this.m_ChannelList = [];
  }

  /************************************************************************/
	/* Public class fn                                                      */
  /************************************************************************/
  /**
   * Attaches the manager to a phaser scene. Its necesary to do this when the 
   * manager is sent to another scene in the start fn
   * 
   * @param {Phaser.Scene} _Scene
   * @param {String} _SceneKey
   */
  setActiveScene(_Scene, _SceneKey)
  {
    // save scene key 
    this.m_SceneKey = _SceneKey;

    // Set new scene
    this.m_Scene = _Scene;

    // Add sounds to the manager
    this.addSounds();
  }

  /**
   * Plays a sound in the channel set
   * 
   * @param {string} _ChannelKey -Channel id
   * @param {string} _SoundKey -Sound key name
   * @param {eSOUND_PRIORITY} _Priority -Sound priority to be played
   * @param {object} _Config -Sound config to be play with
   */
  playSound(_ChannelKey, _SoundKey, _Priority = 0, _Config = null)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // play
    switch(_Priority)
    {
      case eSOUND_PRIORITY.kLOW:
      break;
      case eSOUND_PRIORITY.kMEDIUM:
        channel.stopAll();
      break;
      case eSOUND_PRIORITY.kHIGH:
        this.stopAll();
      break;
    }

    // play sound
    channel.play(_SoundKey, _Config);
  }

  /**
   * Stops a sound in the channel arrived
   * 
   * @param {string} _ChannelKey -Channel id
   * @param {string} _SoundKey -Sound key name
   */
  stopSound(_ChannelKey, _SoundKey)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // Stop
    channel.stop(_SoundKey);
  }

  /**
   * pause a sound in the channel arrived
   * 
   * @param {string} _ChannelKey -Channel id
   * @param {string} _SoundKey -Sound key name
   */
  pauseSound(_ChannelKey, _SoundKey)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // Stop
    channel.pause(_SoundKey);
  }

  /**
   * pause a sound in the channel arrived
   * 
   * @param {string} _ChannelKey -Channel id
   * @param {string} _SoundKey -Sound key name
   */
  resumeSound(_ChannelKey, _SoundKey)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // Stop
    channel.resume(_SoundKey);
  }

  /**
   * Stops all the sounds in the channel set
   * You cannot resume the sounds stopped
   * 
   * @param {string} _ChannelKey -Channel ID
   */
  stopChannel(_ChannelKey)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // Stop all
    channel.stopAll();
  }

  /**
   * Pauses all the sounds in the channel set
   * 
   * @param {string} _ChannelKey -Channel ID
   */
  pauseChannel(_ChannelKey)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // pause all
    channel.pauseAll();
  }

  /**
   * Resumes all the sounds in the channel set
   * 
   * @param {string} _ChannelKey -Channel ID
   */
  resumeChannel(_ChannelKey)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // resume all
    channel.resumeAll();
  }

  /**
   * Mutes/unmutes the channel 
   * 
   * @param {string} _ChannelKey -Channel ID
   * @param {bool} _MuteFlag 
   */
  muteChannel(_ChannelKey, _MuteFlag)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // mute all
    channel.muteAll(_MuteFlag);
  }

  /**
   * Sets channel volume
   * 
   * @param {string} _ChannelKey -Channel ID
   * @param {string} _Volume -Channel volume (a value between 0 "silence" and 1 "full volume")
   */
  volumeChanel(_ChannelKey, _Volume)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // mute all
    channel.volume(_Volume);
  }

  /**
   * Adds a listener for an specific sound event
   * 
   * @param {string} _ChannelKey -Channel where the sound is
   * @param {string} _Soundkey -Sound"s name
   * @param {string} _Event -Event name
   * @param {Function} _Listener -Function that will be listening the event
   */
  addSoundEvent(_ChannelKey, _Soundkey, _Event, _Listener)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return;
    }

    // set event
    channel.addEvent(_Soundkey, _Event, _Listener);
  }

  /**
   * Return true if the sound is currently playing
   * 
   * @param {string} _ChannelKey -Channel ID
   * @param {string} _Soundkey -Sound"s name
   */
  isPlaying(_ChannelKey, _Soundkey)
  {
    // Take sound to work with
    let channel = this._getChannel(_ChannelKey)

    // channel not found
    if(!channel)
    {
      return false;
    }

    // mute all
    return channel.isPlaying(_Soundkey);
  }

  /**
   * Stops all the sounds in the game
   */
  stopAll()
  {
    for(let i = 0; i < this.m_ChannelList.length; ++i)
    {
      this.m_ChannelList[i].stopAll();
    }
  }

  /**
   * Adds all audio loaded to the sound controller
   */
  addSounds()
  {
    // Add sounds with default config (Can be override when play)
    let audioData = window.stResMngr.m_Channels;
    for(let i = 0; i < audioData.length; ++i)
    {
      let channelId = audioData[i]._channel;
      let soundId = audioData[i]._sounds;

      // get chanel to work on
      let tempChannel = null;
      for(let i = 0; i < this.m_ChannelList.length; ++i)
      {
        if(this.m_ChannelList[i].m_Key == channelId + this.m_SceneKey)
        {
          tempChannel = this.m_ChannelList[i];
        } 
      }

      if(!tempChannel)
      {
        tempChannel = new stChannel(this.m_Scene);
        tempChannel.init(channelId + this.m_SceneKey);
        this.m_ChannelList.push(tempChannel);
      }

      for(let j = 0; j < soundId.length; ++j)
      {
        let tempSound = this.m_Scene.sound.add(soundId[j], SoundConfig);
        tempChannel.addSound(soundId[j], tempSound);
      }
    }
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Returns the channel requested by id (set in json) 
   * 
   * @param {string} _Key -Channel id 
   */
  _getChannel(_Key)
  {
    // avoid empty key
    if(_Key == "" || _Key == " " || _Key == "  ")
    {
      return null;
    }

    // Take channel to work with
    for(let i = 0; i < this.m_ChannelList.length; ++i)
    {
      if(this.m_ChannelList[i].m_Key == _Key + this.m_SceneKey)
      {
        return this.m_ChannelList[i];
      } 
    }

    if(getGameConfigParam("debugSound"))
    {
      console.warn("Channel id: " + _Key + "not found");
    }
    return null;
  }
}
