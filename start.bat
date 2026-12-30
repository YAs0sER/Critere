@echo off
rem Windows: install on first launch, then start Critere.
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
    python -m venv .venv || py -3 -m venv .venv || goto error
)
.venv\Scripts\python.exe -m pip install --quiet --disable-pip-version-check -r requirements.txt || goto error
set CRITERE_OPEN_BROWSER=1
.venv\Scripts\python.exe app.py || goto error
exit /b 0

:error
echo.
echo Le lancement a echoue. Verifiez que Python 3.10 ou plus recent est installe.
pause
exit /b 1
