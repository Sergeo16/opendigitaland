@echo off
REM 🚀 Open Digital Land - Commande unique de démarrage (Windows)
REM Lance l'application complète avec Docker (PostgreSQL + Redis + App)
REM Accessible sur le réseau local (0.0.0.0:3000)

echo ╔════════════════════════════════════════════════════════╗
echo ║     💎 Open Digital Land - Démarrage automatique              ║
echo ╚════════════════════════════════════════════════════════╝
echo.

REM Vérifier Docker
where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Docker n'est pas installé.
    echo    Installez Docker depuis: https://www.docker.com/get-started
    pause
    exit /b 1
)

REM Détecter l'IP locale
echo 📍 Détection de l'IP locale...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    set IP=%%a
    set IP=!IP:~1!
    goto :found
)
:found

if "%IP%"=="" set IP=localhost

echo ✅ IP locale: %IP%
echo.

REM Afficher les informations d'accès
echo 🌐 L'application sera accessible sur:
echo    • Local:    http://localhost:3000
echo    • Réseau:   http://%IP%:3000
echo.
echo 🔐 Identifiants admin (par défaut):
echo    • Email:    admin@opendigitalland.com
echo    • Mot de passe: Admin123!@#
echo.
echo ⚠️  Changez ces identifiants en production !
echo.

echo 🐳 Démarrage des services Docker...
echo    (PostgreSQL + Redis + Application Next.js)
echo.

REM Démarrer
docker-compose -f docker-compose.network.yml up --build

pause
