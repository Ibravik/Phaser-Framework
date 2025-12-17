///////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////
/// ♦ UTILITIES                                                                 ///
///////////////////////////////////////////////////////////////////////////////////

/***********************************************************************/
/* ENUMERATORS                                                         */
/***********************************************************************/

/**
 * stMWLBoards behaviour states. Defines the behaviour of the Win Line Board
 * System, take in account that each behaviour may need its own configuration 
 * objects during the initialization and other methods.
 */
 export const eMWLBOARD_STATE =
 {
  
  /**
   * NOTE: NOT IMPLEMENTED YET!
   * 
   * Set the MWLBoard as SIMPLE, if you are completely sure that the number of
   * winning lines (running at the same time) will not be more than four.
   */
  kPool : 1,

  /**
   * For cases where the board could have a lot of winning lines running at the
   * same time, is recommended to set the MWLBoard as a MATRIX, for performance
   * purposes.
   */
  kMatrix : 2

 }

 /**
  * A Win line board can handle different types of lines, like static or
  * animated ones. Take in account that some lines may require an specific
  * configuration object during initialization or other system's methods.
  */
export const eMWLBOARD_LINE_TYPE =
{

  /**
   * NOTE: NOT IMPLEMENTED YET!
   * 
   * The most simple win line of all. It consist on a Phaser stroke graphic 
   * without animation or other fancy decorations. 
   */
  kStatic : 0,

  /**
   * This line is composed by a group of animated sprites called "segments". 
   * Each segment can be played by a Frame by Frame animation.
   */
  kFrameByFrame : 1

}

/**
 * Defines all the command keys that the Win Line Board : Matrix can handle. 
 * Each command may need an additional object as a parameter, be sure to check
 * the description of each command.
 */
export const eMWLB_MATRIX_CMD =
{

  /**
   * Play a win animation on all the winning symbols of an specific win line.
   * Make sure that the given line index exists in the Win Line Board, otherwise
   * it will be ignored.
   * 
   * obj : {
   *  
   *  lineIndex : number,
   * 
   *  winningAnimationKey : string
   * 
   *  noWinningAnimationKey : string,
   * 
   *  lineAnimWinHeight : number,
   * 
   *  lineAnimNoWinHeight : number,
   * 
   *  lineAnimOffset : number,
   * 
   *  lineAnimationKey : string
   * 
   * }
   */
  kPlayWinLine : 0

}

/***********************************************************************/
/* STRUCTURES                                                          */
/***********************************************************************/

/**
 * Win Line Board Line Animated Descriptor.
 * 
 * Configuration class used to initialize a Win Line Board Line of type "Frame
 * by Frame".
 */
 export class stWLBLineFrameByFrameDescriptor
 {
 
  /**
  * Win Line Board Line Animated Descriptor.
  * 
  * Configuration class used to initialize a Win Line Board Line of type "Frame
  * by Frame".
  */
  constructor()
  {
 
    /**
     * Number of segments of the win line.
     * 
     * @name numSegments
     * @type {number}
     */
    this.numSegments = 0;
 
    /**
     * Reference to the current scene.
     * 
     * @name scene
     * @type {Phaser.Scene}
     */
    this.scene = null;

    /**
    * Defines the container that will holds the container of the line's segment.
    * 
    * @name lineContainer
    * @type {Phaser.GameObjects.Container}
    */
     this.lineContainer = null;
 
  }
 
}

/**
 * Holds information about a single symbol. The most basic and useful 
 * gear of the Winning Line Board System.
 */
export class stWLBSymbolSlotData
{

  /**
  * Holds information about a single symbol. The most basic and useful 
  * gear of the Winning Line Board System.
  */
  constructor()
  {

    /**
     * The column index of the symbol slot.
     * 
     * @name columnIndex
     * @type {number}
     */
    this.columnIndex = 0;

    /**
     * The row index of the symbol slot.
     * 
     * @name rowIndex
     * @type {number}
     */
    this.rowIndex = 0;

    /**
     * Indicates the type's key of this symbol.
     * 
     * @name symbolType
     * @type {number}
     */
    this.symbolType = 0;

    /**
     * Indicates if the symbol is a winning symbol.
     * 
     * @name isWin
     * @type {boolean}
     */
    this.isWinSymbol = true;

    /**
     * Indicates the visibility state of the symbol.
     * 
     * @name isVisible
     * @type {boolean}
     */
    this.isVisible = true;

    return;

  }  

}

/**
 * Holds information about a single winning line. It has properties about the
 * win line itself and its symbol.
 */
 export class stWLBWinLineData
 {
 
   /**
   * Holds information about a single winning line. It has properties about the
   * win line itself and its symbol.
   */
   constructor()
   {
    
    /**
     * Array of symbol data. Holds information about the win line symbols. These
     * symbols must be ordered from left to right according to the line
     * sequence.
     * 
     * @name aSymbolsData
     * @type {stWLBSymbolSlotData[]}
     */
    this.aSymbolsData = [];

    /**
     * Indicates if this win line is going to be shown if it's played by the 
     * Win Line Board, otherwise it will be ignored.
     * 
     * @name showWinLine
     * @type {boolean}
     */
    this.showWinLine = true;

    /**
     * Not sure why this property is intended for, it was implemented for
     * compatibility purposes with the previous Win Line System.
     * 
     * @name back
     * @type {boolean} 
     */
    this.back = true;

    return;
 
   }
 
 }

/**
 * Win Line Board Matrix descriptor.
 * 
 * Configuration object used to initialize a Win Line Board : Matrix System.
 */
 export class stWLBMatrixDescriptor
 {
 
   /**
    * Win Line Board Matrix descriptor.
    * 
    * Configuration object used to initialize a Win Line Board : Matrix System.
    */
   constructor()
   {
 
     /**
      * Number of columns of this board.
      * 
      * @name numColumns
      * @type {number}
      */
     this.numColumns = 0;
 
     /**
      * Number of Rows of this board.
      * 
      * @name numRows
      * @type {number}
      */
     this.numRows = 0;
 
     /**
      * Function used to create all the desire symbols. This function must return
      * the symbol object.
      * 
      * ( ) => object
      * 
      * @name symbolFactoryFn
      * @type {Function}
      */
     this.symbolFactoryFn = null;

     /**
      * Indicates the type of line.
      * 
      * @name lineType
      * @type {eMWLBOARD_LINE_TYPE}
      */
     this.lineType = eMWLBOARD_LINE_TYPE.kFrameByFrame;

     /**
      * Reference to the phaser scene.
      * 
      * @name scene
      * @type {Phaser.GameObjects.Scene}
      */
     this.scene = null;

     /**
      * Defines a container that will hold the container of the matrix's 
      * symbols.
      * 
      * @name symbolsContainer
      * @type {Phaser.GameObjects.Container}
      */
     this.symbolsContainer = null;

     /**
      * Defines the container that will holds the container of the matrix's 
      * lines.
      * 
      * @name linesContainer
      * @type {Phaser.GameObjects.Container}
      */
     this.linesContainer = null;

     /**
      * Number of lines in the spaghetti pool size.
      * 
      * @name linePoolSize
      * @type {number}
      */
     this.linePoolSize = 0;
 
   }
 
 }

