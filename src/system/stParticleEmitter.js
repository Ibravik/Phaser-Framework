
import Phaser from "phaser";
import stParticle from "./stParticle";
import { rand } from "../utilities/stUtilities";

/**
 * @classdesc
 * Emitter class
 *
 * @class stParticleEmitter
 */
export default class extends Phaser.GameObjects.Particles.ParticleEmitter
{
  /**
   * Constructor.
   *
   * @param {Phaser.GameObjects.Particles} _System
   */
  constructor (_System)
  {
    /**
     * Default class constructor
     */
    super(_System.m_System, _System.m_Config);
  
    /**
     * Particle manager
     * 
     * @name m_System
     * @type {Phaser.GameObjects.Particles}
     */
    this.m_System = _System;

    /**
     * Anim frame Index
     * 
     * @name m_FrameIndex
     * @type {Number}
     */
    this.m_FrameIndex = 0;

    /**
     * If enabled, particles will loop "m_EmitZoneLoopTimes" times
     * 
     * @name m_EnableLoopTimes
     * @type {Boolean}
     */
    this.m_EnableLoopTimes = this._setEmitZoneLoopEnableFlag();

    /**
     * Number of loop times the particles need to be fired
     * 
     * @name m_EmitZoneLoopTimes
     * @type {Number}
     */
    this.m_EmitZoneLoopTimes = this._setEmitZoneLoopTimes();

    /**
     * Current index of the active emit zone loop
     * 
     * @name m_EmitZoneActiveLoopIndex
     * @type {Number}
     */
    this.m_EmitZoneActiveLoopIndex = 0;

    // update the time in emiter op objects
    this._updateEmiterOP(_System.m_Config);
  }

  /************************************************************************/
	/* Public class fn                                                      */
  /************************************************************************/
  /**
   * Emits particles at a given position (or the emitter's current position).
   *
   * @method Phaser.GameObjects.Particles.ParticleEmitter#emitParticle
   * @since 3.0.0
   *
   * @param {integer} [count=this.quantity] - The number of Particles to emit.
   * @param {number} [x=this.x] - The x coordinate to emit the Particles from.
   * @param {number} [y=this.x] - The y coordinate to emit the Particles from.
   *
   * @return {Phaser.GameObjects.Particles.Particle} The most recently emitted Particle.
   *
   * @see Phaser.GameObjects.Particles.Particle#fire
   */
  emitParticle(count, x, y)
  {
    if (this.atLimit())
    {
      return;
    }

    if (count === undefined)
    {
      count = this.quantity.onEmit();
    }

    let dead = this.dead;
    let particle = null;

    for (let i = 0; i < count; i++)
    {
      particle = dead.pop();

      // Adjust to allow the emition on the edge of emition zone in a controlated way(not loop only)
      if (this.emitZone)
      {
        if(this.m_EnableLoopTimes && this.emitZone.counter == this.emitZone._length - 1) 
        {
          if (++this.m_EmitZoneActiveLoopIndex >= this.m_EmitZoneLoopTimes)
          {
            this.emitZone.counter = 0;
            this.m_EmitZoneActiveLoopIndex = 0;
            this.m_System.m_ActiveFlag = false;
            this.stop();
            return;
          }
        }
      }

      if (!particle)
      {
        particle = new stParticle(this);
      }

      particle.fire(x, y);

      if(this.m_System.m_Style["animated"] != null && 
         this.m_System.m_Style["animated"] != undefined)
      {
        particle.m_Animated = this.m_System.m_Style["animated"];
      }
      
      particle.m_Index = 0;
      if(particle.m_Animated)
      {
        if(this.m_System.m_Style["animRand"])
        {
          particle.m_Index = rand(0, this.m_System.m_Anim.frames.length - 1); 
        }
      }
      else
      {
        if(this.m_System.m_Style["frameRand"])
        {
          particle.m_Index = rand(0, this.m_System.m_Anim.frames.length - 1); 
        }
        else if(this.m_System.m_Style["frameLinear"])
        {
          particle.m_Index = this.m_FrameIndex++;
          this.m_FrameIndex = (this.m_FrameIndex >= this.m_System.m_Anim.frames.length ? 
                               0 : this.m_FrameIndex);
        }
        else if(this.m_System.m_Style["frameStatic"] &&
                this.m_System.m_Style["frame"])
        {
          particle.m_Index = this.m_System.m_Style["frame"] - 1;
        }
      }
      particle.frame = this.m_System.m_Anim.frames[particle.m_Index].frame;

      if(this.particleBringToTop)
      {
        this.alive.push(particle);
      }
      else
      {
        this.alive.unshift(particle);
      }

      if(this.emitCallback)
      {
        this.emitCallback.call(this.emitCallbackScope, particle, this);
      }

      if(this.atLimit())
      {
        break;
      }
    }

    return particle;
  }

