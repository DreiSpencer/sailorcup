param(
  [Parameter(Mandatory = $true)] [string]$FilePath,
  [string]$Host = $env:X10_HOST,
  [string]$Username = $env:X10_USER,
  [string]$Password = $env:X10_PASS,
  [string]$RemoteDir = "public_html/uploads",
  [switch]$Ftps,
  [string]$BaseUrl = $env:X10_BASE_URL
)

# Basic validation
if (-not (Test-Path -LiteralPath $FilePath)) {
  Write-Error "File not found: $FilePath"
  exit 1
}
if ([string]::IsNullOrWhiteSpace($Host) -or [string]::IsNullOrWhiteSpace($Username) -or [string]::IsNullOrWhiteSpace($Password)) {
  Write-Error "Host, Username, and Password are required. Set X10_HOST, X10_USER, X10_PASS env vars or pass parameters."
  exit 1
}

# Build remote file name
$ext = [IO.Path]::GetExtension($FilePath)
$base = [IO.Path]::GetFileNameWithoutExtension($FilePath)
$unique = [string]([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) + '-' + (Get-Random -Maximum 999999)
$remoteName = ("{0}-{1}{2}" -f $base, $unique, $ext)

# Normalize remote path
$remotePath = "$RemoteDir/$remoteName" -replace "\\","/"
if ($remotePath.StartsWith('/')) { $remotePath = $remotePath.Substring(1) }

# Choose protocol
$scheme = if ($Ftps) { 'ftps' } else { 'ftp' }
$uri = "${scheme}://$Host/$remotePath"

try {
  # Create FtpWebRequest
  $request = [System.Net.FtpWebRequest]::Create($uri)
  $request.Method = [System.Net.WebRequestMethods+Ftp]::UploadFile
  $request.Credentials = New-Object System.Net.NetworkCredential($Username, $Password)
  $request.UseBinary = $true
  $request.UsePassive = $true
  $request.KeepAlive = $false
  if ($Ftps) { $request.EnableSsl = $true }

  # Ensure directory exists by attempting to create it recursively
  function Ensure-RemoteDir($dirPath) {
    $parts = $dirPath -split '/'
    $current = ''
    foreach ($p in $parts) {
      if ([string]::IsNullOrWhiteSpace($p)) { continue }
      $current = "$current/$p"
      $mkUri = "${scheme}://$Host$current"
      $mkReq = [System.Net.FtpWebRequest]::Create($mkUri)
      $mkReq.Method = [System.Net.WebRequestMethods+Ftp]::MakeDirectory
      $mkReq.Credentials = New-Object System.Net.NetworkCredential($Username, $Password)
      $mkReq.UsePassive = $true
      $mkReq.KeepAlive = $false
      if ($Ftps) { $mkReq.EnableSsl = $true }
      try { $resp = $mkReq.GetResponse(); $resp.Close() } catch { # ignore if exists }
    }
  }

  $dirOnly = [System.IO.Path]::GetDirectoryName($remotePath) -replace "\\","/"
  if (-not [string]::IsNullOrWhiteSpace($dirOnly)) { Ensure-RemoteDir("/" + $dirOnly) }

  # Read file bytes
  $bytes = [System.IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $FilePath))
  $request.ContentLength = $bytes.Length
  $reqStream = $request.GetRequestStream()
  $reqStream.Write($bytes, 0, $bytes.Length)
  $reqStream.Close()
  $response = $request.GetResponse()
  $status = $response.StatusDescription
  $response.Close()

  # Build public URL
  $publicUrl = $null
  if (-not [string]::IsNullOrWhiteSpace($BaseUrl)) {
    $trimmedBase = $BaseUrl.TrimEnd('/')
    # Assume files land under public_html relative to domain root
    $publicPath = $remotePath -replace '^public_html/', ''
    $publicUrl = "$trimmedBase/$publicPath"
  }

  $result = [ordered]@{
    success = $true
    host = $Host
    path = $remotePath
    url = $publicUrl
    status = $status
    fileName = $remoteName
  }
  $result | ConvertTo-Json -Depth 3
  exit 0
}
catch {
  $err = $_
  $result = [ordered]@{ success = $false; error = $err.Exception.Message; uri = $uri; path = $remotePath }
  $result | ConvertTo-Json -Depth 3
  exit 1
}