/**
 * Configuration object used when a Win Line Board Matrix is being prepared to
 * handle a new win line event. This object has information about the win lines
 * and how the matrix's symbols have to be positioned on their container.
 */
 export class stConfigWLBMatrixPreparation
 {
   
   /**
    * Creates an empty preparation object. 
    *
    * Configuration object used when a Win Line Board Matrix is being prepared
    * to handle a new win line event. This object has information about the win
    * lines and how the matrix's symbols have to be positioned on their
    * container.
    */
   constructor()
   {
 
     /**
      * Array of Winning line data objects. This object will be saved inside
      * the board AS A REFERENCE, do not destroy or modify during a win line
      * event. The object is free to destroy after the Win Line Board goes to
      * sleep.
      * 
      * @name linesData
      * @type {stWLBWinLineData[]}
      */
     this.linesData = null;
 
     /**
      * This matrix must have the positions of each symbol according to the
      * position in your reel board. This is a one array matrix. For example a 
      * 3 x 3 reel board should be an array of 9 elements.
      * 
      * [] => { a1, a2, a3, b1, b2, b3, c1, c2, c3 }
      * 
      * @name symbolsPositionMatrix
      * @type {Array}
      */
     this.symbolsPositionMatrix = null;
 
   }
 
 }

/**
 * Configuration object for the Win Line Board Line : Frame by Frame.
 * 
 * Auxiliary class used to configure a win line when it is going to be setup for
 * a new line.
 */
 export class stConfigWLBLineFrameByFrame
 {
 
  /**
  * Configuration object for the Win Line Board Line : Frame by Frame.
  * 
  * Auxiliary class used to configure a win line when it is going to be setup for
  * a new line.
  */
  constructor()
  {
 
    /**
     * Holds an array of points, that represent the line track.
     * 
     * @name trackPoints
     * @type {any[]}
     */
    this.trackPoints = [];
 
    /**
     * TODO: doc.
     * 
     * @name animWinHeight
     * @type {number}
     */
    this.animWinHeight = 0;
 
    /**
     * TODO: doc.
     * 
     * @name animNoWinHeight
     * @type {number}
     */
    this.animNoWinHeight = 0;
 
    /**
     * TODO: doc.
     * 
     * @name animOffset
     * @type {number}
     */
    this.animOffset = 0;
 
    /**
     * Line segment's animation key.
     * 
     * @name animationKey
     * @type {string}
     */
    this.animationKey = "";

    /**
     * Indicates if the line is going to be shown.
     * 
     * @name showLine
     * @type {boolean}
     */
    this.showLine = true;
 
  }
 
}

///////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////
/// ♦ BEHAVIOUR STATES                                                          ///
///////////////////////////////////////////////////////////////////////////////////

/**
* @classdesc Win Line System Behaviors handle a high level command from the 
* Win Line Board Systems with specific implementations. This class provides a 
* base interface for any other behaviour state.
*/
export class stWLBoardState
{

  /****************************************************/
  /* Public                                           */
  /****************************************************/
  
  /**
   * Creates an empty Win Line Board State.
   * 
   * @returns 
   */
  constructor()
  {

    /** 
     * Reference to the stWLBoard object.
     * 
     * @name _m_WLBoard
     * @type {gjgWLBoard}
     */
    this._m_WLBoard = null;

    /**
     * Indicates if the state is ready to prepare.
     * 
     * @name _m_isPrepared
     * @type {boolean}
     */
    this._m_isPrepared = false;

    return;

  }

  /***********************************************************************/
  /* Virtual                                                             */
  /***********************************************************************/

  /**
   * [Safe to Override] Called once by the stMWLBoard when it is being 
   * initialized.
   * 
   * @param {object} _descriptor Descriptor object.
   * 
   * @returns {void} 
   */
  onInit(_descriptor)
  {

    return;

  }

  /**
   * [Safe to Override] Called once when the board is going to process a new 
   * Multi Win Line event.
   * 
   * @param {object} _prepareObject Preparation object.
   * 
   * @returns 
   */
  onPrepare(_prepareObject)
  {

    return;

  }

  /**
   * [Safe to Override] Called once when the board is not needed at the moment.
   * Use this method to hide all the state elements.
   * 
   * @returns 
   */
  onSleep()
  {

    return;

  }

  /**
    * [Safe to Override] Play the winning animation for all winning symbols. 
    * 
    * @param {string} _winAnimationKey Win animation key.
    * @param {string} _noWinAnimationKey No win animation key.
    * 
    * @returns {void} 
    */
  onPlayAllWinningSymbols(_winAnimationKey, _noWinAnimationKey)
  {

    return;

  }

  /**
   * 
   * @returns 
   */
  onPlayAllWinningLines(_config)
  {

    return;

  }

  /**
   * [Safe to Override] Hides all the elements from the board. 
   *  
   * @returns 
   */
  onClear()
  {

    return;

  }

  /**
   * [Safe to Override] Called when a command is received from a high layer
   * level. Use this method to handle custom commands.
   * 
   * @param {number} _commandID The command's ID.
   * @param {any} _obj Command's additional data.
   * 
   * @returns {void} 
   */
  onCommandReceived(_commandID, _obj)
  {

    return;

  }

  /**
   * [Safe to Override] Called once when the state is being destroyed.
   * 
   * @returns {void} 
   */
  onDestroy()
  {

    return;

  }
  
  /***********************************************************************/
  /* Public                                                              */
  /***********************************************************************/  

  /**
   * Indicates if the state is prepared.
   * 
   * @returns {boolean} True if the state is prepared.
   */
  isPrepared()
  {

    return this._m_isPrepared;

  }

  /***********************************************************************/
  /* Private                                                             */
  /***********************************************************************/  

  /**
   * Initialize the state. The "onInit" function is called during this process.
   * 
   * @param {gjgWLBoard} _MWLBoard The stMWLBoard reference which this state
   * belongs to.
   * @param {object} _descriptor Behaviour state descriptor object. 
   * 
   * @returns 
   */
   _init(_MWLBoard, _descriptor)
   {
 
    // Save the board.
    this._m_WLBoard = _MWLBoard;
 
    // Call custom initialization.
    this.onInit(_descriptor);

    return;
 
   }

   /**
    * Prepares the behaviour state before start processing a new MWL event.
    * 
    * @param {object} _prepareObject optional custom object for preparation.
    * 
    * @returns 
    */
   _prepare(_prepareObject)
   {

    // Prepare state.
    if(this._m_isPrepared === false)
    {

      // Custom method.
      this.onPrepare(_prepareObject);

      // Ready to go.
      this._m_isPrepared = !this._m_isPrepared;

    }

    return;

   }

