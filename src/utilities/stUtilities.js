/**
 * @author Lehi Muñoz <lehi@presentcreative.com>
 * @author Ruben Rodriguez <ruben@presentcreative.com>
 */

import stGameConfig from "../system/config/stGameConfig";
import Phaser from 'phaser';
import { eSERVER_DATA } from "../controllers/stServiceController";

/**
 * General script to add functions that can be used along the whole stun 
 * framework
 */

/**
 * Returns a encoded component of a Uniform Resource Identifier (URI).
 * 
 * @param {string} parameter -parameter to encode 
 */
export const getQueryParamValue = (parameter) => {
  let queryString = document.location.search || document.location.hash;
  var results = new RegExp('[\?&]' + parameter + '=([^&#]*)').exec(queryString);
  if (results == null) {
    return null;
  }
  else {
    return decodeURI(results[1]) || 0;
  }
  /*let param = new URLSearchParams(queryString);
  let data = param.get(parameter); // null

  if(data == null || data == undefined)
  {
    return null;
  }
  return data;*/
};

/**
 * Logs related only with server things text
 * 
 * @param {string/object} _text -Text or object to log
 */
export const serverLog = (_text) => {
  if (stGameConfig.debugLocalServerLogs) {
    console.log(_text);
  }
}

/**
 * Waring logs related only with server things text
 * 
 * @param {string/object} _text -Text or object to log
 */
export const serverWarning = (_text) => {
  if (stGameConfig.debugLocalServerLogs) {
    console.warn(_text);
  }
}

/**
 * Logs normal text
 * 
 * @param {string/object} _text -Text or object to log
 */
export const log = (_text) => {
  if (stGameConfig.debugLogs) {
    console.log(_text);
  }
}

/**
 * Logs warning text
 * 
 * @param {string/object} _text -Text or object to log
 */
export const logWarning = (_text) => {
  if (stGameConfig.debugWarningLogs) {
    console.warn(_text);
  }
}

/**
 * Logs error text
 * 
 * @param {string/object} _text -Text or object to log
 */
export const logError = (_text) => {
  if (stGameConfig.debugErrorLogs) {
    console.error(_text);
  }
}

/**
 * Logs custom text
 * 
 * @param {string/object} _text -Text or object to log
 * @param {string} _backgroundColor -Hexadecimal color (example: #ff0000)
 * @param {string} _stringColor -Hexadecimal color (example: #000)
 */
export const logCustom = (_text, _backgroundColor, _stringColor) => {
  _backgroundColor = null == _backgroundColor ? "#fff" : _backgroundColor;
  _stringColor = null == _stringColor ? "#000" : _stringColor;

  if (stGameConfig.debugLogs) {
    console.log("%c" + _text, "background:" + _backgroundColor + "; " +
      "color:" + _stringColor);
  }
}

/**
 * return game config param 
 * 
 * @param {string} _ParamKey
 */
export const getGameConfigParam = (_ParamKey) => {
  let param = stGameConfig[_ParamKey];
  if (param == null || param == undefined) {
    logWarning("stGameConfig param : " + _ParamKey + " not found");
    return null;
  }
  return param;
}

/**
 * Return a string with the enter amount in the the current currency format
 * 
 * @param {int} _Amount
 */
