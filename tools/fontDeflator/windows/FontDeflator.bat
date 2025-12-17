@echo off
setlocal enableextensions enabledelayedexpansion

rem //------------------------------Info---------------------------------------------
rem author: Ruben Rodriguez Serrano <ruben@presentcreative.com>
rem brief: Opens font deflator script
rem version: 1.0 
rem date: 03/04/2020
rem LC: 03/09/2020  
rem //-------------------------------------------------------------------------------

rem // Run script
ffpython FontDeflator.py
pause
endlocal
goto :eof