   /**
    * Play the winning animation for all winning symbols. 
    * 
    * @param {string} _winAnimationKey Win animation key.
    * @param {string} _noWinAnimationKey No win animation key.
    * 
    * @returns {void} 
    */
   _playAllWinningSymbols(_winAnimationKey, _noWinAnimationKey)
   {

    // Custom method.
    this.onPlayAllWinningSymbols(_winAnimationKey, 
                                 _noWinAnimationKey);

    return;

   }

   /**
    * 
    * 
    * @returns 
    */
   _playAllWinningLines(_config)
   {

    this.onPlayAllWinningLines(_config);

    return;

   }

   /**
   * Hides all the elements from the board. 
   *  
   * @returns 
   */
  _clear()
  {

    // Clear.
    this.onClear();

    return;

  }

   /**
    * Prepare this state to sleep.
    */
   _sleep()
   {

    // Sweet dreams, state.
    if(this._m_isPrepared)
    {

      // Custom method.
      this.onSleep();

      // Sleep.
      this._m_isPrepared = !this._m_isPrepared;

    }

    return;

   }

   /**
    * Receive a new command.
    * 
    * @param {number} _commandID The command's ID.
    * @param {any} _obj Command's additional data.
    * 
    * @returns {void} 
   */
   _receiveCommand(_commandID, _obj)
   {

    if(this._m_isPrepared)
    {

      // Handle command.
      this.onCommandReceived(_commandID, _obj);

    }

    return;

   }

   /**
    * Safely destroys the state. The "onDestroy" function is called during this
    * process.
    */
   _destroy()
   {

    // Call custom destroy.
    this.onDestroy();

    // Detach reference.
    this._m_WLBoard = null;

    return;

   }

}

/**
* @classdesc Win Line Board State: Matrix use a matrix of symbols to display 
* winning lines. Using the "visibility" property of the symbols it can hide
* and show symbols according to the current win line.
*
* If your game have to handle lot of win lines at the same time, well... this is
* your kind of guy.
*/
export class stWLBoardStateMatrix extends stWLBoardState 
{

  /***********************************************************************/
  /* Public                                                              */
  /***********************************************************************/

  /**
  * Constructor.
  * 
  * Win Line Board State: Matrix use a matrix of symbols to display winning
  * lines. Using the "visibility" property of the symbols it can hide and show
  * symbols according to the current win line.
  *
  * If your game have to handle lot of win lines at the same time, well... this is
  * your kind of guy.
  */
  constructor()
  {

    super();

    /**
     * Reference to the matrix.
     * 
     * @name m_matrix
     * @type {Array<Phaser.GameObjects>}
     */
    this.m_matrix = [];

    /**
     * Holds the matrix's symbols.
     * 
     * @name m_symbolsContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_symbolsContainer = null;

    /**
     * Number of columns in this matrix.
     * 
     * @name m_numColumns
     * @type {number}
     */
    this.m_numColumns = 0;

    /**
     * Number of rows in this matrix.
     * 
     * @name m_numRows
     * @type {number}
     */
    this.m_numRows = 0;

    /**
     * Lines data.
     * 
     * @name m_linesData
     * @type {stWLBWinLineData[]}
     */
    this.m_linesData = null;

    /**
     * Win line line pool (Enable).
     * 
     * @name m_WLBLinePoolA
     * @type {stWLBLine[]}
     */
    this.m_WLBLinePoolA = [];

    /**
     * Win line line pool (Occupied).
     * 
     * @name m_WLBLinePoolB
     * @type {stWLBLine[]}
     */
     this.m_WLBLinePoolB = [];

    /**
     * Holds the matrix's WLBLines
     * 
     * @name m_WLBLineContainer
     * @type {Phaser.GameObjects.Container}
     */
    this.m_WLBLineContainer = null;

  }

  /**
   * Called once by the stMWLBoard when it is being initialized.
   * 
   * @param {stWLBMatrixDescriptor} _descriptor Win Line Board Matrix descriptor.
   * 
   * @returns {void} 
   */
   onInit(_descriptor)
   {

    // Clear previous matrix.
    this._removeReferences();

    // Setup properties.
    this.m_numColumns = _descriptor.numColumns;
    this.m_numRows = _descriptor.numRows;

    /****************************************************/
    /* WLBLine                                          */
    /****************************************************/

    let linePoolSize = _descriptor.linePoolSize;

    let descriptor = new stWLBLineFrameByFrameDescriptor();
    
    descriptor.numSegments = _descriptor.numColumns - 1;
    descriptor.scene = _descriptor.scene;
    descriptor.lineContainer = _descriptor.linesContainer;

    for(let i = 0; i < linePoolSize; ++i)
    {

      let line = this._createFrameByFrameLine(descriptor);

      line._sleep();

      this.m_WLBLinePoolA.push(line);

    }

    /****************************************************/
    /* Symbols                                          */
    /****************************************************/

    // Create container.
    this.m_symbolsContainer = _descriptor.scene.add.container();

    let matrixSize = this.m_numColumns * this.m_numRows;

    // Create matrix of symbols.
    for(let index = 0; index < matrixSize; ++index)
    {

      let symbol = _descriptor.symbolFactoryFn();

      // Symbol low level properties.

      // Winning slot mask.
      symbol.m_winMask = false;

      symbol.m_checked = false;
        
      // Add symbol to matrix.
      this.m_matrix.push(symbol);

      this.m_symbolsContainer.add(symbol);

    }

    // High level container.
    if(_descriptor.symbolsContainer !== null)
    {

      _descriptor.symbolsContainer.add(this.m_symbolsContainer);

    }
 
   }

   /**
    * Prepares the state.
    *  
    * @param {stConfigWLBMatrixPreparation} _prepareObject Configuration object.
    */
   onPrepare(_prepareObject)
   {

    // Save lines.
    this.m_linesData = _prepareObject.linesData;

    ///////////////////////////////////
    // Prepare Symbols    

    // Reset symbols win mask.
    this._resetSymbolsWinMask();

    // Set symbols position.
    this._setSymbolsPosition(_prepareObject.symbolsPositionMatrix);

    // Prepares symbols for the given winning lines.
    this._prepareSymbols(_prepareObject.linesData);

    return;

   }

   /**
   * Called once when the board is not needed at the moment.
   * Use this method to hide all the state elements.
   * 
   * @returns 
   */
   onSleep()
   {

    // Reset WLBLine pools.
    this.resetWLBLinePools();

    // Hide elements.
    this._hideElements();

    // Detach lines data.
    this.m_linesData = [];

    return;

   }

