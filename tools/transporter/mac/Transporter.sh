#!/bin/bash

# //--------------------------------Info---------------------------------------------
# author: Ruben Rodriguez Serrano <ruben@presentcreative.com>
# brief: This command script opens Transporter python script.
# version: 1.0 
# date: 07/26/2019 
# LC: 03/25/2020
# //---------------------------------------------------------------------------------

# Get directory where this shell script is
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd)"
#echo $DIR

# Change the current terminal directory to the shell script path
cd "$DIR"

#echo New Work Directory:
#echo &PWD

# Run the python script
python Transporter.py