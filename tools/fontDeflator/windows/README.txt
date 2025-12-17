REQUIREMENTS:
1.- Install python 2.7
2.- Install Font Forge
3.- Create environment variables on the "Path" from "System variables"
	3.1.- C:\Python27
	3.2.- C:\Python27\Scripts
	3.3.- C:\Program Files (x86)\FontForgeBuilds
	3.4.- C:\Program Files (x86)\FontForgeBuilds\bin

USE:
1.- Add the font you want to minify in the "originalFont" folder (Just one font).
2.- Add the language files (json) that have your game strings in "languages" folder.
3.- Run the script (double click FontDeflator.bat).
4.- Now you have your minified fonts per language in the "minifiedFonts" folder.

NOTE: Make sure your original font have all the symbols you use in your language json.
NOTE: Do not erase the Default.json. It contains the default symbols that all fonts need to have.