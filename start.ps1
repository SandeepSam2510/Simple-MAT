# Starts the database, the API (http://localhost:8080), and the UI (http://localhost:4200).
# Usage:  powershell -ExecutionPolicy Bypass -File .\start.ps1      Stop with .\stop.ps1
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$local = Join-Path $root '.localdb'
$mysqlBin = 'C:\Program Files\MySQL\MySQL Server 8.0\bin'
New-Item -ItemType Directory -Force $local | Out-Null

function Test-Port([int]$port) {
    [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

function Wait-Port([int]$port, [int]$seconds, [string]$what) {
    for ($i = 0; $i -lt $seconds; $i++) {
        if (Test-Port $port) { return }
        Start-Sleep -Seconds 1
    }
    throw "$what did not start on port $port. See the logs in $local."
}

function Invoke-Sql([int]$port, [string]$user, [string]$password, [string]$sql) {
    $env:MYSQL_PWD = $password
    $previous = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    & "$mysqlBin\mysql.exe" --no-defaults "--host=127.0.0.1" "--port=$port" "--user=$user" -e $sql 2>$null | Out-Null
    $ok = $LASTEXITCODE -eq 0
    $ErrorActionPreference = $previous
    $env:MYSQL_PWD = $null
    return $ok
}

foreach ($port in 8080, 4200) {
    if (Test-Port $port) { throw "Port $port is already in use. Run .\stop.ps1 first." }
}

# 1. Database: your own MySQL if .env.local.ps1 can log in, otherwise a private copy in .localdb.
$settings = Join-Path $root '.env.local.ps1'
if (Test-Path $settings) { . $settings }

if ($env:MAT_DB_USER -and (Invoke-Sql 3306 $env:MAT_DB_USER $env:MAT_DB_PASSWORD 'USE mat')) {
    Write-Host "Database: your MySQL on port 3306 (user $env:MAT_DB_USER)."
    $env:MAT_DB_URL = 'jdbc:mysql://localhost:3306/mat'
} else {
    Write-Host "Database: private MySQL in .localdb on port 3307 (your MySQL login is not usable)."
    $data = Join-Path $local 'data'
    if (-not (Test-Path $data)) {
        $ErrorActionPreference = 'Continue'
        & "$mysqlBin\mysqld.exe" --no-defaults --initialize-insecure "--datadir=$data" 2>$null
        $ErrorActionPreference = 'Stop'
    }
    if (-not (Test-Port 3307)) {
        Start-Process "$mysqlBin\mysqld.exe" -WindowStyle Hidden -ArgumentList @(
            '--no-defaults', "--datadir=`"$data`"", '--port=3307', '--bind-address=127.0.0.1', '--mysqlx=OFF',
            '--performance-schema=OFF', '--innodb-buffer-pool-size=32M', "--log-error=`"$local\mysql.log`"")
        Wait-Port 3307 90 'MySQL'
    }
    $secret = Join-Path $local 'db-password.txt'
    if (-not (Test-Path $secret)) { [guid]::NewGuid().ToString('N') | Set-Content $secret -Encoding ascii }
    $env:MAT_DB_USER = 'mat_app'
    $env:MAT_DB_PASSWORD = (Get-Content $secret -TotalCount 1)
    $env:MAT_DB_URL = 'jdbc:mysql://localhost:3307/mat'
    $sql = "CREATE DATABASE IF NOT EXISTS mat CHARACTER SET utf8mb4; " +
        "CREATE USER IF NOT EXISTS 'mat_app'@'localhost' IDENTIFIED BY '$env:MAT_DB_PASSWORD'; " +
        "ALTER USER 'mat_app'@'localhost' IDENTIFIED BY '$env:MAT_DB_PASSWORD'; " +
        "GRANT ALL ON mat.* TO 'mat_app'@'localhost';"
    if (-not (Invoke-Sql 3307 'root' '' $sql)) { throw 'Could not set up the private database.' }
}

# 2. API
Write-Host 'Building the API...'
& mvn -q -B -f "$root\backend\pom.xml" package -DskipTests
if ($LASTEXITCODE -ne 0) { throw 'The API did not build.' }
Start-Process java -WindowStyle Minimized -WorkingDirectory "$root\backend" -ArgumentList @(
    '-Xmx256m', '-XX:TieredStopAtLevel=1', '-XX:+UseSerialGC', '-jar', 'target\mat-backend-1.0.0.jar',
    "--logging.file.name=`"$local\backend.log`"")
Wait-Port 8080 120 'The API'
Write-Host 'API is running on http://localhost:8080'

# 3. UI
if (-not (Test-Path "$root\frontend\node_modules")) {
    & npm --prefix "$root\frontend" ci
    if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' }
}
Start-Process cmd.exe -WindowStyle Minimized -WorkingDirectory "$root\frontend" -ArgumentList '/c', 'npm start'
Wait-Port 4200 180 'The UI'
Write-Host 'UI is running on http://localhost:4200'
