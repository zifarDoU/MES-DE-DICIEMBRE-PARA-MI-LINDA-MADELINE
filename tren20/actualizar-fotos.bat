@echo off
cd /d "%~dp0"
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $pics=@(1..4 | ForEach-Object { 'data:image/jpeg;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path (Get-Location).Path ('imagenes/recuerdo-'+$_+'.jpg')))) }); $js='window.trainPhotoFallback='+ (ConvertTo-Json -InputObject $pics -Compress)+';'; [IO.File]::WriteAllText((Join-Path (Get-Location).Path 'imagenes-fallback.js'),$js,[Text.UTF8Encoding]::new($false)); Write-Host 'Fotos actualizadas para modo local.'"
if errorlevel 1 echo No se pudieron actualizar las fotos. Comprueba los cuatro archivos JPG.
pause
