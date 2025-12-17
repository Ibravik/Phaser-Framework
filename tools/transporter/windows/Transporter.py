# author: Ruben Rodriguez Serrano <ruben@presentcreative.com>
# brief: This tool helps us to obtain psd raw data and use it with pre production purposes.
# version: 4.0
# date: 06/24/2019
# LC: 08/07/2020 

#-- Import sys to manage args arrived
#import sys
#-- To check the python path from where we are taking all the modules installed   
#print(sys.path)

#-- Import psd-tools to manage psd files
from psd_tools import PSDImage

#-- Import json to store the data we want
import json

#-- Import os.path module to look for paths
import os

#-- Import regular expresion operations
import re

#-- Import math module
import math

#-- Get current work directory path
g_cwdPath = os.getcwd()
#print(path) 

#-- Name of the folder where the assets are going to be created 
g_assetsFolderName = 'assets'
g_assetsPath = g_cwdPath + '\\' + g_assetsFolderName

#-- Name of the folder where the json files are going to be created 
g_jsonFolderName = 'json'

#-- Main theme folders
g_mainFolders = []

#-- Psd files
g_psdFiles = []

#-- Psd resolution
g_currentResolution = None

#-- Dummy obj data dictionary
g_ObjData = {
  "layerName": "",
  "folderName": "",
  "parentName": "",
  "layerIndex": 0
}

#-- Dummy interactive data dictionary
g_InteractiveData = {
  "layerName": "",
  "folderName": "",
  "parentName": "",
  "layerIndex": 0,
  "keyword": "",
  "objectType": "",
  "baseLayerName": ""
}

#-- Obtains psd paths and folders
def ObtainPSDData():
    #-- Get all psd files in the subdirectories
    #r=root, d=directories, f = files
    for r, d, f in os.walk(g_cwdPath):
        for file in f:
            if '.psd' in file:
                g_psdFiles.append(os.path.join(r, file))

    #print(g_psdFiles)

    #-- If there are zero psd files we print a msg
    if len(g_psdFiles) == 0:
        return False
    else:
        #-- Get all folders in the current directory
        files = os.listdir(g_cwdPath)
        for file in files:
            if not '.' in file:
                g_mainFolders.append(file)

    #print(g_mainFolders)
    return True

#-- Checks if the current folder is part of the psd path
def isFolderInThePath(_folder, _path):
    ## Use regular expresions (Hot fix)
    ## You can't name your interface folder the same as your project folder
    prog = re.compile(r'\b({0})\b\\'.format(_folder), flags=re.IGNORECASE) 
    result = prog.search(_path, re.DOTALL)
    
    ## if the folder is found
    if result != None:
        return True
    else:
        return False

#-- Removes a STUN keyword from the name arrived
def RemoveKeyFromName(_Name, _key):
    splitName = _Name.split('_')
    layerName = ''
    for word in splitName:
        if _key == word:
            continue
        else:
            layerName += word + '_'

    layerName = layerName[:-1]
    return layerName

#-- Creates an array of relative paths to be loaded by psd-tools
def CreateRelativePaths(_folderName, _psdPaths):
    #-- Iterate through the paths to create the 
    #-- relative path (the path starts in the main folder arrived) of each psd.
    #-- This will be the path psd-tools going to use to open the psd.
    tempNames = []
    for path in _psdPaths:
        #-- Split path in directory names
        tempDirArray = path.split('\\')
        #print(tempDirArray)

        #-- Set default variables to create the relative path 
        initPath = False
        tempPath = _folderName + '\\'
        #-- Iterate through each directory name in the array
        for name in tempDirArray:
            #-- Stores names to create the relative path
            if initPath:
                if 'psd' in name:
                     tempPath += name
                else:
                    tempPath += name + '\\'
            #-- If the current name is the same as the main folder we activate the boolean
            #-- to start storing the next names and create the relative path 
            if name == _folderName:
                 initPath = True
           
        #-- Save the current relative path
        #print(tempPath)
        tempNames.append(tempPath)

    #-- Return relative paths
    #print(tempNames)
    return tempNames

