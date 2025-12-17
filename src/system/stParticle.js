
import Phaser from "phaser";

/**
 * @classdesc
 * Particle class that can handle animations.
 *
 * @class stParticle
 */
export default class extends Phaser.GameObjects.Particles.Particle
{
  /**
   * Constructor.
   *
   * @param {Phaser.GameObjects.Particles.ParticleEmitter} _Emitter 
   *                                                                
   */
  constructor (_Emitter)
  {
    /**
     * Constructor.
     *
     * @param {Phaser.GameObjects.Particles.ParticleEmitter} 
     */
    super(_Emitter);

    /**
     * Time counter
     * 
     * @name m_Time
     * @type {number}
     */
    this.m_Time = 0;

    /**
     * Frame index
     * 
     * @name m_Index
     * @type {number}
     */
    this.m_Index = 0;

    /**
     * Animation for each particle of this emitter
     * 
     * @name m_Anim
     * @type {Phaser.Animations.Animation}
     */
    this.m_Anim = _Emitter.m_System.m_Anim;

    /**
     * assign animation
     * 
     * @name m_Animated
     * @type {Boolean}
     */
    this.m_Animated = true;
  }

  /************************************************************************/
	/* Public class fn                                                      */
  /************************************************************************/
  /**
   * The main update method for this Particle.
   * 
   * @param {number} delta -The delta time in ms.
   * @param {number} step -The delta value divided by 1000.
   * @param {array} processors -An optional array of update processors.
   */
  update (delta, step, processors)
  {
    var result = super.update(delta, step, processors);
    
    if(this.m_Animated)
    {
      this.m_Time += delta;
      if (this.m_Time >= this.m_Anim.msPerFrame)
      {
        this.m_Index = (this.m_Index >= this.m_Anim.frames.length) ? 0 : this.m_Index;
        this.frame = this.m_Anim.frames[this.m_Index].frame;
        
        this.m_Time = 0;
        this.m_Index++;
      }
    }
    
    return result;
  }
}
