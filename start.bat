@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo   Restaurante Pedidos - Inicializacao
echo ==========================================
echo.

if not exist "backend\.env" (
    if exist "backend\.env.example" (
        echo [1/4] Criando backend\.env a partir de backend\.env.example...
        copy "backend\.env.example" "backend\.env" >nul
    )
)

if not exist "backend\node_modules" (
    echo [2/4] Instalando dependencias do backend...
    pushd backend
    call npm install
    if errorlevel 1 (
        echo Erro ao instalar dependencias do backend.
        popd
        pause
        exit /b 1
    )
    popd
) else (
    echo [2/4] Dependencias do backend ja instaladas.
)

if not exist "frontend\node_modules" (
    echo [3/4] Instalando dependencias do frontend...
    pushd frontend
    call npm install
    if errorlevel 1 (
        echo Erro ao instalar dependencias do frontend.
        popd
        pause
        exit /b 1
    )
    popd
) else (
    echo [3/4] Dependencias do frontend ja instaladas.
)

echo [4/4] Verificando e inicializando banco de dados PostgreSQL...
pushd backend
call npm run init-db
if errorlevel 1 (
    echo.
    echo AVISO: Nao foi possivel inicializar o banco de dados.
    echo Verifique se o PostgreSQL esta rodando e se backend\.env esta configurado corretamente.
    popd
    pause
    exit /b 1
)
popd

echo.
echo Iniciando Backend e Frontend em janelas separadas...
start "Restaurante Pedidos - Backend" cmd /k "cd /d "%~dp0backend" && npm start"
start "Restaurante Pedidos - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo Aplicacao iniciada!
echo Backend:  http://localhost:3000
echo Frontend: http://localhost:5173
echo.
pause
