
import Phaser from 'phaser';

/**
 * First win message anim presentation stile in KO1 game. It will return a list of all created 
 * animation controller neded to anim it
 * 
 * @param {Phaser.GameObjects.Container} _Target 
 * @param {Object} _Config { 
 * _glowInDelay, _glowInEase, _glowInTime, _glowInScale, _glowInAlpha, _glowAnimKey,
 * 
 * _mgsInDelay, _mgsInEase, _mgsInPosY, _mgsInScale, _mgsInTime,
 * _mgsFitDelay, _mgsFitEase, _mgsFitPosY, _mgsFitScale, _mgsFitTime,
 *      
 * _showGlow,
 * 
 * _showAmount,
 * 
 * _amInDelay, _amInEase, _amInPosY, _amInScale, _amInTime,
 * _amCountTotal, _amCountTime, 
 * _amBounceInEase, _amBounceInScale, _amBounceInTime,
 * _amBounceFitEase, _amBounceFitScale, _amBounceFitTime,
 * 
 * _allFitDelay, _allFitEase, _allFitScale, _allFitTime,
 * _allOutDelay, _allOutEase, _allOutAlpha, _allOutScale, _allOutTime,
 * 
 * _onInStart, _onInComplete, _onInFitStart, _onInFitComplete,
 * _onAmBounceInStart, _onAmBounceInComplete, _onAmBounceOutStart, _onAmBounceOutComplete,
 * _onOutStart, _onOutComplete, _onOutFitStart, _onOutFitComplete 
 * }
 */
