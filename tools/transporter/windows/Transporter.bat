@echo off
setlocal enableextensions enabledelayedexpansion

rem //------------------------------Info---------------------------------------------
rem author: Ruben Rodriguez Serrano <ruben@presentcreative.com>
rem brief: This command script opens Transporter python script.
rem version: 1.0 
rem date: 06/24/2019 
rem LC: 03/25/2020
rem //-------------------------------------------------------------------------------

rem // Create python script path
SET myCurrentPath=%~dp0
SET newPath="%myCurrentPath:~0,-1%\Transporter.py"
rem echo %newPath%

rem // Run python script
python %newPath%

pause

endlocal
goto :eof