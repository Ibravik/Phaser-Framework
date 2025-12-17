# authors: Samuel A. Prince Quezada
#          Ruben Rodriguez Serrano
#          Lehi Muñoz
# brief: This tool helps us to create minified fonts
# version: 2.0
# date: 03/04/2020
# LC: 03/09/2020

## Import libraries
import fontforge
import codecs
import json
import os

## Get current work directory path
g_cwdPath = os.getcwd()

## Current languages folder
g_langFolderName = '\\languages'

## Current original ttf folder
g_originalFontFolderName = '\\originalFont'

## New folder name for minified fonts
g_outputFolderName = 'minifiedFonts'

## Languages names
g_langNames = []

## Gets JSON languages paths
def GetLanguagesFilePaths():
  #-- Lang file names
  filePaths = []

  #-- Get all JSON file paths in the subdirectories
  #r=root, d=directories, f = files
  for r, d, f in os.walk(g_cwdPath + g_langFolderName):
    for file in f:
        if '.json' in file:
          filePaths.append(os.path.join(r, file))
          g_langNames.append(os.path.splitext(os.path.basename(file))[0])

  #print(filePaths)
  #print(g_langNames)
  return filePaths

## Creates a ttf for each language found
def CreateLanguageSymbols(_filePaths, _originalFont):
  localID = 0
  for path in _filePaths:
    with open(path, 'r', encoding='utf-8') as f:
      jsonData = json.load(f)

    CreateSymbolList(jsonData, _originalFont, localID)
    localID += 1
  

## Creates the symbol list of the current language
def CreateSymbolList(_jsonData, _originalFont, _ID):
  symbolList = []

  jsonValues = _jsonData.values()
  for value in jsonValues:
    for char in value:
      if char in symbolList:
        continue
      else:
        symbolList.append(char)
  
  CreateFont(symbolList, _originalFont, _ID)

## Creates the new minimized font
def CreateFont(_symbolList, _originalFont, _ID):
  ## Open the original font
  obj = fontforge.open(_originalFont)

  #-- Select characters
  for char in _symbolList:
	  obj.selection.select(('more','unicode'), ord(char))

  #-- Invert selection to delete non essential characters
  obj.selection.invert()

  #-- Delete
  obj.clear()

  #-- Generate new font
  origFontName = os.path.splitext(os.path.basename(_originalFont))[0]
  path = g_cwdPath + '/' + g_outputFolderName + '/' + origFontName + '_' + g_langNames[_ID] + '.ttf'
  obj.generate(path)

  #-- Close the current font
  obj.close()

## Returns original font path
def GetOriginalFont():
  fontPath = None
  path = g_cwdPath + g_originalFontFolderName
  for r, d, f in os.walk(g_cwdPath + g_originalFontFolderName):
    for file in f:
        if '.ttf' in file:
          fontPath = os.path.join(r, file)
          break

  return fontPath

## Creates output folder
def CreateOutputFolder():
  #-- Output path
  tempPath = g_cwdPath + '\\' + g_outputFolderName

  #-- Create output folder
  if not os.path.exists(tempPath):
      try:
          os.mkdir(tempPath)
      except OSError:
          print ("!!! ERROR: Creation of the directory %s failed !!!" % tempPath)
          return False
      else:
          print ("Successfully created the directory %s " % tempPath)
          return True
  
  return True

## Main
if __name__ == '__main__':
  #-- Get all the json file paths
  langFilePaths = GetLanguagesFilePaths()

  ##-- Check if language files exist
  if len(langFilePaths) > 0:
      #-- Get original font
      originalFont = GetOriginalFont()

      ##-- Check if loriginal font exist
      if originalFont == None:
        print("Error: Original font doesn't exist!!")
      else:
        ##-- Create output folder
        if CreateOutputFolder():
          #-- Open each language JSON file and create a list of symbols
          CreateLanguageSymbols(langFilePaths, originalFont)
  else:
    print("Error: Language files don't exist!!")