export const formatToCurrency = (_Amount) => {

  // Return nothing if there is no format
  if (eSERVER_DATA.CurrencyFormat == "") {
    return "";
  }

  // return to 2 decimal mode
  let strAmount = _Amount.toString();
  let decimal = getGameConfigParam("serverDecimal");
  if(strAmount.length < decimal + 1)
  {
    while(strAmount.length < decimal + 1)
    {
      strAmount = "0" + strAmount;
    }
  }
  while(decimal > 2)
  {
    decimal--;
    strAmount = strAmount.slice(0, strAmount.length - 1);
  }
  let amount = (parseInt(strAmount) | 0);

  // try and find if the format string has a period or a comma in it, with two 
  // trailing characters...
  let szOutputFormat = eSERVER_DATA.CurrencyFormat;
  let regExp0 = RegExp("###[.,]##");
  if (szOutputFormat.search(regExp0) != -1) {
    // if the format string doesn"t have a matching decimal place drop the 
    // decimal from the input value (integer division)
    if (szOutputFormat.match(regExp0).index == 0) {
      amount = ((amount / 100) | 0);
    }
  }

  // work out how long the number is (without formatting) and remove the 
  // negative if necessary
  let nNegative = amount < 0 ? 1 : 0;
  let szValue = Math.abs(amount).toString();
  let q = szValue.length;	// number of digits in the given value (without sign)

  // try and find the any character in the currency format that is not a usual 
  // numeric value (currency symbol)
  let regExp1 = RegExp("[^.^,^-^#^''^ ]");	// match every character except...
  let j = 0;
  if (szOutputFormat.search(regExp1) != -1) {
    j = szOutputFormat.match(regExp1).index;
  }

  let i = 0;	// length of the currency indicator e.g. HK$
  if (j == 0) {
    i = szOutputFormat.indexOf("#");
  }
  else {
    if (szOutputFormat.substr(j - 1, 1) == " ") {
      j = j - 1;
    }
    i = szOutputFormat.length - j;
  }
  let szCurrencySymbol = szOutputFormat.substr(j, i);
  let szCurrencySymbol2 = szCurrencySymbol.substr(0, i);

  if (szCurrencySymbol2.length == 0) {
    szCurrencySymbol2 = " ";
  }
  let szValuePositions = szOutputFormat.replace(szCurrencySymbol2, "");

  // reverse the format string to make determining the separator characters 
  // easier (??)
  let szOrig = szValuePositions;
  szOutputFormat = "";
  for (let i2 = 0; i2 < szOrig.length; i2++) {
    szOutputFormat += szOrig[szOrig.length - i2 - 1];
  }

  // find the decimal place character (if any)
  let separators = RegExp("[.,'' ]");
  let split = szOutputFormat.substr(2, 1);
  let k = "";	// decimal place character
  if (split.search(separators) != -1) {
    k = szOutputFormat.substr(2, 1);

    // get Right Substring
    let g0 = szOutputFormat.length;
    let from = g0 - 1 - (szOutputFormat.length - 4);
    let to = g0 - 1;
    szOutputFormat = szOutputFormat.substr(from, to);
  }

  // find the "thousand" separator
  let l = 0;
  let m = "";
  if (szOutputFormat.search(separators) != -1) {
    l = szOutputFormat.match(separators).index;	// digits between separators
    m = szOutputFormat.substr(l, 1);	// separator character
  }

  // now, output the currency string backwards (from Least significant digit 
  // to most significant)
  let szRes = "";
  let f = 0;
  let g = 0;
  while (q > 0) {
    // if the offset of the currency symbol in the format string is not-zero, 
    // then add the currency symbol to the end of the string (i.e. first)
    if ((j > 0) && (q == szValue.length)) {
      szRes = szCurrencySymbol;
    }
    szRes = szValue.substr(q - 1, 1) + szRes;
    f = f + 1;
    if ((f == 2) && (k != "")) {
      szRes = k + szRes;
    }
    if ((f >= 3) || (k == "")) {
      g = g + 1;
    }
    if ((g == (l)) && (q != 1)) {
      szRes = m + szRes;
      g = 0;
    }
    q = q - 1;
  }

  // if we have only outputted 1 character and there is a decimal place, 
  // then add in a leading 0 and the decimal place character and a leading zero
  if ((f == 1) && (k != "")) {
    szRes = "0" + k + "0" + szRes;
  }
  else if ((f == 2) && (k != "")) {
    // if we have a decimal place, but haven"t written a value above the decimal
    // add in a leading zero
    szRes = "0" + szRes;
  }

  if (j == 0) {
    szRes = szCurrencySymbol.substr(0, i) + szRes;
  }

  // add the negative sign if necessary
  if (nNegative == 1) {
    szRes = "-" + szRes;
  }

  return szRes;
}

/**
 * Gets language string assigned to the given key
 * 
 * @param {string} _stringKey -String key
 */