#-- Creates object data
def CreateObjectData(_layer, _objType, _layerName, _layerIndex, _groupName, _mainContainer):
    # Get object
    obj = _mainContainer.get(_objType)

    # Create name
    if not _layerName in obj:
        obj[_layerName] = {}

    global g_currentResolution
    #print(g_currentResolution)

    # Calculate center position
    centerPosX = _layer.left + math.ceil(int(_layer.size[0]) * 0.5)
    centerPosY = _layer.top + math.ceil(int(_layer.size[1]) * 0.5)

    # Create data
    if g_currentResolution is not None:
        obj[_layerName][g_currentResolution] = {'x' : int(math.ceil(_layer.left)), 
                                                'y' : int(math.ceil(_layer.top)),
                                                'cx' : int(centerPosX),
                                                'cy' : int(centerPosY),
                                                'width' : int(_layer.size[0]),
                                                'height' : int(_layer.size[1]),
                                                'layer' : _layerIndex,
                                                'groupOwner' : _groupName}

#-- Create data
def CreateNormalData(_layer, _data, _mainContainer):
    global g_currentResolution
    #-- If the layer is an area
    if '_area' in _data['layerName']:
        #-- Remove keyword from name
        layerName = RemoveKeyFromName(_data['layerName'], 'area')

        #-- Create Object
        CreateObjectData(_layer, 'area', layerName,
                         _data['layerIndex'], _data['parentName'], _mainContainer)

    #-- If the layer is 9slice
    if '_9slice' in _data['layerName']:
        #-- Remove keyword from name
        layerName = RemoveKeyFromName(_data['layerName'], '9slice')

        #-- Create Object
        CreateObjectData(_layer, '9slice', layerName,
                         _data['layerIndex'], _data['parentName'], _mainContainer)

    #-- If the layer is a text input
    elif '_txtIn' in _data['layerName']:
        #-- Remove keyword from name
        layerName = RemoveKeyFromName(_data['layerName'], 'txtIn')

        #-- Create Object
        CreateObjectData(_layer, 'textInput', layerName,
                         _data['layerIndex'], _data['parentName'], _mainContainer)

    #-- If the layer is a text area
    elif '_txt' in _data['layerName']:
        #-- Remove keyword from name
        layerName = RemoveKeyFromName(_data['layerName'], 'txt')

        #-- Create Object
        CreateObjectData(_layer, 'text', layerName,
                         _data['layerIndex'], _data['parentName'], _mainContainer)

    #-- If the layer is an image
    elif '_img' in _data['layerName']:
        #-- Remove keyword from name
        layerName = RemoveKeyFromName(_data['layerName'], 'img')

        #-- Create image name
        keyName = _data['folderName'] + '_' + layerName
        if g_currentResolution is not None:
            keyName = keyName + '_' + g_currentResolution

        assetName = keyName + '.png'

        #-- Create image
        _layer.composite().save(g_assetsPath + '/' + assetName)

        #-- Set name in image objects container
        imageTag = _mainContainer.get("image")
        imageTag[keyName] = str(assetName)

        #-- Create object
        CreateObjectData(_layer, 'sprite', layerName,
                         _data['layerIndex'], _data['parentName'], _mainContainer)

    #-- If the layer is a particle emitter
    elif '_prtl' in _data['layerName']:
        #-- Remove key from name
        layerName = RemoveKeyFromName(_data['layerName'], 'prtl')

        #-- Create Object
        CreateObjectData(_layer, 'particle', layerName,
                         _data['layerIndex'], _data['parentName'], _mainContainer)

    else:
        return

