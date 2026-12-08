<#
.SYNOPSIS
  Runs the Learning Lab against a throwaway, isolated OpenCode server.
.DESCRIPTION
  Starts `opencode serve` with a redirected HOME and OPENCODE_DB inside a
  fresh temp sandbox directory, then starts the Lab against it. Your real
  OpenCode service, sessions, config, and credential vault are not touched.
  Stopping the Lab (Ctrl+C) also stops the sandbox server and deletes the
  sandbox directory unless -Keep is passed.

  Sandbox mode is for the web app. The Tauri desktop build always talks to
  your shared service (it reads its registration from your real config).
.PARAMETER Port
  Port for the sandboxed OpenCode server (default 4097).
.PARAMETER LabPort
  Port for the Learning Lab web server (default 4173).
.PARAMETER Keep
  Keep the sandbox directory after exit (for inspecting logs/db).
.EXAMPLE
  powershell -File .\start-lab-sandbox.ps1
#>
param(
  [int]$Port = 4097,
  [int]$LabPort = 4173,
  [switch]$Keep
)

$ErrorActionPreference = 'Stop'
$repo = $PSScriptRoot
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$sandbox = Join-Path $env:TEMP "opencode-lab-sandbox\$stamp"
$sandboxHome = Join-Path $sandbox 'home'
New-Item -ItemType Directory -Force $sandboxHome | Out-Null
$sandboxPassword = 'lab-' + [guid]::NewGuid().ToString('N')

Write-Host "Sandbox:  $sandbox"
Write-Host "Starting isolated OpenCode server on http://127.0.0.1:$Port ..."

$serverEnv = @{
  USERPROFILE = $sandboxHome
  HOME = $sandboxHome
  OPENCODE_DB = (Join-Path $sandbox 'opencode.db')
  OPENCODE_PASSWORD = $sandboxPassword
}
$oldEnv = @{}
foreach ($k in $serverEnv.Keys) { $oldEnv[$k] = [Environment]::GetEnvironmentVariable($k) }

$server = $null
try {
  foreach ($k in $serverEnv.Keys) { [Environment]::SetEnvironmentVariable($k, $serverEnv[$k], 'Process') }
  $server = Start-Process cmd -ArgumentList '/c', 'opencode', 'serve', '--port', "$Port" -PassThru -NoNewWindow `
    -RedirectStandardOutput (Join-Path $sandbox 'server.out.log') `
    -RedirectStandardError (Join-Path $sandbox 'server.err.log')
  $auth = 'Basic ' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("opencode:$sandboxPassword"))
  $ready = $false
  $info = $null
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    try {
      $info = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/info" -Headers @{ Authorization = $auth } -TimeoutSec 3
      if ($info.version) { $ready = $true; break }
    } catch {}
  }
  if (-not $ready) { throw "Sandbox server did not become ready on port $Port. Is the port free?" }
  Write-Host "Sandbox OpenCode server ready (version $($info.version)). Your real service is untouched."
  Write-Host "Starting Learning Lab on http://127.0.0.1:$LabPort (Ctrl+C stops both)..."

  $env:OPENCODE_URL = "http://127.0.0.1:$Port"
  $env:OPENCODE_PASSWORD = $sandboxPassword
  $env:PORT = [string]$LabPort
  Push-Location $repo
  try { node app/server.mjs }
  finally { Pop-Location }
}
finally {
  foreach ($k in $oldEnv.Keys) { [Environment]::SetEnvironmentVariable($k, $oldEnv[$k], 'Process') }
  Remove-Item Env:OPENCODE_URL, Env:OPENCODE_PASSWORD, Env:PORT -ErrorAction SilentlyContinue
  if ($server -and -not $server.HasExited) {
    taskkill /PID $server.Id /T /F 2>$null | Out-Null
    Write-Host "Sandbox server stopped."
  }
  if ($Keep) {
    Write-Host "Sandbox kept at $sandbox"
  } else {
    Remove-Item $sandbox -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "Sandbox deleted."
  }
}