export const getText = (_stringKey) => {

  // Search in current lang strings
  if (window.stResMngr.m_LangStr && window.stResMngr.m_LangStr[_stringKey]) {
    return window.stResMngr.m_LangStr[_stringKey];
  }

  // Search in default lang strings
  if (window.stResMngr.m_DefaultLangStr && window.stResMngr.m_DefaultLangStr[_stringKey]) {
    return window.stResMngr.m_DefaultLangStr[_stringKey];
  }

  return "";
}

/**
 * Return an array of all the values in object
 * 
 * @param {object} _Object 
 */
export const objectValues = (_Object) => {
  let values = Object.keys(_Object).map(function (_key) {
    return _Object[_key]
  });

  return values;
}

/**
 * Run a fade in anim, return the created timeline animator.
 * 
 * @param {Phaser.GameObject} _Target
 * @param {object} _Config //{ _Duration, _OnStart, _OnComplete }
 */
export const fadeInAnim = (_Target, _Config) => {
  // first settings
  _Target.visible = false;
  _Target.alpha = 0;

  // Fade in Anim
  let _Anim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  _Anim.add(
    {
      targets: _Target,
      alpha: 1,
      ease: "Linear",
      duration: Math.max(_Config._Duration, 1),
      onStart: function () {
        if (_Config._OnStart) {
          _Config._OnStart();
        }
        _Target.visible = true;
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
 * Run a fade in anim, return the created timeline animator.
 * 
 * @param {Phaser.GameObject} _Target
 * @param {object} _Config //{ _Duration, _OnStart, _OnComplete, _AlphaIn, _AlphaOut }
 */
export const customFadeInAnim = (_Target, _Config) => {
  // first settings
  _Target.visible = false;
  _Target.alpha = _Config._AlphaIn;

  // Fade in Anim
  let _Anim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  _Anim.add(
    {
      targets: _Target,
      alpha: _Config._AlphaOut,
      ease: "Linear",
      duration: Math.max(_Config._Duration, 1),
      onStart: function () {
        if (_Config._OnStart) {
          _Config._OnStart();
        }
        _Target.visible = true;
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
 * Run a fade out anim, return the created timeline animator.
 * 
 * @param {Phaser.GameObject} _Target
 * @param {object} _Config //{ _Duration, _OnStart, _OnComplete }
 */
export const fadeOutAnim = (_Target, _Config) => {
  // first settings
  _Target.alpha = 1;

  // Fade out Anim
  let _Anim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  _Anim.add(
    {
      targets: _Target,
      alpha: 0,
      ease: "Linear",
      duration: Math.max(_Config._Duration, 1),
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
 * Run a fade out anim, return the created timeline animator.
 * 
 * @param {Phaser.GameObject} _Target
 * @param {object} _Config //{ _Duration, _OnStart, _OnComplete, _AlphaIn, _AlphaOut }
 */
export const customFadeOutAnim = (_Target, _Config) => {
  // first settings
  _Target.alpha = _Config._AlphaIn;

  // Fade out Anim
  let _Anim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();
  _Anim.add(
    {
      targets: _Target,
      alpha: _Config._AlphaOut,
      ease: "Linear",
      duration: Math.max(_Config._Duration, 1),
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
 * Run a Standard show anim(show, grow/stay, hide), if want to skip a section, just assign -1 
 * to time
 * 
 * @param {Phaser.GameObject} _Target
 * @param {object} _Config //{ _ShowScale, _ShowEase, _ShowTime, _GrowScale, _GrowEase, _GrowTime, _HideDelayTime, _HideScale, _HideEase, _HideTime, _OnStart, _OnComplete }
 */
export const showStandardAnim = (_Target, _Config) => {
  // First settings
  _Target.setScale(0, 0);
  _Target.visible = false;

  let dummy = { scaleX: 0, scaleY: 0 };

  // Configure abnimation
  let _Anim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();

  // Show section
  if (_Config._ShowTime >= 0) {
    _Anim.add(
      {
        targets: _Target,
        scaleX: _Config._ShowScale,
        scaleY: _Config._ShowScale,
        ease: _Config._ShowEase,
        duration: Math.max(_Config._ShowTime, 1),
        onStart: function () {
          _Target.visible = true;
          if (_Config._OnStart) {
            _Config._OnStart();
          }
        },
      });
  }
  else {
    _Anim.add(
      {
        targets: dummy,
        scaleX: 1,
        scaleY: 1,
        ease: "linear",
        duration: 1,
        onStart: function () {
          _Target.visible = true;
          if (_Config._OnStart) {
            _Config._OnStart();
          }
        },
      });
  }

  // Grow scale section
  if (_Config._GrowTime >= 0) {
    _Anim.add(
      {
        targets: _Target,
        scaleX: _Config._GrowScale,
        scaleY: _Config._GrowScale,
        ease: _Config._GrowEase,
        duration: Math.max(_Config._GrowTime, 1),
      });
  }

  // Hide section
  if (_Config._HideTime >= 0) {
    _Anim.add(
      {
        targets: _Target,
        scaleX: _Config._HideScale,
        scaleY: _Config._HideScale,
        ease: _Config._HideEase,
        duration: Math.max(_Config._HideTime, 1),
        delay: _Config._HideDelayTime,
        onComplete: function () {
          if (_Config._OnComplete) {
            _Config._OnComplete();
          }
        },
      });
  }
  else {
    _Anim.add(
      {
        targets: dummy,
        scaleX: 0,
        scaleY: 0,
        ease: "linear",
        duration: 1,
        onComplete: function () {
          if (_Config._OnComplete) {
            _Config._OnComplete();
          }
        },
      });
  }

  _Anim.play();

  return _Anim;
}

/**
 * Play standard grow amount anim sequence, TEXT
 * 
 * @param {Phaser.GameObject} _Target
 * @param {object} _Config //{ _InitAmount, _EndAmount,  _Time, _OnStart, _OnComplete, _OnUpdate }
 */
export const showNumGrowAnim = (_Target, _Config) => {
  // Create timeline
  let _Anim = window.stGame.m_CurrentActiveScene.tweens.createTimeline();

  // Ad amount value
  _Target.Amount = new Number(_Config._InitAmount);

  // Grow amount animation
  _Anim.add(
    {
      targets: _Target,
      Amount: _Config._EndAmount,
      duration: Math.max(_Config._Time, 1),
      onStart: function () {
        if (_Config._OnStart) {
          _Config._OnStart();
        }
      },
      onUpdate: function () {
        _Target.setString(window.stGameCtr.formatToCurrency(Math.floor(_Target.Amount)));
        if (_Config._OnUpdate) {
          _Config._OnUpdate();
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
 * Lerps a value t between low v0 and high v1 values
 * 
 * @param {number} t
 * Value to interpolate
 * @param {number} low
 * Lower value of the interpolation [low, high]
 * @param {number} high
 * Higher value of the interpolation [low, high]
 * 
 */
export const lerp = (t, low, high) => {
  return low + t * (high - low);
}

/**
 * Clamps a value t between low v0 and high v1
 * 
 * @param {number} t
 * Value to interpolate
 * @param {number} low
 * Lower value of the interpolation [low, high]
 * @param {number} high
 * Higher value of the interpolation [low, high]
 * 
 */
export const clamp = (t, low, high) => {
  return Math.max(Math.min(t, high), low);
}

/**
 * Return random in given limit
 * 
 * @param {number} low
 * Lower value of the random
 * @param {number} high
 * Higher value of the random
 * 
 */
export const rand = (low, high) => {
  return Phaser.Math.RND.integerInRange(low, high)
}

/**
 * Return percent position with the current resolution
 * 
 * @param {number} _posX -X position
 * 
 * @param {number} _posY -Y position
 *
 */
export const getPercentPos = (_posX, _posY) => {
  let currentRes = window.stResMngr.m_Res.split('x');
  let resWidth = currentRes[0];
  let resHeight = currentRes[1];

  let percentPos = { x: 0, y: 0 };

  // Calculate the percent position
  percentPos.x = (_posX * 100) / resWidth;
  percentPos.y = (_posY * 100) / resHeight;

  return percentPos;
}

/**
 * Return position with a percent position based on the current resolution
 * 
 * @param {number} _percentPosX -X position
 * 
 * @param {number} _percentPosY -Y position
 *
 */
export const getPosByPercentPos = (_percentPosX, _percentPosY) => {
  let currentRes = window.stResMngr.m_Res.split('x');
  let resWidth = currentRes[0];
  let resHeight = currentRes[1];

  let percentPos = { x: 0, y: 0 };

  // Calculate the percent position
  percentPos.x = (_percentPosX * resWidth) / 100;;
  percentPos.y = (_percentPosY * resHeight) / 100;;

  return percentPos;
}

/**
 * Return frames time in milliseconds
 * 
 * @param {number} _Frames -frames to convert
 * 
 * @param {number} _Fps -frames per second
 *
 */
export const FramesToMs = (_Frames, _Fps) => {
  let frameTimeMS = (1 / _Fps) * 1000;
  let time = _Frames * frameTimeMS;
  return parseFloat(time).toFixed(2);
}

/**
 * Return a hash from string
 * 
 * @param {number} _String -frames to convert
 *
 */
export const generateHash = (_String) => {
  let hash = 0;
  if (_String.length == 0)
    return hash;
  for (let i = 0; i < _String.length; i++) {
    var charCode = _String.charCodeAt(i);
    hash = ((hash << 7) - hash) + charCode;
    hash = hash & hash;
  }
  return hash;
}

/*
 * Convert from float format to int format
 * The format must have 2 decimal places allways (1.25 -> 125)
 * 
 * @param {Number} _number
 */
export const floatToInt = (_number) => {
  let strNumber = _number.toString();

  let index = strNumber.indexOf(".");
  if (index == -1) {
    strNumber += ".";
    index = strNumber.indexOf(".");
  }

  let integer = strNumber.slice(0, index).replace(".", "");
  let decimal = strNumber.slice(index).replace(".", "");

  while(decimal.length < getGameConfigParam("serverDecimal"))
  {
    decimal += "0";
  }

  while(decimal.length > getGameConfigParam("serverDecimal"))
  {
    decimal = decimal.slice(0, decimal.length - 1);
  }

  strNumber = integer + decimal;
  return parseInt(strNumber);
}

/*
 * Convert from int format to float format
 * The format must have 2 decimal places allways (125 -> 1.25)
 * 
 * @param {Number} _number
 */
export const intToFloat = (_number) => {
  let strNumber = _number.toString();
  if(strNumber.length < getGameConfigParam("serverDecimal") + 1)
  {
    while(strNumber.length < getGameConfigParam("serverDecimal") + 1)
    {
      strNumber = "0" + strNumber;
    }
    strNumber = strNumber.substring(0, 1) + "." + strNumber.substring(1, strNumber.length);
  }
  else
  {
    strNumber += "0";
    let integer = strNumber.slice(0, strNumber.length - getGameConfigParam("serverDecimal"));
    let decimal = strNumber.slice(strNumber.length - getGameConfigParam("serverDecimal"));
    strNumber = integer + "." + decimal;
  }
  return parseFloat(strNumber);
}

/**
 * Return a copy of the reel matrix
 * 
 * @param {number} _in -reel matrix to copy
 * 
 * @param {number} _out -reel matrix copy
 *
 */
export const copyReelMatrix = (_in, _out) => 
{
  for (let i = 0; i < _in.length; i++) 
  {
    _out.push(new Array());
    for (let j = 0; j < _in[i].length; j++) 
    {
      _out[i].push(_in[i][j]);
    }
  }
}

/**
 * Return a copy of an array
 * 
 * @param {number} _in -array to copy
 * 
 * @param {number} _out -array to copy
 *
 */
export const copyArray = (_in, _out) => 
{
  for (let i = 0; i < _in.length; i++) 
  {
    _out.push(_in[i]);
  }
}

/**
 * Returns true if the device is iOS
 */
export const isiOS = () => 
{
  if ((/iPad|iPhone|iPod/.test(navigator.platform)) || window.stGame.device.os.iOS) 
  {
    return true;
  } 
  else 
  {
    return navigator.maxTouchPoints && navigator.maxTouchPoints > 2 &&
           /MacIntel/.test(navigator.platform);
  }
}

/**
 * Returns true if the device is iPad
 */
export const isiPad = () => 
{
  return (navigator.maxTouchPoints && navigator.maxTouchPoints > 2 &&
         /MacIntel/.test(navigator.platform)) || window.stGame.device.os.iPad;
}