export const koWinMsg1 = (_Target, _Config) => {

  // Anim list
  let animList = [];

  // objects to work on
  let parent = null;
  let glow = null;
  let winMsg = null;
  let winAmount = null;
  let winMsgMask = null;
  let winAmountMask = null;
  if (_Config._showAmount) {
    parent = _Target.getAt(0);
    if (_Config._showGlow) {
      glow = parent.getAt(0);
      winMsg = parent.getAt(1);
      winAmount = parent.getAt(2);
      winMsgMask = parent.getAt(3);
      winAmountMask = parent.getAt(4);
    }
    else {
      winMsg = parent.getAt(0);
      winAmount = parent.getAt(1);
      winMsgMask = parent.getAt(2);
      winAmountMask = parent.getAt(3);
    }
  }
  else {
    parent = _Target.getAt(0);
    if (_Config._showGlow) {
      glow = parent.getAt(0);
      winMsg = parent.getAt(1);
      winMsgMask = parent.getAt(2);
    }
    else {
      winMsg = parent.getAt(0);
      winMsgMask = parent.getAt(1);
    }
  }

  // turn on target
  _Target.visible = true;

  // set first settings
  if (_Config._showGlow) {
    glow.visible = false;
  }
  winMsg.visible = false;
  winMsgMask.visible = false;
  if (_Config._showAmount) {
    winAmount.visible = false;
    winAmountMask.visible = false;
  }

  // target
  parent.setScale(1, 1);
  parent.setAlpha(1);

  // glow
  if (_Config._showGlow) {
    glow.setPosition(0, _Config._mgsFitPosY);
    glow.setScale(0.0, 0.0);
    glow.setAlpha(_Config._glowInAlpha);
  }

  // win mask
  winMsgMask.setScale(0, 0);
  winMsgMask.setPosition(0, 0);
  winMsgMask.setAlpha(1);

  // win message
  winMsg.setScale(0, 0);
  winMsg.setPosition(0, 0);
  winMsg.setAlpha(1);

  if (_Config._showAmount) {
    // amount mask
    winAmountMask.setScale(_Config._amInScale, _Config._amInScale);
    winAmountMask.setPosition(0, 0);
    winAmountMask.setAlpha(1);

    // amount message
    winAmount.setScale(_Config._amInScale, _Config._amInScale);
    winAmount.setPosition(0, 0);
    winAmount.setAlpha(1);
    winAmount.Amount = 0;
  }

  // Background Anim
  let bgAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    if (_Config._showGlow) {
      bgAnim.add({
        targets: glow,
        scaleX: _Config._glowInScale,
        scaleY: _Config._glowInScale,
        ease: _Config._glowInEase,
        duration: Math.max(_Config._glowInTime, 1),
        delay: _Config._glowInDelay,
        onStart: function () {
          glow.visible = true;
          glow.play(_Config._glowAnimKey, true, true);
        },
      });
    }
    animList.push(bgAnim);
  }

  // Bounce amount
  let abAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    if (_Config._showAmount) {
      abAnim.add({
        targets: [winAmount, winAmountMask],
        scaleX: _Config._amBounceInScale,
        scaleY: _Config._amBounceInScale,
        ease: _Config._amBounceInEase,
        duration: Math.max(_Config._amBounceInTime, 1),
        onStart: function () {
          if (_Config._onAmBounceInStart) {
            _Config._onAmBounceInStart();
          }
        },
        onComplete: function () {
          if (_Config._onAmBounceInComplete) {
            _Config._onAmBounceInComplete();
          }
        }
      });
      abAnim.add({
        targets: [winAmount, winAmountMask],
        scaleX: _Config._amBounceFitScale,
        scaleY: _Config._amBounceFitScale,
        ease: _Config._amBounceFitEase,
        duration: Math.max(_Config._amBounceFitTime, 1),
        onStart: function () {
          if (_Config._onAmBounceOutStart) {
            _Config._onAmBounceOutStart();
          }
        },
        onComplete: function () {
          if (_Config._onAmBounceOutComplete) {
            _Config._onAmBounceOutComplete();
          }
        }
      });
    }
    animList.push(abAnim);
  }

  // Grow amount
  let agAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    if (_Config._showAmount) {
      agAnim.add({
        targets: winAmount,
        Amount: _Config._amCountTotal,
        duration: Math.max(_Config._amCountTime, 1),
        onUpdate: function () {
          winAmount.setString(window.stGameCtr.formatToCurrency(winAmount.Amount));
          winAmountMask.setString(winAmount.getString());
        },
        onComplete: function () {
          abAnim.play();
        }
      });
    }
    animList.push(agAnim);
  }

  // In Amount
  let aAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    if (_Config._showAmount) {
      aAnim.add({
        targets: [winAmount, winAmountMask],
        scaleX: 1,
        scaleY: 1,
        y: _Config._amInPosY,
        alpha: 0,
        ease: _Config._amInEase,
        duration: Math.max(_Config._amInTime, 1),
        delay: _Config._amInDelay,
        onStart: function () {
          winAmount.visible = true;
          winAmountMask.visible = true;
          agAnim.play();
        },
        onUpdate: function () {
          winAmount.setAlpha(1);
        },
      });
    }
    animList.push(aAnim);
  }

  // Hide all anim
  let haAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    haAnim.add({
      targets: parent,
      scaleX: _Config._allFitScale,
      scaleY: _Config._allFitScale,
      ease: _Config._allFitEase,
      duration: Math.max(_Config._allFitTime, 1),
      onStart: function () {
        if (_Config._onOutFitStart) {
          _Config._onOutFitStart();
        }
      },
      onComplete: function () {
        if (_Config._onOutFitComplete) {
          _Config._onOutFitComplete();
        }
      },
      delay: _Config._allFitDelay
    });
    haAnim.add({
      targets: parent,
      scaleX: _Config._allOutScale,
      scaleY: _Config._allOutScale,
      alpha: _Config._allOutAlpha,
      ease: _Config._allOutEase,
      duration: Math.max(_Config._allOutTime, 1),
      onStart: function () {
        if (_Config._onOutStart) {
          _Config._onOutStart();
        }
      },
      onComplete: function () {
        if (_Config._onOutComplete) {
          _Config._onOutComplete();
        }
        if (_Config._showGlow) {
          glow.stop();
        }
      },
      delay: _Config._allOutDelay
    });
    animList.push(haAnim);
  }

  // Message anim
  let msgAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    msgAnim.add({
      targets: [winMsg, winMsgMask],
      scaleX: _Config._mgsInScale,
      scaleY: _Config._mgsInScale,
      y: _Config._mgsInPosY,
      alpha: 0,
      ease: _Config._mgsInEase,
      duration: Math.max(_Config._mgsInTime, 1),
      onStart: function () {
        if (_Config._onInStart) {
          _Config._onInStart();
        }
        bgAnim.play();
        winMsg.visible = true;
        winMsgMask.visible = true;
      },
      onComplete: function () {
        if (_Config._onInComplete) {
          _Config._onInComplete();
        }
      },
      onUpdate: function () { winMsg.setAlpha(1) },
      delay: _Config._mgsInDelay
    });
    msgAnim.add({
      targets: [winMsg, winMsgMask],
      scaleX: _Config._mgsFitScale,
      scaleY: _Config._mgsFitScale,
      y: _Config._mgsFitPosY,
      ease: _Config._mgsFitEase,
      duration: Math.max(_Config._mgsFitTime, 1),
      onStart: function () {
        if (_Config._onInFitStart) {
          _Config._onInFitStart();
        }
        aAnim.play();
      },
      onComplete: function () {
        if (_Config._onInFitComplete) {
          _Config._onInFitComplete();
        }
        haAnim.play();
      },
      delay: _Config._mgsFitDelay
    });
    animList.push(msgAnim);
  }

  msgAnim.play();
  return animList;
}