  /**
   * Play the winning animation for all winning symbols. 
   * 
   * @param {string} _winAnimationKey Win animation key.
   * @param {string} _noWinAnimationKey No win animation key.
   * 
   * @returns {void} 
   */
  onPlayAllWinningSymbols(_winAnimationKey, _noWinAnimationKey)
  {

    let numSymbols = this.m_matrix.length;

    for(let symbolIndex = 0; symbolIndex < numSymbols; ++symbolIndex)
    {

      // Get symbol.
      let symbol = this.m_matrix[symbolIndex];

      if(symbol.m_winMask)
      {

        // Turn on symbol.
        symbol.setVisible(true);

        symbol.playStateAnim(_winAnimationKey);

      }
      else if(_noWinAnimationKey !== undefined 
              && _noWinAnimationKey !== null
              && symbol.m_checked)
      {

        // Turn on symbol.
        symbol.setVisible(true);

        symbol.playStateAnim(_noWinAnimationKey);

      }

    }
 
    return;
 
  }

  /**
   * 
   * @returns 
   */
  onPlayAllWinningLines(_config)
  {

    let numWiningLines = this.m_linesData.length;

    for(let i = 0; i < numWiningLines; ++i)
    {

      this._setWinLine(i, 
                       _config.animWinHeight, 
                       _config.animNonWinHeight, 
                       _config.animOffset, 
                       _config.animationKey);

    }

    return;

  }
 
  /**
   * Hides all the elements from the board. 
   *  
   * @returns 
   */
  onClear()
  {

    // Reset pools.
    this.resetWLBLinePools();

    // Hide all visual elements on the board.
    this._hideElements();
 
    return;
 
  }

  /**
   * Receive a new command.
   * 
   * @param {number} _commandID The command's ID.
   * @param {any} _obj Command's additional data.
   * 
   * @returns {void} 
  */
  onCommandReceived(_commandID, _obj)
  {

    switch(_commandID)
    {

      case eMWLB_MATRIX_CMD.kPlayWinLine:

      this._onPlayWinLineCMD(_obj);
      break;

      default:
      break;

    }
 
    return;
 
  }

  /**
   * Destroys everything.
   * 
   * @returns 
   */
  onDestroy()
  {

   // Clear object.
   this._removeReferences();

   return;

  }

  /***********************************************************************/
  /* Private                                                             */
  /***********************************************************************/

  /**
   * Get a new WLBLine from the pool.
   * 
   * @returns Returns a new WLBLine from the pool. Returns null if the pool is
   * empty.
   */
  getWLBLine()
  {

    let line = null;

    if(this.m_WLBLinePoolA.length > 0)
    {

      line = this.m_WLBLinePoolA.pop();

      line._prepare();

      this.m_WLBLinePoolB.push(line);

    }

    return line;

  }

  /**
   * Shutdown each symbol in use and set them to be available again.
   */
  resetWLBLinePools()
  {

    while(this.m_WLBLinePoolB.length > 0)
    {

      let line = this.m_WLBLinePoolB.pop();

      line._sleep();

      this.m_WLBLinePoolA.push(line);

    }

    return;

  }

  /**
   * Reset all symbols winning mask its default value.
   * 
   * @returns 
   */
   _resetSymbolsWinMask()
  {

    // Get the symbol size.
    let symbolSize = this.m_matrix.length;

    for(let symbolIndex = 0; symbolIndex < symbolSize; ++symbolIndex)
    {

      // Return mask property to its default value.
      this.m_matrix[symbolIndex].m_winMask = false;
      this.m_matrix[symbolIndex].m_checked = false;

    }

    return;

  }

  /**
   * Hide all elements in the matrix and stops its animations.
   */
  _hideElements()
  {

   let matrix = this.m_matrix;

   // Matrix size.
   let matrixSize = matrix.length;

   // hide each element.
   for(let index = 0; index < matrixSize; ++index)
   {

     // Get symbol.
     let symbol = matrix[index];

     // Stop animation.
     this._stopSymbolAnimation(symbol);

     // Disable symbol.
     symbol.setVisible(false);

   }

   this.resetWLBLinePools();

   return;

  }
   
  /**
   * Clears the references and symbols fo this class.
   */
  _removeReferences()
  {

   // Clear each row in the matrix.
   while(this.m_matrix.length)
   {

     // Get row.
     let row = this.m_matrix.pop();

     // Clear row.
     row.splice(0, this.row.length);

   }

   // Reset matrix.
   this.m_matrix = [];

   // Reset properties.
   this.m_numColumns = 0;
   this.m_numRows = 0;

   // Detach lines data.
   this.m_linesData = [];

   // Create pools.
   this.m_WLBLinePoolA = [];
   this.m_WLBLinePoolB = [];

   // Destroy Container
   if(this.m_symbolsContainer !== null)
   {

    this.m_symbolsContainer.destroy();
    this.m_symbolsContainer = null;

   }

   return;

  }

  /**
   * Prepare each matrix symbol according to the given winning lines.
   * 
   * @param {stWLBWinLineData[]} _linesData Array of Winning lines data. 
   * 
   * @returns {void} 
   */
  _prepareSymbols(_linesData)
  {

    // Get the number of lines.
    let numLines = _linesData.length;
 
    // Iterate over each line.
    for(let lineIndex = 0; lineIndex < numLines; ++lineIndex)
    {
 
      // Get the line data.
      let lineData = _linesData[lineIndex].aSymbolsData;
      
      // Prepare board by line.
      this._prepareSymbolsByLine(lineData, 
                                 _linesData[lineIndex].showWinLine,
                                 _linesData[lineIndex].back);
      
    }
 
    return;

  }

  /**
   * Prepare matrix symbols according to the given winning line.
   * 
   * @param { } _lineData Array of symbols of the win line. 
   * @param {boolean} _showWinLine Indicates if the visibility of the win line
   * has to be activated.
   * @param {boolean} _back I'm not sure what this boolean is supposed to be,
   * ask Ruben.
  */
  _prepareSymbolsByLine(_lineData, _showWinLine, _back)
  {

    // Get the number of columns.
    let numSymbols = _lineData.length;

    for(let symbolIndex = 0; symbolIndex < numSymbols; ++symbolIndex)
    {

     // Get the symbol data.
     let symbolData = _lineData[symbolIndex];

     // Get the symbol by its position in the matrix (col and row).
     let symbol = this._getSymbol(symbolData.columnIndex, 
                                  symbolData.rowIndex);

     if(symbol === null)
     {

       // TODO: Log error.

       continue;

     }

     // Set symbol type.
     if(symbol.m_TypeID !== symbolData.symbolType)
     {

      // Set symbol type
      symbol.setTypeID(symbolData.symbolType);

     }

     // Win Mask
     if(!symbol.m_winMask && symbolData.isWinSymbol)
     {

      symbol.m_winMask = true;

     }

     symbol.m_checked = true;

    }

    return;

  }

   /**
    * Stops symbols animations.
    */
  _stopSymbolsAnimation()
  {

    // Iterate over each symbol.

    let matrix = this.m_matrix;
    let size = matrix.length;

    for(let i = 0; i < size; ++i)
    {

      // Stop symbol animation.
      this.stopBounce(matrix[i]);

    }

    return;

  }

   /****************************************************/
   /* Symbol Level                                     */
   /****************************************************/

