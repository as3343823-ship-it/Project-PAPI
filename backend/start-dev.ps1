$ErrorActionPreference = 'Stop'

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $projectRoot
$environmentFiles = @(
  (Join-Path $projectRoot 'frontend/.env'),
  (Join-Path $projectRoot '.env')
)
$values = @{}

foreach ($environmentFile in $environmentFiles) {
  if (-not (Test-Path -LiteralPath $environmentFile)) { continue }

  foreach ($line in Get-Content -LiteralPath $environmentFile) {
    if ($line -match '^\s*([^#=\s]+)\s*=\s*(.*?)\s*$') {
      $name = $matches[1]
      $value = $matches[2].Trim().Trim('"').Trim("'")
      if ($name -in @('SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_ANON_KEY', 'CORS_ORIGINS', 'SUPABASE_TIMEOUT_SECONDS', 'LOG_LEVEL', 'AI_REQUESTS_PER_MINUTE')) {
        $values[$name] = $value
      }
      if ($name -eq 'EXPO_PUBLIC_SUPABASE_URL' -and -not $values['SUPABASE_URL']) {
        $values['SUPABASE_URL'] = $value
      }
      if ($name -eq 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY' -and -not $values['SUPABASE_PUBLISHABLE_KEY']) {
        $values['SUPABASE_PUBLISHABLE_KEY'] = $value
      }
    }
  }
}

foreach ($name in @('SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_ANON_KEY', 'CORS_ORIGINS', 'SUPABASE_TIMEOUT_SECONDS', 'LOG_LEVEL', 'AI_REQUESTS_PER_MINUTE')) {
  if ($values.ContainsKey($name) -and $values[$name]) {
    [Environment]::SetEnvironmentVariable($name, $values[$name], 'Process')
  }
}

if (-not $env:CORS_ORIGINS) {
  $env:CORS_ORIGINS = 'http://localhost:8081,http://127.0.0.1:8081,http://localhost:8082,http://127.0.0.1:8082'
}

if (-not $env:SUPABASE_URL -or (-not $env:SUPABASE_PUBLISHABLE_KEY -and -not $env:SUPABASE_ANON_KEY)) {
  Write-Warning 'Supabase não está configurado para o backend. As rotas de perfil e dados privados irão responder com serviço indisponível.'
}

$venvPython = Join-Path $projectRoot '.venv/Scripts/python.exe'
if (Test-Path -LiteralPath $venvPython) {
  & $venvPython -m uvicorn backend.main:app --reload --host 0.0.0.0
  exit $LASTEXITCODE
}

$pythonLauncher = Get-Command py.exe -ErrorAction SilentlyContinue
if ($pythonLauncher) {
  & $pythonLauncher.Source -3.13 -m uvicorn backend.main:app --reload --host 0.0.0.0
  exit $LASTEXITCODE
}

$python = Get-Command python.exe -ErrorAction SilentlyContinue
if ($python -and $python.Source -notmatch '[\\/]WindowsApps[\\/]') {
  & $python.Source -m uvicorn backend.main:app --reload --host 0.0.0.0
  exit $LASTEXITCODE
}

throw 'Python 3.13 não foi encontrado. Instala Python 3.13 e volta a iniciar este script.'