#-- Creates interactive data with all the states
def CreateInteractiveData(_layer, _data, _mainContainer):
    #-- Remove key from name
    layerName = RemoveKeyFromName(_data.get("layerName"), _data.get("keyword"))

    #-- Get reused names
    baseName = _data.get("baseLayerName")

    baseLayer = None
    for stateLayer in _layer:
        if baseName in stateLayer.name:
            baseLayer = stateLayer
        
    if baseLayer is not None:
        #-- Create Object #slider
        CreateObjectData(baseLayer, _data.get("objectType"), layerName,
                         _data.get("layerIndex"), _data.get("parentName"), _mainContainer)
    else:
        print ("!!! ERROR: Oject %s has not %s !!!" % (layerName, baseName))
        return

    for stateLayer in _layer:
        #-- Create checkmark states
        if stateLayer.name == 'checkMark':
            for checkMarkLayer in stateLayer:
                keyName = (_data.get("folderName") + '_' + layerName + '_cm_' + 
                           checkMarkLayer.name)

                if g_currentResolution is not None:
                    keyName = keyName + '_' + g_currentResolution

                assetName = keyName + '.png'

                #-- Create image
                checkMarkLayer.composite().save(g_assetsPath + '/' + assetName)

                #-- Set name in image objects container
                imageTag = _mainContainer.get("image")
                imageTag[keyName] = str(assetName)

        else:
            #-- Create image name
            if stateLayer.name == 'trackFill':
                keyName = _data.get("folderName") + '_' + layerName + '_' + stateLayer.name
            else:
                keyName = (_data.get("folderName") + '_' + _data.get("layerName") + '_' + 
                           stateLayer.name) 
                
            if g_currentResolution is not None:
                keyName = keyName + '_' + g_currentResolution

            assetName = keyName + '.png'

            #-- Create image
            stateLayer.composite().save(g_assetsPath + '/' + assetName)

            #-- Set name in image objects container
            imageTag = _mainContainer.get("image")
            imageTag[keyName] = str(assetName)

#-- Set group data
def SetGroupData(_name, _layerID, _parentName, _mainContainer):
    #-- Set group name, layer ID and parent Name
    groupTag = _mainContainer.get("group")
    groupTag[_name] = {'layer' : _layerID, 'groupOwner' : _parentName}

#-- Creates layer data depending on its type
def CreateData(_layer, _folderName, _parentName, _layerIndex, _mainContainer):
    #-- Create data
    if '_btn' in _layer.name:
        data = g_InteractiveData.copy()
        data["layerName"] = _layer.name
        data["folderName"] = _folderName
        data["parentName"] = _parentName
        data["layerIndex"] = _layerIndex
        data["keyword"] = "btn"
        data["objectType"] = "button"
        data["baseLayerName"] = "idle"
        CreateInteractiveData(_layer, data, _mainContainer)
    elif '_cb' in _layer.name:
        data = g_InteractiveData.copy()
        data["layerName"] = _layer.name
        data["folderName"] = _folderName
        data["parentName"] = _parentName
        data["layerIndex"] = _layerIndex
        data["keyword"] = "cb"
        data["objectType"] = "checkBox"
        data["baseLayerName"] = "idle"
        CreateInteractiveData(_layer, data, _mainContainer)
    elif '_sldr' in _layer.name:
        data = g_InteractiveData.copy()
        data["layerName"] = _layer.name
        data["folderName"] = _folderName
        data["parentName"] = _parentName
        data["layerIndex"] = _layerIndex
        data["keyword"] = "sldr"
        data["objectType"] = "slider"
        data["baseLayerName"] = "trackFill"
        CreateInteractiveData(_layer, data, _mainContainer)
    else:
        data = g_ObjData.copy()
        data["layerName"] = _layer.name
        data["folderName"] = _folderName
        data["parentName"] = _parentName
        data["layerIndex"] = _layerIndex
        CreateNormalData(_layer, data, _mainContainer)