  /**
   * An `onUpdate` callback that returns an eased value between the
   * {@link Phaser.GameObjects.Particles.EmitterOp#start} and {@link Phaser.GameObjects.Particles.EmitterOp#end}
   * range.
   *
   * @method Phaser.GameObjects.Particles.EmitterOp#easeValueUpdate
   * @since 3.0.0
   *
   * @param {Phaser.GameObjects.Particles.Particle} particle - The particle.
   * @param {string} key - The name of the property.
   * @param {number} t - The T value (between 0 and 1)
   *
   * @return {number} The new value of the property.
   */
  easeValueUpdate(particle, key, t)
  {
    let data = particle.data[key];
    let time = (data.loop ? t * data.scale : Math.min(t * data.scale, 1));
    let ease = this.ease(time);
    let value = 0;
   
    if(data.hexaFormat)
    {
      // here, we just manage each color hcanel like a single number, an then move the bits to 
      // set in the correct position to the add op
      let r = ((((data.maxR - data.minR) * ease + data.minR) | 0) << 16); // max == ff0000 / 16,711,680
      let g = (((data.maxG - data.minG) * ease + data.minG) | 0) << 8; // max == ff00 / 65,280 
      let b = (((data.maxB - data.minB) * ease + data.minB) | 0); // max == ff / 255 

      value = r + g + b;
    }
    else
    {
      value = (data.max - data.min) * ease + data.min;
    }
    
    return value;
  }

  /**
   * An `onEmit` callback that returns a value between the {@link Phaser.GameObjects.Particles.EmitterOp#start} and
   * {@link Phaser.GameObjects.Particles.EmitterOp#end} range.
   *
   * @method Phaser.GameObjects.Particles.EmitterOp#randomRangedValueEmit
   * @since 3.0.0
   *
   * @param {Phaser.GameObjects.Particles.Particle} particle - The particle.
   * @param {string} key - The key of the property.
   *
   * @return {number} The new value of the property.
   */
  randomRangedValueEmit(particle, key)
  {
    let min = Phaser.Math.FloatBetween(this.start, this.end);
    let max = Phaser.Math.FloatBetween(min, this.end);

    if(particle && particle.data[key])
    {
      let data = particle.data[key];

      data.min = min;
      data.max = max;
      data.scale = this.time;
      data.loop = this.loop;
      data.hexaFormat = key.includes("tint");

      if(data.hexaFormat)
      {
        let result = (data.min | 0).toString(16);
        while(result.length < 6)
        {
          result = "0" + result;
        }
        data.minR = parseInt(result.slice(0, result.length - 4), 16);
        data.minG = parseInt(result.slice(result.length - 4, result.length - 2), 16);
        data.minB = parseInt(result.slice(result.length - 2), 16);

        result = (data.max | 0).toString(16);
        while(result.length < 6)
        {
          result = "0" + result;
        }
        data.maxR = parseInt(result.slice(0, result.length - 4), 16);
        data.maxG = parseInt(result.slice(result.length - 4, result.length - 2), 16);
        data.maxB = parseInt(result.slice(result.length - 2), 16);
      }
    }
    
    return min;
  }

  /**
   * An `onEmit` callback that returns a stepped value between the
   * {@link Phaser.GameObjects.Particles.EmitterOp#start} and {@link Phaser.GameObjects.Particles.EmitterOp#end}
   * range.
   *
   * @method Phaser.GameObjects.Particles.EmitterOp#steppedEmit
   * @since 3.0.0
   *
   * @return {number} The new value of the property.
   */
  steppedEmit()
  {
    let current = this.counter;
    let next = this.counter + (this.end - this.start) / this.steps;
    let counter = Phaser.Math.Wrap(next, this.start, this.end);
    this.counter = (isNaN(counter) || counter == undefined || counter == null ? 0 : counter);
    
    return current;
  }

