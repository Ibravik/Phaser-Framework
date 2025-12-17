import os
import shutil

#Global constants
filePath = os.getcwd()
rootPath = (filePath.split("tools\StartUp"))[0]
themesPath = rootPath + "themes\\"
rootResPath = rootPath + "resources\\"
rootSrcPath = rootPath + "src\\"
srcFolders = ["controllers\\", "managers\\"]

#Gets the project's name and preix from the user and returns them. 
def GetInputs():
#{
    print("Project Name: ")
    projectName = str(input()).lower()
    askPrefix = True
    print("Project prefix: \n(use just 2 characters)")
    while(askPrefix):
        prefix = str(input()).lower()
        if(len(prefix) == 2):
            askPrefix = False
            break

        print("Use just 2 characters for the prefix: ")

    return projectName,prefix
#}

#Creates the all folders required to start a project.
def CreateFolders(projName:str, prefix:str):
#{
    projectPath = themesPath + projName + "\\"
    projResPath = projectPath + "resources\\"
    projSrcPath = projectPath + "src\\"

    if(not(os.path.isdir(projectPath))):
        os.mkdir(projectPath)
    
    if(not(os.path.isdir(projSrcPath))):
        os.mkdir(projSrcPath)

    FillProjecResources(projResPath, prefix)
    FillProjectSrc(projSrcPath, prefix)
    CreateWebpacks(projectPath)
#}

#Fills the resources dir with the required folders and files.
def FillProjecResources(projResPath:str, prefix:str):
#{
    #If a directory with the 'resources' name already exists, is deleted.
    if(os.path.isdir(projResPath)):
        shutil.rmtree(projResPath)
    
    #Then all the resources structure is copied from the root.
    shutil.copytree(rootResPath, projResPath)

    #Next is to rename the GameConfig file to match the prefix
    configPath = projResPath + "config\\"
    if(os.path.isfile(configPath + "stGameConfigOverride.json")):
        os.rename(configPath + "stGameConfigOverride.json", configPath + prefix + "GameConfigOverride.json")
    else:
        print("No config file found. Created a new one")
#}

#Fills the src dir with the required folders and files.
def FillProjectSrc(projSrcPath:str, prefix:str):
#{
    #Copy the controllers path with all its files.
    cntrlPath = projSrcPath + "controllers\\"
    if(not(os.path.isdir(rootSrcPath + "controllers\\"))):
        os.mkdir(cntrlPath)
    else:
        shutil.copytree(rootSrcPath + "controllers\\", cntrlPath)

    #Rename all the controllers to use the prefix
    for file in os.listdir(cntrlPath):
        newName = prefix + (str((file.split("st"))[1]))
        os.rename(cntrlPath + file, cntrlPath + newName)

    #Create the managers directory and copy just the UI manager
    os.mkdir(projSrcPath + "managers\\")
    if(os.path.isdir(rootSrcPath + "managers\\")):
        shutil.copyfile(rootSrcPath + "managers\\" + "stUIManager.js",
                        projSrcPath + "managers\\" + prefix +"UIManager.js")

    #Create an empty UI folder
    os.mkdir(projSrcPath + "UI\\")

    #Copy the index and the main.js files
    shutil.copyfile(rootSrcPath + "index.html", projSrcPath + "index.html")
    shutil.copyfile(rootSrcPath + "stMain.js", projSrcPath + prefix + "Main.js")
#}

#Creates the template webpacks
def CreateWebpacks(projectDir:str):
#{
    if(not(os.path.isfile(themesPath + "webpack.config.theme.js"))):
        with open(projectDir + "webpack.config.dev.js", "a") as f:
            print("Dev webpack created. Needs info.")
        with open(projectDir + "webpack.config.release.js", "a") as f:
            print("Release webpack created. Needs info.")

    shutil.copyfile(themesPath + "webpack.config.theme.js", projectDir + "webpack.config.dev.js")
    shutil.copyfile(themesPath + "webpack.config.theme.js", projectDir + "webpack.config.release.js")
#}

if __name__ == "__main__":
#{
    projName, prefix = GetInputs()
    CreateFolders(projName, prefix)
#}