#-- Creates json data from psd
def CreateJSONData(_relativePath, _folderName, _mainContainer):
    #-- Open psd with psd-tools
    psd = PSDImage.open(_relativePath)

    if not psd:
        print("!!! ERROR: COULD NOT OPEN THE NEXT PSD: %s !!!" % _relativePath)
        return

    print(_relativePath + " Loaded")

    #-- Get psd resolution
    resolution = psd.size 
    
    #-- Resolution name
    global g_currentResolution
    g_currentResolution = str(resolution[0]) + 'x' + str(resolution[1])

    #-- tempName
    parentNamesDic = {}

    #-- Iterate each layer
    for layer in psd.descendants():
        ## Get parent name
        parentName = "" if layer.parent.name == "Root" else layer.parent.name

        ## Check if the parent is a special obj group
        ## If does, continue with the next layer
        if ('_btn' in parentName or '_cb' in parentName 
            or '_sldr' in parentName):
            continue

        ## Generate current id
        if parentName in parentNamesDic:
            parentNamesDic.get(parentName)['ID'] += 1 
        else:
            parentNamesDic[parentName] = {'ID' : 0}

        ## Create obj data
        if (layer.is_group() and '_btn' in layer.name or '_cb' in layer.name 
            or '_sldr' in layer.name): ## Special Obj Group
            #print("Special obj group ----> " + layer.name)
            ## Create data
            index = parentNamesDic.get(parentName)['ID']
            CreateData(layer, _folderName, parentName, index, _mainContainer)
        elif layer.is_group(): ## Normal Group
            #print("Group ----> " + layer.name)
            ## Create data
            index = parentNamesDic.get(parentName)['ID']
            SetGroupData(layer.name, index, parentName, _mainContainer)
        else: ## Normal Object
            #print(layer.name)
            ## Create data
            index = parentNamesDic.get(parentName)['ID']
            CreateData(layer, _folderName, parentName, index, _mainContainer)

    #print(parentNamesDic)

#-- Create json with the psd data
def CreateJSON(_folderName, _data):
    #-- Create json folder path
    tempPath = g_cwdPath + '\\' + g_jsonFolderName
    #print(tempPath)
    
    #-- Create json name
    jsonName = _folderName + '.json'
    #-- Create json path
    jsonPath = tempPath + '\\' + jsonName
    with open(jsonPath, 'w') as outfile:  
        json.dump(_data, outfile)

    print("JSON '%s' created" % jsonName)

#-- Creates a new folder
def CreateFolder(_folderName):
    #-- Folder path
    tempPath = g_cwdPath + '\\' + _folderName

    #-- Check for existance
    if not os.path.exists(tempPath):
        try:
            os.mkdir(tempPath)
        except OSError:
            print ("!!! ERROR: Creation of the directory %s failed !!!" % tempPath)
        else:
            print ("Successfully created the directory %s " % tempPath)
    else:
        filelist = [ f for f in os.listdir(tempPath)]
        if len(filelist) > 0:
            print ("Last data removed from the directory %s" % tempPath)
            for f in filelist:
                os.remove(os.path.join(tempPath, f))

def main():
    #-- Create psd paths
    if not ObtainPSDData():
        print('!!! ERROR: NO PSD FILES FOUND !!!')
        return 0

    #-- Create assets folder
    CreateFolder(g_assetsFolderName)

    #-- Create JSON folder
    CreateFolder(g_jsonFolderName)

    #-- Create data for each folder
    for folder in g_mainFolders:
        tempPaths = []
        #-- Get psd files that are in the current folder
        for psdPath in g_psdFiles:
            if isFolderInThePath(folder, psdPath):
                tempPaths.append(psdPath)
        
        if len(tempPaths) == 0:
            print('----> There are not psd files in "%s" folder' % folder)
        else:
            #print(folder)
            #print(tempPaths)
            #-- Create relative paths
            psdRelativePaths = []
            psdRelativePaths = CreateRelativePaths(folder, tempPaths)
            #print(psdRelativePaths)

            #-- Create main objects for JSON data
            mainContainer = {}
            mainContainer['folderName'] = {'name' : folder}
            mainContainer['image'] = {}
            mainContainer['sprite'] = {}
            mainContainer['text'] = {}
            mainContainer['button'] = {}
            mainContainer['checkBox'] = {}
            mainContainer['slider'] = {}
            mainContainer['area'] = {}
            mainContainer['particle'] = {}
            mainContainer['group'] = {}
            mainContainer['9slice'] = {}
            mainContainer['textInput'] = {}
            
            #-- For each psd path name create data
            for path in psdRelativePaths:
                CreateJSONData(path, folder, mainContainer)
            
            #-- Create JSON data
            CreateJSON(folder, mainContainer)

#-- Main
if __name__ == '__main__':
    exit (main())
    