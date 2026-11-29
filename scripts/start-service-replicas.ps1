$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$logDirectory = Join-Path $env:TEMP "edupulse-replicas"
$javaCandidates = @()
if ($env:JAVA_HOME) {
    $javaCandidates += Join-Path $env:JAVA_HOME "bin\java.exe"
}
$javaCandidates += "C:\Program Files\Java\jdk-21\bin\java.exe"
$javaCandidates += (Get-Command java.exe -ErrorAction Stop).Source
$java = $javaCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
$eurekaUrl = "http://localhost:8761/eureka/"
$replicas = @(
    @{ Name = "auth-service"; Port = 8085 },
    @{ Name = "student-service"; Port = 8086 },
    @{ Name = "attendance-service"; Port = 8087 },
    @{ Name = "result-service"; Port = 8088 }
)

try {
    Invoke-WebRequest -Uri ($eurekaUrl + "apps") -TimeoutSec 5 -UseBasicParsing | Out-Null
}
catch {
    throw "Eureka is not reachable at $eurekaUrl. Start Eureka before the service replicas."
}

New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null

foreach ($replica in $replicas) {
    $jar = Join-Path $repoRoot "$($replica.Name)\target\$($replica.Name)-1.0.0.jar"
    if (-not (Test-Path $jar)) {
        throw "Missing service JAR: $jar. Build the backend before starting replicas."
    }

    $listener = Get-NetTCPConnection -State Listen -LocalPort $replica.Port -ErrorAction SilentlyContinue
    if ($listener) {
        throw "Port $($replica.Port) is already in use; cannot start $($replica.Name) replica."
    }

    $stdout = Join-Path $logDirectory "$($replica.Name)-$($replica.Port).out.log"
    $stderr = Join-Path $logDirectory "$($replica.Name)-$($replica.Port).err.log"
    $arguments = '-jar "{0}" --server.port={1} --eureka.client.service-url.defaultZone={2} --eureka.instance.instance-id={3}:{1}' -f `
        $jar, $replica.Port, $eurekaUrl, $replica.Name

    $process = Start-Process -FilePath $java `
        -ArgumentList $arguments `
        -WorkingDirectory (Split-Path -Parent $jar) `
        -RedirectStandardOutput $stdout `
        -RedirectStandardError $stderr `
        -PassThru

    Write-Output "Started $($replica.Name) replica on port $($replica.Port) (PID $($process.Id))."

    $deadline = (Get-Date).AddSeconds(90)
    do {
        Start-Sleep -Seconds 2
        $listener = Get-NetTCPConnection -State Listen -LocalPort $replica.Port -ErrorAction SilentlyContinue
        $process.Refresh()
        if ($process.HasExited -and -not $listener) {
            $errorOutput = Get-Content $stderr -Raw -ErrorAction SilentlyContinue
            throw "$($replica.Name) exited during startup. See $stdout and $stderr. $errorOutput"
        }
    } until ($listener -or (Get-Date) -ge $deadline)

    if (-not $listener) {
        throw "$($replica.Name) did not open port $($replica.Port) within 90 seconds. See $stdout and $stderr."
    }

    $registryUrl = $eurekaUrl.TrimEnd("/") + "/apps/" + $replica.Name.ToUpperInvariant()
    $registered = $false
    $deadline = (Get-Date).AddSeconds(60)
    do {
        Start-Sleep -Seconds 2
        try {
            [xml]$registry = (Invoke-WebRequest -Uri $registryUrl -TimeoutSec 5 -UseBasicParsing).Content
            $instances = @($registry.applications.application.instance)
            $registered = @($instances | Where-Object { $_.instanceId -eq "$($replica.Name):$($replica.Port)" }).Count -gt 0
        }
        catch {
            $registered = $false
        }
    } until ($registered -or (Get-Date) -ge $deadline)

    if (-not $registered) {
        throw "$($replica.Name) on port $($replica.Port) did not register in Eureka within 60 seconds."
    }

    Write-Output "$($replica.Name):$($replica.Port) is registered with Eureka."
}

Write-Output "Replica logs: $logDirectory"
