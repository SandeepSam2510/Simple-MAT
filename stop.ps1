# Stops what start.ps1 started. Your own MySQL service on port 3306 is never touched.
function Get-Owner([int]$port) {
    Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique
}

foreach ($port in 4200, 8080) {
    foreach ($id in Get-Owner $port) {
        $process = Get-CimInstance Win32_Process -Filter "ProcessId=$id"
        # Only this project's UI and API.
        if ($process.CommandLine -match 'ng\.js|mat-backend') {
            Stop-Process -Id $id -Force
            Write-Host "Stopped port $port."
        }
    }
}

if (Get-Owner 3307) {
    & 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqladmin.exe' --no-defaults '--host=127.0.0.1' '--port=3307' '--user=root' shutdown
    Write-Host 'Stopped the private database.'
}
