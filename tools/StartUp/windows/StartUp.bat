@echo off
setlocal enableextensions enabledelayedexpansion

rem //------------------------------Info---------------------------------------------
rem author: Juan Pablo Gutierrez Olarte <onlyjuan@presentcreative.com>
rem brief: This command script opens StartUp python script.
rem version: 1.0 
rem date: 03/16/2021 
rem LC: 03/16/2021
rem //-------------------------------------------------------------------------------

rem // Create python script path
SET myCurrentPath=%~dp0
FOR %%V in ("%~dp0..\") DO set "scriptPath=%%~dpV"
SET newPath="%scriptPath:~0,-1%\StartUp.py"

rem // Run python script
python %newPath%

pause

endlocal
goto :eof