  /**
   * An `onEmit` callback for an eased property.
   *
   * It prepares the particle for easing by {@link Phaser.GameObjects.Particles.EmitterOp#easeValueUpdate}.
   *
   * @method Phaser.GameObjects.Particles.EmitterOp#easedValueEmit
   * @since 3.0.0
   *
   * @param {Phaser.GameObjects.Particles.Particle} particle - The particle.
   * @param {string} key - The name of the property.
   *
   * @return {number} {@link Phaser.GameObjects.Particles.EmitterOp#start}, as the new value of the property.
   */
  easedValueEmit(particle, key)
  {
    if(particle && particle.data[key])
    {
      let data = particle.data[key];

      data.min = this.start;
      data.max = this.end;
      data.scale = this.time;
      data.loop = this.loop;
      data.hexaFormat = key.includes("tint");

      if(data.hexaFormat)
      {
        let result = (data.min | 0).toString(16);
        while(result.length < 6)
        {
          result = "0" + result;
        }
        data.minR = parseInt(result.slice(0, result.length - 4), 16);
        data.minG = parseInt(result.slice(result.length - 4, result.length - 2), 16);
        data.minB = parseInt(result.slice(result.length - 2), 16);

        result = (data.max | 0).toString(16);
        while(result.length < 6)
        {
          result = "0" + result;
        }
        data.maxR = parseInt(result.slice(0, result.length - 4), 16);
        data.maxG = parseInt(result.slice(result.length - 4, result.length - 2), 16);
        data.maxB = parseInt(result.slice(result.length - 2), 16);
      }
    }

    return this.start;
  }

  /************************************************************************/
	/* Private class fn                                                     */
  /************************************************************************/
  /**
   * Update the emiter op time and fn elements
   * 
   * @param {Object} _Config
   */
  _updateEmiterOP(_Config)
  {
    for(let i = 0; i < this.configOpMap.length; i++)
    {
      // prop to work on
      let id = this.configOpMap[i];
      let op = this[id];

      // avoid unused OP
      if(op == undefined || op == null)
      {
        continue;
      }

      // update fn
      if(op.onUpdate.name == "easeValueUpdate")
      {
        op.onUpdate = this.easeValueUpdate.bind(op);
        op.time = _Config[id]["time"];
        op.loop = _Config[id]["loop"];
      }

      // emit fn
      if(op.onEmit.name == "randomRangedValueEmit")
      {
        op.onEmit = this.randomRangedValueEmit.bind(op);
      }
      else if(op.onEmit.name == "easedValueEmit")
      {
        op.onEmit = this.easedValueEmit.bind(op);
      }
      else if(op.onEmit.name == "steppedEmit")
      {
        op.onEmit = this.steppedEmit.bind(op);
      }
    }
  }

  /**
   * Sets the loop times of the emit zone
   */
  _setEmitZoneLoopTimes()
  {
    if(this.m_System.m_Config.hasOwnProperty("emitZoneData"))
    {
      if(this.m_System.m_Config["emitZoneData"].hasOwnProperty("type"))
      {
        if(this.m_System.m_Config["emitZoneData"]["type"] == "edge")
        {
          return this.m_EmitZoneLoopTimes = Math.max(
                              parseInt(this.m_System.m_Config["emitZoneData"]["loopTimes"]), 1);
        }
      }
    }
    return 1;
  }

  /**
   * Sets loop times flag
   */
  _setEmitZoneLoopEnableFlag()
  {
    if(this.m_System.m_Config.hasOwnProperty("emitZoneData"))
    {
      if(this.m_System.m_Config["emitZoneData"].hasOwnProperty("type"))
      {
        if(this.m_System.m_Config["emitZoneData"]["type"] == "edge")
        {
          return this.m_System.m_Config["emitZoneData"]["enableLoop"];
        }
      }
    }
    return false;
  }
}