/**
 * Second win message anim presentation stile in KO1 game. It will return a list of all created 
 * animation controller neded to anim it
 * 
 * @param {Phaser.GameObjects.Container} _Target 
 * @param {Object} _Config { 
 * _glowInDelay, _glowInEase, _glowInTime, _glowInScale, _glowInAlpha, _glowAnimKey,
 * 
 * _allInDelay, _allInEase, _allInScale, _allInTime,
 * 
 * _showGlow
 * 
 * _showAmount,
 * _amTotal,
 * 
 * _msgPosY, _amountPosY,
 * 
 * _allFitDelay, _allFitEase, _allFitScale, _allFitTime,
 * _allOutDelay, _allOutEase, _allOutAlpha, _allOutScale, _allOutTime,
 * 
 * _onInStart, _onInComplete,
 * _onOutStart, _onOutComplete, _onOutFitStart, _onOutFitComplete 
 * }
 */
export const koWinMsg2 = (_Target, _Config) => {

  // Anim list
  let animList = [];

  // objects to work on
  let parent = null;
  let glow = null;
  let winMsg = null;
  let winAmount = null;
  let winMsgMask = null;
  let winAmountMask = null;
  if (_Config._showAmount) {
    parent = _Target.getAt(0);
    if (_Config._showGlow) {
      glow = parent.getAt(0);
      winMsg = parent.getAt(1);
      winAmount = parent.getAt(2);
      winMsgMask = parent.getAt(3);
      winAmountMask = parent.getAt(4);
    }
    else {
      winMsg = parent.getAt(0);
      winAmount = parent.getAt(1);
      winMsgMask = parent.getAt(2);
      winAmountMask = parent.getAt(3);
    }
  }
  else {
    parent = _Target.getAt(0);
    if (_Config._showGlow) {
      glow = parent.getAt(0);
      winMsg = parent.getAt(1);
      winMsgMask = parent.getAt(2);
    }
    else {
      winMsg = parent.getAt(0);
      winMsgMask = parent.getAt(1);
    }
  }

  // turn on target
  _Target.visible = true;

  // set first settings
  if (_Config._showGlow) {
    glow.visible = false;
  }
  winMsg.visible = false;
  winMsgMask.visible = false;
  if (_Config._showAmount) {
    winAmount.visible = false;
    winAmountMask.visible = false;
  }

  // target
  parent.setScale(_Config._allInScale, _Config._allInScale);
  parent.setAlpha(1);

  if (_Config._showGlow) {
    // glow
    glow.setPosition(0, _Config._msgPosY);
    glow.setScale(0.0, 0.0);
    glow.setAlpha(_Config._glowInAlpha);
  }

  // win mask
  winMsgMask.setScale(1, 1);
  winMsgMask.setPosition(0, _Config._msgPosY);
  winMsgMask.setAlpha(1);

  // win message
  winMsg.setScale(1, 1);
  winMsg.setPosition(0, _Config._msgPosY);
  winMsg.setAlpha(1);

  if (_Config._showAmount) {
    // amount mask
    winAmountMask.setScale(1, 1);
    winAmountMask.setPosition(0, _Config._amountPosY);
    winAmountMask.setAlpha(1);
    winAmountMask.setString(_Config._amTotal.toString());

    // amount message
    winAmount.setScale(1, 1);
    winAmount.setPosition(0, _Config._amountPosY);
    winAmount.setAlpha(1);
    winAmount.setString(_Config._amTotal.toString());
  }

  // Background Anim
  let bgAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    if (_Config._showGlow) {
      bgAnim.add({
        targets: glow,
        scaleX: _Config._glowInScale,
        scaleY: _Config._glowInScale,
        ease: _Config._glowInEase,
        duration: Math.max(_Config._glowInTime, 1),
        delay: _Config._glowInDelay,
        onStart: function () {
          glow.visible = true;
          glow.play(_Config._glowAnimKey, true, true);
        },
      });
    }
    animList.push(bgAnim);
  }

  // Hide all anim
  let haAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    haAnim.add({
      targets: parent,
      scaleX: _Config._allFitScale,
      scaleY: _Config._allFitScale,
      ease: _Config._allFitEase,
      duration: Math.max(_Config._allFitTime, 1),
      onStart: function () {
        if (_Config._onOutFitStart) {
          _Config._onOutFitStart();
        }
      },
      onComplete: function () {
        if (_Config._onOutFitComplete) {
          _Config._onOutFitComplete();
        }
      },
      delay: _Config._allFitDelay
    });
    haAnim.add({
      targets: parent,
      scaleX: _Config._allOutScale,
      scaleY: _Config._allOutScale,
      alpha: _Config._allOutAlpha,
      ease: _Config._allOutEase,
      duration: Math.max(_Config._allOutTime, 1),
      onStart: function () {
        if (_Config._onOutStart) {
          _Config._onOutStart();
        }
      },
      onComplete: function () {
        if (_Config._onOutComplete) {
          _Config._onOutComplete();
        }
        if (_Config._showGlow) {
          glow.stop();
        }
      },
      delay: _Config._allOutDelay
    });
    animList.push(haAnim);
  }

  // In All
  let aAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  {
    aAnim.add({
      targets: (_Config._showAmount ? [parent, winMsgMask, winAmountMask] : [parent, winMsgMask]),
      scaleX: 1,
      scaleY: 1,
      alpha: 0,
      ease: _Config._allInEase,
      duration: Math.max(_Config._allInTime, 1),
      delay: _Config._allInDelay,
      onStart: function () {
        if (_Config._onInStart) {
          _Config._onInStart();
        }
        winMsg.visible = true;
        winMsgMask.visible = true;
        if (_Config._showAmount) {
          winAmount.visible = true;
          winAmountMask.visible = true;
        }
        bgAnim.play();
      },
      onUpdate: function () {
        parent.setAlpha(1);
      },
      onComplete: function () {
        if (_Config._onInComplete) {
          _Config._onInComplete();
        }
        haAnim.play();
      }
    });
    animList.push(aAnim);
  }

  aAnim.play();
  return animList;
}

