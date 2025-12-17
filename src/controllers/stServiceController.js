
import { getGameConfigParam } from "../utilities/stUtilities";

/**
 * All the data that comes from server. This is the dictionary that the controller
 * will use to create the update event system for all var in controller.
 */
export var eSERVER_DATA =
{
  // ---------------------------------REFRESH---------------------------------

  RefreshFlag: false,
  
  // ---------------------------------LOADING---------------------------------

  LoadingProgress: 0,
  LoadingFile: "",
}

/**
 * @classdesc
 * This class manage all the server request/signals that the game controller needs
 * to send/receive
 *  
 * @class stServiceController
 */
export default class
{
  /**
   * Constructor
   */
  constructor() 
  {
    // ----------------------------------OTHERS---------------------------------

    /**
     * Subscription event array for info updates
     *
     * @name m_EventSubs
     * @type {Array}
     */
    this.m_EventSubs = {};
    let keyList = Object.keys(eSERVER_DATA);	
    for(let i = 0; i < keyList.length; i++)
    {
      this.m_EventSubs[keyList[i]] = [];  
    }
  }

  /************************************************************************/
  /* Public functions                                                     */
  /************************************************************************/
  /**
   * Connect to server
   */
  connect()
  {
    this._updateEvent("RefreshFlag", true);
  }

  /**
   * This call all the subscribed functions in data update event to allow the UI to have all 
   * info at the beigin of the game
   */
  setRefreshData()
  {
  }

  /**
   * Subscribe function to update info event. The function param will be allways the updated 
   * info
   * 
   * @param {String} _eventKey
   * @param {Function} _callback
   */
  subscribeFunction(_eventKey, _callback)
  {
    // Check if the event is a valid one
    if(eSERVER_DATA[_eventKey] != null && eSERVER_DATA[_eventKey] != undefined)
    {
      // Add function to event
      this.m_EventSubs[_eventKey].push(_callback);
    }
    else
    {
      this._serverErrorLog("Invalid event Key: " + _eventKey);
    }
  }

  /**
   * set preload settings to start loading
   * 
   * @param {Function} _callback
   */
  setPreloadSettings(_callback)
  {
    if(_callback)
    {
      _callback();
    }
  }

  /**
   * set load settings to start loading
   * 
   * @param {Function} _callback
   */
  setLoadSettings(_callback)
  {
    if(_callback)
    {
      _callback();
    }
  }

  /**
   * set postload settings to start loading
   * 
   * @param {Function} _callback
   */
  setPostloadSettings(_callback)
  {
    if(_callback)
    {
      _callback();
    }
  }

  /**
   * Return the current event data value
   * 
   * @param {string} _eventKey
   */
  getDataEventValue(_eventKey)
  {
    if(eSERVER_DATA[_eventKey] != null && eSERVER_DATA[_eventKey] != undefined)
    {
      return eSERVER_DATA[_eventKey];
    }
    this._serverErrorLog("Invalid event Key: " + _eventKey);

    return null;
  }

  /************************************************************************/
  /* Private class fn                                                     */
  /************************************************************************/ 
  /**
   * Custom console log for server response messages 
   * 
   * @param {String} _msg
   * @param {Object} _data
   */
  _serverResponseLog(_msg, _data)
  {
    if (getGameConfigParam("debugLocalServerLogs"))
    {
      let log = "%c[ServerLog]%c[RESPONSE]  %c" + _msg;
      console.log(log, "color:#5f5; font-weight:bold;","color:#999;", "color:#ff0;", _data);
    }
  }

  /**
   * Custom console log for server messages 
   * 
   * @param {String} _msg
   * @param {Object} _data
   */
  _serverRequestLog(_msg, _data)
  {
    if (getGameConfigParam("debugLocalServerLogs"))
    {
      let msg = "%c[ServerLog]%c[REQUEST]  %c" + _msg;
      console.log(msg, "color:#5f5; font-weight:bold;","color:#55f;", "color:#ff0;", _data);
    }
  }

  /**
   * Custom console log for server messages 
   * 
   * @param {String} _msg
   */
  _serverErrorLog(_msg)
  {
    if (getGameConfigParam("debugLocalServerLogs"))
    {
      let msg = "%c[ServerLog]%c[ERROR]  %c" + _msg;
      console.log(msg, "color:#5f5; font-weight:bold;","color:#f55;", "color:#ff0;");
    }
  }

  /**
   * Custom console log for server messages 
   * 
   * @param {String} _msg
   * @param {Object} _data
   */
  _serverLoadLog(_msg, _data)
  {
    if (getGameConfigParam("debugLoadLogs"))
    {
      let msg = "%c[ServerLog]%c[LOAD]  %c" + _msg;
      console.log(msg, "color:#5f5; font-weight:bold;","color:#5ff;", "color:#ff0;", _data);
    }
  }

  /**
   * Callback subcribed functions
   * 
   * @param {String} _eventKey
   */
  _callSubFn(_eventKey)
  {
    // Find event in list
    if(this.m_EventSubs[_eventKey])
    {
      // Call back subcribed functions
      for(let j = 0; j < this.m_EventSubs[_eventKey].length; j++)
      {
        if(this.m_EventSubs[_eventKey][j])
        {
          this.m_EventSubs[_eventKey][j](eSERVER_DATA[_eventKey]);
        }
      }
    }
    else
    {
      this._serverErrorLog("Invalid event Key: " + _eventKey);
    }
  }  

  /**
   * Send a signal to the server to inform that a value has change
   * 
   * @param {String} _eventKey
   * @param {Object} _newData
   */
  _updateEvent(_eventKey, _newData)
  {
    // Check if the event is a valid one	
    if(eSERVER_DATA[_eventKey] != null && eSERVER_DATA[_eventKey] != undefined)
    {
      // update value
      eSERVER_DATA[_eventKey] = _newData;

      // call sub callbacks
      this._callSubFn(_eventKey);

      if(_eventKey == "LoadingProgress" || _eventKey == "LoadingFile")
      {
        this._serverLoadLog(_eventKey, eSERVER_DATA[_eventKey]);
      }
      else
      {
        this._serverRequestLog(_eventKey, eSERVER_DATA[_eventKey]);
      }
    }
    else
    {
      this._serverErrorLog("Invalid event Key: " + _eventKey);
    }
  }

  /**
   * Receive a signal from the server to inform that a value has change
   * 
   * @param {eSERVER_DATA} _eventKey
   */
  _updateEventSignal(_eventKey)
  {
    // Check if the event is a valid one	
    if(eSERVER_DATA[_eventKey] != null && eSERVER_DATA[_eventKey] != undefined)
    {
      // call sub callbacks
      this._callSubFn(_eventKey);

      if(_eventKey == "LoadingProgress" || _eventKey == "LoadingFile")
      {
        this._serverLoadLog(_eventKey, eSERVER_DATA[_eventKey]);
      }
      else
      {
        this._serverResponseLog(_eventKey, eSERVER_DATA[_eventKey]);
      }
    }
    else
    {
      this._serverErrorLog("Invalid event Key: " + _eventKey);
    }
  }
}