  /**
   * Sets the symbols position.
   * 
   * @param {Array} _positionMatrix Position matrix.
   */
  _setSymbolsPosition(_positionMatrix)
  {

    // Iterate over each position.
    let size = _positionMatrix.length;

    for(let i = 0; i < size; ++i)
    {

      // Get position.
      let position = _positionMatrix[i];

      // Set position of the symbol.
      this.m_matrix[i].setPosition(position.x, position.y);

    }

    return;

  }

  /**
   * Play a symbol animation
   * 
   * @param {number} _col column index.
   * @param {number} _row row index.
   * @param {string} _animationKey animation key.
   */
  _playSymbolAnimation(_col, _row, _animationKey)
  {

    // Get symbol.
    let symbol = this._getSymbol(_col, _row);

    if(symbol !== null)
    {

      symbol.setVisible(true);

      // Play symbol animation.
      symbol.playStateAnim(_animationKey);

    }

    return;

  }

  /**
   * Gets a symbol from the matrix by its column and row index.
   * 
   * @param {number} _col column index.
   * @param {number} _row row index.
   * 
   * @returns {Phaser.GameObjects} Symbol. Null if symbol is not found.
   */
   _getSymbol(_col, _row)
   {
 
    // Security check
    if( (_col * _row) >= this.m_matrix.length )
    {
 
      // TODO: Log error: Out of range.
 
      return null;
 
    }
 
    // Return symbol.
    return this.m_matrix[_col + (_row * this.m_numColumns)];
 
   }

    /**
     * Stops symbol's animation.
     * 
     * @param {Phaser.GameObjects} _Symbol Symbol.
     */
   _stopSymbolAnimation(_Symbol)
   {

    // Stop bounce animation.
    _Symbol.stopBounce();

    return;

   }

   /**
    * Plays an animation to all symbols.
    * 
    * @param {string} _animationKey Animation key.
    * @param {boolean[][]} _mask Mask matrix.
    */
   _playSymbolAnimationByMask(_animationKey, _mask)
   {

    // Matrix size.
    let matrixSize = this.m_matrix.length;

    let numRows = _mask.length;

    for(let rowIndex = 0; rowIndex < numRows; ++rowIndex)
    {

      let row = _mask[rowIndex];

      let numCols = row.length;

      for(let colIndex = 0; colIndex < numCols; ++colIndex)
      {

        let symbol = this._getSymbol(colIndex, rowIndex);

        if(symbol === null)
        {

          continue;

        }

        // Turn on.
        symbol.setVisible(true);
        
        // Play symbol animation.
        symbol.playStateAnim(_animationKey);

      }

    }

    return;

   }

   /**
    * Play an animation on the symbols of a winning line.
    * 
    * @param {number} _winLineIndex Win Line's idex. 
    * @param {string} _winningAnimationKey Winning animation's key.
    * @param {string} _noWinningAnimationKey No winning animation's key.
    */
   _playSymbolAnimationToWinLine(_winLineIndex, 
                                 _winningAnimationKey,
                                 _noWinningAnimationKey)
   {

    // If line index is out of range.
    if(!this._isLineIndexInRange(_winLineIndex))
    {

      return;

    }

    ///////////////////////////////////
    // Symbol

    let lineData = this.m_linesData[_winLineIndex].aSymbolsData;

    // Get the number of columns.
    let numSymbols = lineData.length;

    for(let symbolIndex = 0; symbolIndex < numSymbols; ++symbolIndex)
    {

      // Get the symbol data.
      let symbolData = lineData[symbolIndex];

      // Get the symbol by its position in the matrix (col and row).
      let symbol = this._getSymbol(symbolData.columnIndex, 
                                   symbolData.rowIndex);

      if(symbol === null)
      {

        // TODO: Log error.

        continue;

      }

      // Turn on symbol.
      
      symbol.setVisible(true);

      // Winning symbol animation.
      if(symbolData.isWinSymbol)
      {

       // Play winning symbol animation.
       symbol.playStateAnim(_winningAnimationKey);

      }
      else // No Win symbol animation.
      {

        // Play no winning symbol animation.
        symbol.playStateAnim(_noWinningAnimationKey)

      }
      
    }

    return;

  }

  /**
   * Setup the win line to be shown.
   * 
   * @param {number} _winLineIndex The index of the win line data.
   * @param {number} _animWinHeight TODO: Documentation.
   * @param {number} _animNonWinHeight TODO: Documentation.
   * @param {number} _animOffset TODO: Documentation.
   * @param {string} _animationKey TODO: Documentation.
   *  
   * @returns 
   */
  _setWinLine(_winLineIndex, 
              _animWinHeight, 
              _animNonWinHeight, 
              _animOffset, 
              _animationKey)
  {

    // If line index is out of range.
    if(!this._isLineIndexInRange(_winLineIndex))
    {

      return;

    }

    let lineData = this.m_linesData[_winLineIndex].aSymbolsData;    

    // Stage 1 : Get track points.

    let lineTrack = this._getTrackPointsFromLine(lineData);

    // Stage 2 : Setup configuration object.

    let cnfWinLine = new stConfigWLBLineFrameByFrame();

    cnfWinLine.trackPoints = lineTrack;

    cnfWinLine.animWinHeight = _animWinHeight;

    cnfWinLine.animNoWinHeight = _animNonWinHeight;

    cnfWinLine.animOffset = _animOffset;

    cnfWinLine.animationKey = _animationKey;

    cnfWinLine.showLine = this.m_linesData[_winLineIndex].showWinLine;

    // Stage 3 : Setup win line.

    let line = this.getWLBLine();

    if(line !== null)
    {

      line._setLineTrack(cnfWinLine);

    }    

    return;

  }

  /**
   * Get an array of objects indicating the position and visibility of the
   * symbols defined by the given line data.
   *  
   * {
   *    
   *   x { number } position in x axis.
   * 
   *   y { number } position in y axis.
   * 
   *   isSymbolVisible { boolean } Indicates if the symbol at this track point 
   *   is visible. 
   * 
   * }
   * 
   * @param {stWLBSymbolSlotData[]} _lineData Object with the line information.
   *  
   * @returns { {x, y, isSymbolVisible }[] } Array of points. 
   */
  _getTrackPointsFromLine(_lineData)
  {

    // List of track points.
    let trackPoints = [];

    // Get the number of symbols.
    let numSymbols = _lineData.length;

    for(let symbolIndex = 0; symbolIndex < numSymbols; ++symbolIndex)
    {

      // Get the symbol data.
      let symbolData = _lineData[symbolIndex];

      // Get the symbol by its position in the matrix (col and row).
      let symbol = this._getSymbol(symbolData.columnIndex, 
                                   symbolData.rowIndex);

      if(symbol === null)
      {

        // TODO: Log error.

        continue;

      }

      // Add position.
      trackPoints.push
      (
        {
          x : symbol.x,
          y : symbol.y,
          isSymbolVisible : symbolData.isVisible
        }       

      );

    }

    return trackPoints;

  }