/**
 * First win message anim presentation stile in KO3 game. It will return a list of all created 
 * animation controller neded to anim it
 * 
 * @param {Phaser.GameObjects.Container} _Target 
 * @param {Object} _Config { 
 * _glowInDelay, _glowInEase, _glowInTime, _glowInScale, _glowInAlpha, _glowAnimKey,
 * 
 * _mgsInDelay, _mgsInEase, _mgsInPosY, _mgsInScale, _mgsInTime,
 * _mgsFitDelay, _mgsFitEase, _mgsFitPosY, _mgsFitScale, _mgsFitTime,
 *      
 * _showGlow,
 * 
 * _showAmount,
 * 
 * _amInDelay, _amInEase, _amInPosY, _amInScale, _amInTime,
 * _amCountTotal, _amCountTime, 
 * _amBounceInEase, _amBounceInScale, _amBounceInTime,
 * _amBounceFitEase, _amBounceFitScale, _amBounceFitTime,
 * 
 * _allFitDelay, _allFitEase, _allFitScale, _allFitTime,
 * _allOutDelay, _allOutEase, _allOutAlpha, _allOutScale, _allOutTime,
 * 
 * _onInStart, _onInComplete, _onInFitStart, _onInFitComplete,
 * _onAmBounceInStart, _onAmBounceInComplete, _onAmBounceOutStart, _onAmBounceOutComplete,
 * _onOutStart, _onOutComplete, _onOutFitStart, _onOutFitComplete 
 * }
 */
 export const koWinMsg3 = (_Target, _Config) => {

  // Anim list
  let animList = [];

  // objects to work on
  let parent = null;
  let glow = null;
  let winMsg = null;
  let winMsg2 = null;
  let winAmount = null;
  if (_Config._showAmount) {
    parent = _Target.getAt(0);
    if (_Config._showGlow) {
      glow = parent.getAt(0);
      winMsg = parent.getAt(1);
      winMsg2 = parent.getAt(2);
      winAmount = parent.getAt(3);
    }
    else {
      winMsg = parent.getAt(0);
      winMsg2 = parent.getAt(1);
      winAmount = parent.getAt(2);
    }
  }
  else {
    parent = _Target.getAt(0);
    if (_Config._showGlow) {
      glow = parent.getAt(0);
      winMsg = parent.getAt(1);
      winMsg2 = parent.getAt(2);
    }
    else {
      winMsg = parent.getAt(0);
      winMsg2 = parent.getAt(1);
    }
  }

  // turn on target
  _Target.visible = true;

  // set first settings
  if (_Config._showGlow) {
    glow.setPosition(0, _Config._glowAnimYOffset);
    glow.setScale(_Config._glowInScale);
    glow.visible = false;
  }
  winMsg.setScale(0,0);
  winMsg.visible = false;
  winMsg2.setScale(0,0);
  winMsg2.visible = false;  
  if (_Config._showAmount) {
    winAmount.visible = false;
  }

  let dummy = { scaleX: 0, scaleY: 0 };

  // Configure first text animation
  let _FirstTextAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();

  // Show section
  if (_Config._ShowTime >= 0) {
    _FirstTextAnim.add(
    {
      targets: winMsg,
      scaleX: _Config._ShowScale,
      scaleY: _Config._ShowScale,
      ease: _Config._ShowEase,
      duration: Math.max(_Config._ShowTime, 1),
      onStart: function () {
        _SecondTextAnim.play();
        if(_Config._showGlow)
        {
          glow.visible = true;
          glow.play(_Config._glowAnimKey, true, true);
        }
        winMsg.visible = true;
        if (_Config._OnFirstTextStart) {
          _Config._OnFirstTextStart();
        }
      },
      onComplete: function () {
        if (_Config._OnFirstTextComplete) {
          _Config._OnFirstTextComplete();
        }
      }
    });
  }
  else {
    _FirstTextAnim.add(
    {
      targets: dummy,
      scaleX: 1,
      scaleY: 1,
      ease: "linear",
      duration: 1,
      onStart: function () {
        winMsg.visible = true;
        if (_Config._OnFirstTextStart) {
          _Config._OnFirstTextStart();
        }
      },
      onComplete: function () {
        if (_Config._OnFirstTextComplete) {
          _Config._OnFirstTextComplete();
        }
      }
    });
  }

  // Grow scale section
  if (_Config._GrowTime >= 0) {
    _FirstTextAnim.add(
    {
      targets: winMsg,
      scaleX: _Config._GrowScale,
      scaleY: _Config._GrowScale,
      ease: _Config._GrowEase,
      duration: Math.max(_Config._GrowTime, 1),
      onStart: function () {
        if (_Config._OnGrowStart) {
          _Config._OnGrowStart();
        }
      },
      onComplete: function() {
        if(_Config._showAmount) {
          winAmount.visible = true;
          _AmountAnim.play();
        }
        if (_Config._OnGrowComplete) {
          _Config._OnGrowComplete();
        }
      }
    });
  }
  animList.push(_FirstTextAnim);

  // Configure second text animation
  let _SecondTextAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
    
  // Show section
  if (_Config._ShowTime >= 0) {
    _SecondTextAnim.add(
    {
      targets: winMsg2,
      scaleX: _Config._ShowScale,
      scaleY: _Config._ShowScale,
      ease: _Config._ShowEase,
      duration: Math.max(_Config._ShowTime, 1),
      delay: _Config._ShowTime * 0.25,
      onStart: function () {
        winMsg2.visible = true;
        if(_Config._OnSecondTextStart)
        {
          _Config._OnSecondTextStart();
        }
      },
      onComplete: function () {
        if(_Config._OnSecondTextComplete)
        {
          _Config._OnSecondTextComplete();
        }
      }
    });
  }
  else {
    _SecondTextAnim.add(
    {
      targets: dummy,
      scaleX: 1,
      scaleY: 1,
      ease: "linear",
      duration: 1,
      onStart: function () {
        winMsg2.visible = true;
        if(_Config._OnSecondTextStart)
        {
          _Config._OnSecondTextStart();
        }
      },
      onComplete: function () {
        if(_Config._OnSecondTextComplete)
        {
          _Config._OnSecondTextComplete();
        }
      }
    });
  }

  // Grow scale section
  if (_Config._GrowTime >= 0) {
    _SecondTextAnim.add(
    {
      targets: winMsg2,
      scaleX: _Config._GrowScale,
      scaleY: _Config._GrowScale,
      ease: _Config._GrowEase,
      duration: Math.max(_Config._GrowTime, 1),
    });
  }
  animList.push(_SecondTextAnim);

  // Create timeline
  let _AmountAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();

  if(_Config._showAmount)
  {
    // Ad amount value
    winAmount.Amount = new Number(_Config._InitAmount);

    // Grow amount animation
    if(_Config._floatNumbers)
    {
      // Grow amount animation
      _AmountAnim.add(
      {
        targets: winAmount,
        Amount: _Config._EndAmount,
        duration: Math.max(_Config._Time, 1),
        completeDelay: _Config._amountBounce ? 0 : 1500,
        onStart: function () {
          if (_Config._OnAmountStart) {
            _Config._OnAmountStart();
          }
        },
        onUpdate: function () {
          winAmount.setString(window.stGameCtr.formatToCurrency(winAmount.Amount));
          if(_Config._OnAmountUpdate) {
            _Config._OnAmountUpdate();
          }
        },
        onComplete: function () {
          if(_Config._amountBounce) {
            abAnim.play();
          }
          else { 
            winAmount.visible = false; 
          }
          if(_Config._OnAmountComplete) {
            _Config._OnAmountComplete();
          }
        }
      });
    }
    else
    {
      let lastAmount = winAmount.Amount;
      _AmountAnim.add(
      {
        targets: winAmount,
        Amount: _Config._EndAmount,
        duration: Math.max(_Config._Time, 1),
        completeDelay: _Config._amountBounce ? 0 : 1500,
        onStart: function () {
          if (_Config._OnAmountStart) {
            _Config._OnAmountStart();
          }
        },
        onUpdate: function () {
          if(parseInt(winAmount.Amount) != lastAmount)
          {
            if (_Config._OnAmountChange) {
              _Config._OnAmountChange();
            }
            lastAmount = parseInt(winAmount.Amount);
          }
          
          winAmount.setString(parseInt(winAmount.Amount));
          if (_Config._OnAmountUpdate) {
            _Config._OnAmountUpdate();
          }
        },
        onComplete: function () {
          if(_Config._amountBounce) {
            abAnim.play();
          }
          else { 
            winAmount.visible = false; 
          }
          if(_Config._OnAmountComplete) {
            _Config._OnAmountComplete();
          }
        }
      });
    }
    animList.push(_AmountAnim);

    // Bounce amount
    let abAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();

    if(_Config._amountBounce && _Config._showAmount)
    {
      abAnim.add({
        targets: winAmount,
        scaleX: _Config._amBounceInScale,
        scaleY: _Config._amBounceInScale,
        ease: _Config._amBounceInEase,
        duration: Math.max(_Config._amBounceInTime, 1),
        onStart: function () {
          if (_Config._onAmBounceInStart) {
            _Config._onAmBounceInStart();
          }
        },
        onComplete: function () {
          if (_Config._onAmBounceInComplete) {
            _Config._onAmBounceInComplete();
          }
        }
      });
      abAnim.add({
        targets: winAmount,
        scaleX: _Config._amBounceFitScale,
        scaleY: _Config._amBounceFitScale,
        ease: _Config._amBounceFitEase,
        duration: Math.max(_Config._amBounceFitTime, 1),
        completeDelay: 1500,
        onStart: function () {
          if (_Config._onAmBounceOutStart) {
            _Config._onAmBounceOutStart();
          }
        },
        onComplete: function () {
          if (_Config._onAmBounceOutComplete) {
            _Config._onAmBounceOutComplete();
          }
        }
      });
      animList.push(abAnim);
    }
  }
  
  _FirstTextAnim.play();
  return animList;
}

