Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "Mot de passe SMTP Hostinger pour contact@monarquegrp.com (saisie masquée)"
$smtpSecret = Read-Host -AsSecureString
$smtpPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($smtpSecret)
$smtpPassword = $null
try {
  $smtpPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($smtpPointer)
  $env:NODE_ENV = "development"
  $env:SMTP_HOST = "smtp.hostinger.com"
  $env:SMTP_PORT = "587"
  $env:SMTP_SECURE = "false"
  $env:SMTP_USER = "contact@monarquegrp.com"
  $env:SMTP_PASSWORD = $smtpPassword
  $env:SMTP_FROM = "partners@monarquegrp.com"
  $env:INTERNAL_NOTIFICATION_RECIPIENTS = "ameno.aton4@hotmail.com,ruthmbobola@gmail.com"
  docker compose -f docker-compose.dev.yml up --build -d
  docker compose -f docker-compose.dev.yml ps
} finally {
  if ($smtpPointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($smtpPointer)
  }
  Remove-Item Env:SMTP_PASSWORD -ErrorAction SilentlyContinue
  $smtpPassword = $null
}