  /**
   * Check if the given win line index is in range.
   * 
   * @param {number} _winLineIndex index.
   *  
   * @returns {boolean} Returns true if the index is in range. 
   */
  _isLineIndexInRange(_winLineIndex)
  {

    // if arg exists.
    if(_winLineIndex !== undefined && _winLineIndex !== null)
    {

      return (0 <= _winLineIndex && _winLineIndex < this.m_linesData.length);  

    }

    return false;

  }

  /****************************************************/
  /* Commands                                         */
  /****************************************************/

  /**
   * Plays a win ( or no winning ) animation for the matrix's symbols according
   * to the winning line data, also it display the win line behind these 
   * symbols.
   * 
   * @param {object} _obj Configuration object. This configuration must have 
   * the properties defined on the eMWLB_MATRIX_CMD documentation.
   * 
   * @return {void} Nothing.
   */
  _onPlayWinLineCMD(_obj)
  {

    // Play symbols animation.
    this._playSymbolAnimationToWinLine(_obj.lineIndex,
                                       _obj.winningAnimationKey,
                                       _obj.noWinningAnimationKey);
    
    // Setup win line.
    this._setWinLine(_obj.lineIndex,
                     _obj.lineAnimWinHeight,
                     _obj.lineAnimNoWinHeight,
                     _obj.lineAnimOffset,
                     _obj.lineAnimationKey);

    return;

  }

  /**
   * Create a Frame by Frame Win Line Line.
   * 
   * @param {stWLBLineFrameByFrameDescriptor} descriptor 
   * @returns 
   */
  _createFrameByFrameLine(descriptor)
  {

    // Create an animated line.
    let wLBLine = new gjgWLBLineFrameByFrame();
      
    // init
    wLBLine._init(descriptor);

    return wLBLine;

  }

}

///////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////
/// ♦ WIN LINE BOARD                                                            ///
///////////////////////////////////////////////////////////////////////////////////

/**
* @classdesc Win Line Board System manage the win lines elements of a reel
* board. It initializes, prepares, show, hide, play animations related with a
* win line. 
*
* A Win Line Board System provides a common interface, regardless of the
* assigned behaviour state. For cases where a behaviour state's method is needed
* to be called, the Win Line Board System has a "Command System", which provides
* a safe way to execute a process of a specific behaviour state.
*/
export class gjgWLBoard
{

  /***********************************************************************/
  /* Public                                                              */
  /***********************************************************************/

  /**
   * Create an empty Multi Win Line Board.
   */
  constructor()
  {

    /**
     * The behaviour state of the stMWLBoard
     * 
     * @name _m_State
     * @type {stWLBoardState}
     */
    this._m_BState = null;

    /**
     * Indicates if the board is close or open.
     * 
     * @name _m_isClosed
     * @type {boolean}
     */
    this._m_isClosed = true;

  }

  /**
   * Initialize this stMWLBoard with an specific behavior state.
   * 
   * @param {eMWLBOARD_STATE} _behaviourState Sets the behavior state of this
   * stMWLBoard.
   * @param {object} _descriptor Behaviour state
   * descriptor object.
   */
  init(_behaviourState, _descriptor)
  {

    // Destroy previous state if exists.
    if(this._m_BState !== null)
    {

      this._m_BState._destroy();

    }

    // Create the desire behaviour state.
    switch(_behaviourState)
    {
      case eMWLBOARD_STATE.kMatrix:
        this._m_BState = new stWLBoardStateMatrix();
        break;

      default:
        // TODO: Log an error.
        this._m_BState = new stWLBoardStateMatrix();
        break;

    }

    // Initialize the behaviour state.
    this._m_BState._init(this, _descriptor);

    return;

  }

  /**
   * Prepares Win Line Board to process a new Win Line event.
   * 
   * @param {object} _prepareObject optional custom object for preparation.
   * 
   * @returns {void}
   */
  prepare(_prepareObject)
  {

    // Get up, back to work! * whip sounds *
    this._m_BState._prepare(_prepareObject);

    return;

  }

  /**
   * Set the board in sleep mode.
   * 
   * @returns {void}
   */
  sleep()
  {

    // Sweet dreams, state. * kisses the state's head *
    this._m_BState._sleep();

    return;

  }

  /**
   * Plays a winning animation ( or no winning animation) from all the winning
   * lines.
   * 
   * @param {string} _winAnimationKey Win animation key.
   * @param {string} _noWinAnimationKey No win animation key.
   * 
   * @return {void}
   */
  playAllWinningSymbols(_winAnimationKey, _noWinAnimationKey)
  {

    this._m_BState._playAllWinningSymbols(_winAnimationKey, 
                                          _noWinAnimationKey);

    return;

  }

  /**
   * 
   * @returns 
   */
  playAllWinningLines(_config)
  {

    this._m_BState._playAllWinningLines(_config);

    return;

  }

  /**
   * Clears the board from any visible object.
   * 
   * @returns {void} 
   */
  clear()
  {

    this._m_BState._clear();

    return;

  }

  /**
   * Execute a command.
   * 
   * @param {number} _commandID The command's ID.
   * @param {any} _obj Command's additional data.
   * 
   * @returns {void} 
   */
   execute(_commandID, _obj)
   {
 
    this._m_BState._receiveCommand(_commandID, _obj);

    return;
 
  }

  /**
   * Safely destroys this object.
   */
  destroy()
  {

    // Destroy behaviour state.
    this._m_BState._destroy();

    // Detach.
    this._m_BState = null;

    return;

  }

}

///////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////
/// ♦ WIN LINE BOARD: LINE                                                      ///
///////////////////////////////////////////////////////////////////////////////////

/**
 * A win line class refers to the line behind the winning symbols when a "Win
 * Line" is showing up. Don't confuse it with the whole Win Line, because it
 * doesn't have any symbols.
 * 
 * Base interface of every winning line.
 */
export class stWLBLine 
{

  /***********************************************************************/
  /* Public                                                              */
  /***********************************************************************/
  
  /**
   * 
   * 
   * @returns 
   */
  constructor()
  {

    return;

  }

  /***********************************************************************/
  /* Virtual                                                             */
  /***********************************************************************/

  /**
   * [Safe to Override] Called once by the stMWLBoard when it is being 
   * initialized.
   * 
   * @param {any} _desc Descriptor object.
   * 
   * @returns {void} 
   */
  onInit(_desc)
  {

    return;

  }

  /**
   * [Safe to Override] Called once when the line is going to be used.
   * 
   * @returns 
   */
  onPrepare()
  {

    return;

  }

  /**
   * [Safe to Override] Hide all visual elements from this line.
   * 
   * @returns 
   */
  onHide()
  {

    return;

  }

  /**
   * [Safe to Override] Called to set the line track. Use it to create the
   * line position.
   * 
   * @param {any} _config Configuration object.
   * 
   * @returns {void}
   */
  onSetLineTrack(_config)
  {

    return;

  }

