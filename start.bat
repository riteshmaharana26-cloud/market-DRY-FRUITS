@echo off
echo Starting Shree Shyam BaBa Backend...
start /B python app.py
timeout /t 3 /nobreak >nul
echo Starting Shree Shyam BaBa Login Page...
start "" "http://127.0.0.1:5000/login.html"
echo If the page does not open automatically, please open login.html in your browser manually.
pause