/**
 * Animation to disappear chests in bonus game
 * 
 * @param {Phaser.GameObjects.Container} _Target 
 * @param {Object} _Config  
 * 
 * Variables
 * _numberOfChests, _hpcYOffset, _hpcBounceInEase, _hpcBounceInTime, _hpcBounceOutEase,
 * _hpcBounceOutTime, _hpcInStartDelay
 * 
 * Callbacks
 * _onHpcInStart, _onHpcInComplete, _onHpcOutStart, _onHpcLastOutComplete
 */
export const hidePrizeChests = (_Target, _Config) => {
  // Anim list
  let animList = [];

  // Set animation
  if(_Config._numberOfChests)
  {
    for(let i = 0; i < _Config._numberOfChests; ++i)
    {
      // Configure first text animation
      let dpcAnim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
      let chest = _Target.getAt(i);

      dpcAnim.add({
        targets: chest,
        y: chest.y - _Config._hpcYOffset,
        ease: _Config._hpcBounceInEase,
        duration: Math.max(_Config._hpcBounceInTime, 1),
        delay: _Config._hpcInStartDelay * i,
        onStart: function () {
          if (_Config._onHpcInStart) {
            _Config._onHpcInStart();
          }
        },
        onComplete: function () {
          if (_Config._onHpcInComplete) {
            _Config._onHpcInComplete();
          }
        }
      });
  
      dpcAnim.add({
        targets: chest,
        y: chest.y + _Config._hpcYOffset,
        alpha: 0,
        ease: _Config._hpcBounceOutEase,
        duration: Math.max(_Config._hpcBounceOutTime, 1),
        onStart: function () {
          if (_Config._onHpcOutStart) {
            _Config._onHpcOutStart();
          }
        },
        onComplete: function () {
          if (_Config._onHpcLastOutComplete && i == _Config._numberOfChests - 1) {
            _Config._onHpcLastOutComplete();
          }
        }
      });
      animList.push(dpcAnim);
      dpcAnim.play();
    }
  }

  return animList;
}