  /**
   * [Safe to Override] Called once when the board is not needed at the moment.
   * Use this method to hide all the line elements.
   * 
   * @returns 
   */
  onSleep()
  {

    return;

  }

  /**
   * [Safe to Override] Called once when the line is being destroyed.
   * 
   * @returns {void} 
   */
  onDestroy()
  {

    return;

  }

  /***********************************************************************/
  /* Private                                                             */
  /***********************************************************************/  


  /**
   * Called once by the stMWLBoard when it is being initialized.
   * 
   * @param {object} _desc description object. 
   * 
   * @returns {void} 
   */
  _init(_desc)
  {

    // Custom initialization.
    this.onInit(_desc);

    return;

  }

  /**
   * Prepares the line to handle one or more winning lines.
   * 
   * @returns 
   */
  _prepare()
  {

    // Custom prepare.
    this.onPrepare();

    return;

  }

  /**
   * Called to set the line track.
   * 
   * @param {any} _config Configuration object.
   * 
   * @returns {void}
   */
  _setLineTrack(_config)
  {

    // Custom set line track.
    this.onSetLineTrack(_config);

    return;

  }

  /**
   * Hide all visual elements.
   */
  _hide()
  {

    // Custom hide.
    this.onHide();

    return;

  }

  /**
   * Shutdown the line.
   * 
   * @returns 
   */
  _sleep()
  {

    // Custom sleep.
    this.onSleep();

    return;

  }

  /**
   * Safely destroys the line.
   * 
   * @returns 
   */
  _destroy()
  {

    // Custom destroy.
    this.onDestroy();

    return;

  }

}

