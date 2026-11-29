$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$logDirectory = Join-Path $env:TEMP "edupulse-logs"
New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null

$javaCandidates = @()
if ($env:JAVA_HOME) {
    $javaCandidates += Join-Path $env:JAVA_HOME "bin\java.exe"
}
$javaCandidates += "C:\Program Files\Java\jdk-21\bin\java.exe"
$javaCandidates += (Get-Command java.exe -ErrorAction SilentlyContinue).Source
$java = $javaCandidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1

if (-not $java) {
    throw "Java 21 executable not found."
}

Write-Host "Using Java: $java"
Write-Host "Log directory: $logDirectory"

function Start-BackendService {
    param(
        [string]$Name,
        [int]$Port,
        [string]$JarPath,
        [int]$TimeoutSeconds = 60
    )

    $listener = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
    if ($listener) {
        Write-Host "$Name is already running on port $Port."
        return
    }

    $stdout = Join-Path $logDirectory "$Name.out.log"
    $stderr = Join-Path $logDirectory "$Name.err.log"

    Write-Host "Starting $Name on port $Port..."
    $cmdLine = "cmd.exe /c `"`"$java`" -jar `"$JarPath`" > `"$stdout`" 2> `"$stderr`"`""
    $res = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{
        CommandLine = $cmdLine
        CurrentDirectory = (Split-Path -Parent $JarPath)
    }

    if ($res.ReturnValue -ne 0) {
        throw "Failed to create process for $Name, return code: $($res.ReturnValue)"
    }

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    do {
        Start-Sleep -Seconds 2
        $listener = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
    } until ($listener -or (Get-Date) -ge $deadline)

    if (-not $listener) {
        $err = Get-Content $stderr -Raw -ErrorAction SilentlyContinue
        throw "$Name did not open port $Port within $TimeoutSeconds seconds. Error: $err"
    }

    Write-Host "$Name is up and listening on port $Port."
}

# 1. Start Eureka Server
$eurekaJar = Join-Path $repoRoot "eureka-server\target\eureka-server-1.0.0.jar"
Start-BackendService -Name "eureka-server" -Port 8761 -JarPath $eurekaJar -TimeoutSeconds 60

# Wait for Eureka readiness
Write-Host "Waiting for Eureka discovery registry..."
$eurekaReady = $false
$deadline = (Get-Date).AddSeconds(30)
do {
    Start-Sleep -Seconds 2
    try {
        $res = Invoke-WebRequest -Uri "http://localhost:8761/eureka/apps" -TimeoutSec 3 -UseBasicParsing
        if ($res.StatusCode -eq 200) { $eurekaReady = $true }
    } catch {}
} until ($eurekaReady -or (Get-Date) -ge $deadline)

if (-not $eurekaReady) {
    Write-Warning "Eureka registry did not respond within timeout, continuing with service startup."
}

# 2. Start Domain Services
$domainServices = @(
    @{ Name = "auth-service"; Port = 8081; Jar = "auth-service\target\auth-service-1.0.0.jar" },
    @{ Name = "student-service"; Port = 8082; Jar = "student-service\target\student-service-1.0.0.jar" },
    @{ Name = "attendance-service"; Port = 8083; Jar = "attendance-service\target\attendance-service-1.0.0.jar" },
    @{ Name = "result-service"; Port = 8084; Jar = "result-service\target\result-service-1.0.0.jar" }
)

foreach ($svc in $domainServices) {
    $jarPath = Join-Path $repoRoot $svc.Jar
    Start-BackendService -Name $svc.Name -Port $svc.Port -JarPath $jarPath -TimeoutSeconds 90
}

# 3. Start API Gateway
$gatewayJar = Join-Path $repoRoot "api-gateway\target\api-gateway-1.0.0.jar"
Start-BackendService -Name "api-gateway" -Port 8080 -JarPath $gatewayJar -TimeoutSeconds 60

# 4. Check / Start Frontend
$frontendPort = 3000
$frontendListener = Get-NetTCPConnection -State Listen -LocalPort $frontendPort -ErrorAction SilentlyContinue
if (-not $frontendListener) {
    Write-Host "Starting frontend Vite server..."
    $feStdout = Join-Path $logDirectory "frontend.out.log"
    $feStderr = Join-Path $logDirectory "frontend.err.log"
    $npmCmd = (Get-Command npm.cmd -ErrorAction Stop).Source
    $feCmdLine = "cmd.exe /c `"`"$npmCmd`" run dev > `"$feStdout`" 2> `"$feStderr`"`""
    $res = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{
        CommandLine = $feCmdLine
        CurrentDirectory = (Join-Path $repoRoot "frontend")
    }

    $deadline = (Get-Date).AddSeconds(30)
    do {
        Start-Sleep -Seconds 2
        $frontendListener = Get-NetTCPConnection -State Listen -LocalPort $frontendPort -ErrorAction SilentlyContinue
    } until ($frontendListener -or (Get-Date) -ge $deadline)

    if ($frontendListener) {
        Write-Host "Frontend is running on port $frontendPort."
    } else {
        Write-Warning "Frontend did not start on port $frontendPort within timeout."
    }
} else {
    Write-Host "Frontend is already running on port $frontendPort."
}

Write-Host "=== All services started successfully ==="