/**
 * Animation to grow
 * 
 * @param {Phaser.GameObjects.Container} _Target 
 * @param {Object} _Config  
 * 
 * Variables
 * _initScale, _endScale, _ease, _time
 * 
 * Callbacks
 * _OnStart, _OnComplete
 */
export const growAnim = (_Target, _Config) => {
  // Create timeline
  let _Anim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();

  // Set initial values
  _Target.setScale(_Config._initScale);

  // Grow animation
  _Anim.add(
  {
    targets: _Target,
    scale: _Config._endScale,
    ease: _Config._ease,
    duration: Math.max(_Config._time, 1),
    repeat: 0,
    onStart: function () {
      if (_Config._OnStart) {
        _Config._OnStart();
      }
    },
    onComplete: function () {
      if (_Config._OnComplete) {
        _Config._OnComplete();
      }
    }
  });
  _Anim.play();

  return _Anim;
}

/**
 * Animation show prize bonus text
 * 
 * @param {Phaser.GameObjects.Container} _Target 
 * @param {Object} _Config  
 * 
 * Variables
 * _initPosY, _endPosY, _initAlpha, _endAlpha, _ease, _duration, _delay, _completeDelay
 * 
 * Callbacks
 * _OnStart, _OnComplete
 */
export const showPrizeTextAnim = (_Target, _Config) => {
  // Create timeline
  let _Anim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();

  // Set initial values
  _Target.setPosition(0, _Config._initPosY);
  _Target.setAlpha(_Config._initAlpha);

  // Grow animation
  _Anim.add(
  {
    targets: _Target,
    alpha: _Config._endAlpha,
    y: _Config._endPosY,
    ease: _Config._ease,
    duration: Math.max(_Config._duration, 1),
    delay: Math.max(_Config._delay, 1),
    completeDelay: Math.max(_Config._completeDelay, 1),
    repeat: 0,
    onStart: function () {
      if (_Config._OnStart) {
        _Config._OnStart();
      }
    },
    onComplete: function () {
      if (_Config._OnComplete) {
        _Config._OnComplete();
      }
    }
  });
  _Anim.play();

  return _Anim;
}
