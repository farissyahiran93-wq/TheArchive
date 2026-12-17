@echo off
cd /d "%~dp0"
set "ARCHIVE_QA_CODE="
node scripts/private-owner-qa.mjs
if errorlevel 1 pause