/**
 * @classdesc This line is composed by a group of animated sprites called "segments". 
 * Each segment can be played by a Frame by Frame animation.
 */
 export class gjgWLBLineFrameByFrame extends stWLBLine
 {

  /**
   * Constructor.
   * 
   * This line is composed by a group of animated sprites called "segments". 
   * Each segment can be played by a Frame by Frame animation.
   */
  constructor()
  {

    super();

    /**
     * Used to hold the line's segments objects.
     *
     * @name _m_segmentsContainer 
     * @type {Phaser.GameObjects.Container}     
     */
    this._m_segmentsContainer = null;

    /**
     * Indicates if the win line is prepared.
     * 
     * @name _m_isPrepared
     * @type {boolean}
     */
    this._m_isPrepared = false;

  }

  /**
  * [Safe to Override] Called once by the stMWLBoard when it is being 
  * initialized.
  * 
  * @param {stWLBLineFrameByFrameDescriptor} _desc Descriptor object.
  * 
  * @returns {void} 
  */
  onInit(_desc)
  {

    // Save properties.
    let scene = _desc.scene;
    let numSegments = _desc.numSegments;

    // Create container.
    this._m_segmentsContainer = scene.make.container();

    // Creates the line objects.
    for(let index = 0; index < numSegments; ++index)
    {

      // Create line sprite.
      let segmentSprite = scene.make.sprite();

      // Add sprite to container.
      this._m_segmentsContainer.add(segmentSprite);

      ////////////////////////////////////
      // Additional properties

      segmentSprite._m_vector = new Phaser.Math.Vector2();
      segmentSprite._m_width = 0;
      segmentSprite._m_height = 0;
      segmentSprite._m_offset = 0;

    }

    // High level container
    if(_desc.lineContainer !== null)
    {

      _desc.lineContainer.add(this._m_segmentsContainer);

    }

    // Win line is prepared.
    this._m_isPrepared = true;
   
    return;
 
  }

  /**
  * [Safe to Override] Called once when the line is going to be used.
  * 
  * @returns 
  */
  onPrepare()
  {

    if(this._m_isPrepared)
    {

      return;

    }

    // Disable win line container.
    this._m_segmentsContainer.setActive(true);
    this._m_segmentsContainer.setVisible(true);

    // Flip flag.
    this._m_isPrepared = !this._m_isPrepared;

    return;

  }

  /**
  * [Safe to Override] Called to set the line track. Use it to create the
  * line position.
  * 
  * @param {stConfigWLBLineFrameByFrame} _config Configuration object.
  * 
  * @returns {void}
  */
  onSetLineTrack(_config)
  {
 
    // Get track points.
    let aTrackPoints = _config.trackPoints;

    // Enable  line segments.
    this._showLineSegments();
    
    ////////////////////////////////////
    // A. Setup Track

    // Stage 1: Get line vectors.

    let aVectors = this._getLineTrackVectors(aTrackPoints);

    // Stage 2: Filter vector list size.

    aVectors = this._filterLinesVectors(aVectors);

    // Stage 3: Filter track point list size.

    aTrackPoints = this._filterTrackPointsSize(aTrackPoints);

    // Stage 4 : Setup lines.

    this._setupLine(aTrackPoints, 
                    aVectors, 
                    _config.animWinHeight,
                    _config.animNoWinHeight,
                    _config.animOffset,
                    _config.showLine);   
    
    ///////////////////////////////////
    // B. Setup Animation

    // Check if the given animation key is valid.
    if(this._isValidAnimation(_config.animationKey))
    {

      // Get lines size.
      let segmentsSize = this._m_segmentsContainer.length;

      // Play Animation on all lines segments.
      for(let index = 0; index < segmentsSize; ++index)
      {

        // Get segment.
        let segment = this._m_segmentsContainer.getAt(index);

        // Play animation.
        segment.play(_config.animationKey, true);

      }

    }

    ///////////////////////////////////
    // C. Setup Transformation

    // Set the line transformation.
    this._setLineTransform(_config.animationKey, _config.animOffset);

    return;
 
  }

  /**
   * [Safe to Override] Hide all visual elements from this line.
   * 
   * @returns 
   */
  onHide()
  {
 
    // Shutdown segments container.
    this._m_segmentsContainer.setVisible(false);

    return;
 
  }
 
  /**
   * [Safe to Override] Called once when the board is not needed at the moment.
   * Use this method to hide all the line elements.
   * 
   * @returns 
   */
  onSleep()
  {

    if(!this._m_isPrepared)
    {

      return;

    }

    // Stop animations.
    this._stopLineAnimation();

    // Hide line segments.
    this._hideLineSegments();

    // Disable win line container.
    this._m_segmentsContainer.setActive(false);
    this._m_segmentsContainer.setVisible(false);

    // Flip flag.
    this._m_isPrepared = !this._m_isPrepared;
   
    return;
 
  }
 
   /**
   * [Safe to Override] Called once when the line is being destroyed.
   * 
   * @returns {void} 
   */
  onDestroy()
  {

   // Destroy line container.
   this._m_segmentsContainer.destroy();
 
   return;
 
  }

  /***********************************************************************/
  /* Private                                                             */
  /***********************************************************************/

  /****************************************************/
  /* Pipeline Methods                                 */
  /****************************************************/

  /**
   * Disable the line segment visibility.
   * 
   * @returns 
   */
  _hideLineSegments()
  {

    let numSegments = this._m_segmentsContainer.length;

    // Iterate over each line segment.
    for(let index = 0; index < numSegments; ++index)
    {

     // Get line sprite.
     let segmentSprite = this._m_segmentsContainer.getAt(index);

     // Disable line.
     segmentSprite.setVisible(false);

    }

    return;

  }

  /**
   * Enable the line's segments visibility.
   */
  _showLineSegments()
  {

    let numSegments = this._m_segmentsContainer.length;

    // Iterate over each line segment.
    for(let index = 0; index < numSegments; ++index)
    {

     // Get line sprite.
     let segmentSprite = this._m_segmentsContainer.getAt(index);

     // Disable line.
     segmentSprite.setVisible(true);

    }

  }

  /**
   * Get an array of lines vectors. These vectors are NOT normalized.
   * 
   * @param { { x, y }[] } _aTrackPoints 
   * 
   * @returns {Phaser.Math.Vector2[]} Array of vectors.
   */
  _getLineTrackVectors(_aTrackPoints)
  {

    // Get points size.
    let trackPointsSize = _aTrackPoints.length;

    // List of vectors.
    let aVectors = [];

    // Previous point holder.
    let prevPoint = null;

    // Setup line track.
    for(let index = 0; index < trackPointsSize; ++index)
    {

      let point = _aTrackPoints[index];

      if(prevPoint !== null)
      {

        // Create vector.
        let vector = new Phaser.Math.Vector2
        (
          point.x - prevPoint.x,
          point.y - prevPoint.y 
        );

        // Add vector to list.
        aVectors.push(vector);

      }

      // save prev point.
      prevPoint = point;

    }

    // Return list.
    return aVectors;

  }

  /**
   * This filters ensures that the number of vectors in the list is correct,
   * taking into account the number of sprites in the container.
   * 
   * @param {Array} _aVectors list of vectors.
   * 
   * @returns {Array} filtered array.
   */
  _filterLinesVectors(_aVectors)
  {

    // Get the line size.
    let numSegments = this._m_segmentsContainer.length;

    // Get the vector list size.
    let vectorSize = _aVectors.length;

    if(vectorSize < numSegments)
    {

      // Populate the vector list.
      while(_aVectors.length < lineSize)
      {

        // Add a left vector.
        _aVectors.push(new Phaser.Math.Vector2(1, 0));

      }

    }
    else if(vectorSize > numSegments)
    {

      while(_aVectors.length > numSegments)
      {

        // removes last vector.
        _aVectors.pop();

      }

    }

    // Returns filtered vector list.
    return _aVectors;

  }

  /**
   * This filters ensures that the number of vectors in the list is correct,
   * taking into account the number of sprites in the container.
   * 
   * @param {Array} _aVectors list of vectors.
   * 
   * @returns {Array} filtered array.
   */
  _filterTrackPointsSize(_aTrackPoints)
  {

    // Get the line size.
    let numSegments = this._m_segmentsContainer.length;

    // Get the vector list size.
    let pointsSize = _aTrackPoints.length;

    if(pointsSize < numSegments)
    {

      // Populate the points list.
      while(_aTrackPoints.length < lineSize)
      {

        // Add a point.
        _aTrackPoints.push(new Phaser.Math.Vector2(0, 0));

      }

    }
    else if(pointsSize > numSegments)
    {

      while(_aTrackPoints.length > numSegments)
      {

        // removes last vector.
        _aTrackPoints.pop();

      }

    }

    // Returns filtered vector list.
    return _aTrackPoints;

  }

  /**
   * Setup line properties with the given information. This process should get
   * valid data, so make sure that the given information have already passed
   * through all previous preparation al filter process.
   * 
   * @param {any[]} _aTrackPoints 
   * @param {any[]} _aLineVectors 
   * @param {number} _animWinHeight 
   * @param {number} _animNoWinHeight 
   * @param {number} _animOffset
   * @param {boolean} _showLine Indicates is the win line is going to be shown. 
   * 
   * @returns {void} 
   */
  _setupLine(_aTrackPoints, 
             _aLineVectors, 
             _animWinHeight, 
             _animNoWinHeight, 
             _animOffset,
             _showLine)
  {

    // Get the line size.
    let linesSize = this._m_segmentsContainer.length;

    // Setup each line.
    for(let index = 0; index < linesSize; ++index)
    {

      // Get track point.
      let trackPoint = _aTrackPoints[index];

      // Get line.
      let line = this._m_segmentsContainer.getAt(index);

      // Set position.
      line.setPosition(trackPoint.x, trackPoint.y);

      // Set vector.
      line._m_vector = _aLineVectors[index];

      // Setup line width.
      line._m_width = line._m_vector.length() + (_animOffset * 2.0);

      // Setup line height.
      line._m_height = ( trackPoint.isSymbolVisible 
                        ? _animWinHeight 
                        : _animNoWinHeight ); 

      // Setup line offset.
      line._m_offset = (line._m_width * 0.5) - _animOffset;  

    }

    // Line visibility.
    this._m_segmentsContainer.setVisible(_showLine);

    return;

  }

  /**
   * Checks if the given animation key is ready in the Resource Manager.
   * 
   * @param {string} _animationKey Animation's key. 
   * 
   * @returns {boolean} True if the given animation key is a valid animation.
   */
  _isValidAnimation(_animationKey)
  {

    if(_animationKey !== null && _animationKey !== undefined)
    {

      // Get the resource manager.
      let resourceManager = window.stResMngr;

      // Check if animation exists.
      if(resourceManager.animReady(_animationKey))
      {

        // Check if is a frame animation.
        return resourceManager.isFrameAnim(_animationKey);

      }

    }

    // Animation is not valid.
    return false;

  }

  /**
   * Updates the segments' transform.
   * 
   * @param {string} _animationKey Animation's key.
   * @param {number} _animOffset Animation offset.
   */
  _setLineTransform(_animationKey, _animOffset)
  {

    // Check if the given animation key is valid.
    if(this._isValidAnimation(_animationKey))
    {

      // Get the number of segments.
      let numSegment = this._m_segmentsContainer.length;

      for(let index = 0; index < numSegment; ++index)
      {

        // Get segment.
        let segment = this._m_segmentsContainer.getAt(index);

        // Display size.
        segment.setDisplaySize(segment._m_width, segment._m_height);

        // Set the segment origin.
        segment.setOrigin(_animOffset / segment._m_width, 0.5);

        // Set segment's rotation.
        segment.setRotation(segment._m_vector.angle());

      }

    }

    return;

  }

  /**
   * Stops line animations.
   * 
   * @returns {void}
   */
  _stopLineAnimation()
  {

    // Get the number of segments.
    let numSegment = this._m_segmentsContainer.length;

    for(let index = 0; index < numSegment; ++index)
    {

      // Get segment.
      let segment = this._m_segmentsContainer.getAt(index);

      // Stop animation.
      segment.anims.stop();

    }

    return;

  }

}