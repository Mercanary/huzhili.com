@echo off
set PATH=%PATH%;C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot\bin
javac -version
javac Main.java Player.java
if errorlevel 1 goto error
echo BUILD_OK
java Main
goto end
:error
echo BUILD_FAILED
:end
pause