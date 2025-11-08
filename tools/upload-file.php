<?php
// PHP endpoint to accept direct file uploads and save to x10hosting
// Usage: POST with multipart/form-data, field name: 'image'
// Optional params:
//   name=filename.png  (desired base name)
//   dir=drinks         (subdirectory; defaults to 'drinks')
// Response: application/json { success, url, path, fileName, message }

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit;
}

function respond($arr, $status = 200) {
  http_response_code($status);
  echo json_encode($arr, JSON_UNESCAPED_SLASHES);
  exit;
}

// Debug: Log what we received
error_log('REQUEST_METHOD: ' . $_SERVER['REQUEST_METHOD']);
error_log('CONTENT_TYPE: ' . ($_SERVER['CONTENT_TYPE'] ?? 'not set'));
error_log('POST data keys: ' . implode(', ', array_keys($_POST ?? [])));
error_log('FILES data keys: ' . implode(', ', array_keys($_FILES ?? [])));
if (isset($_FILES['image'])) {
  error_log('FILES[image] error: ' . $_FILES['image']['error']);
  error_log('FILES[image] size: ' . ($_FILES['image']['size'] ?? 0));
}

// Check if file was uploaded
if (!isset($_FILES['image'])) {
  respond([ 
    'success' => false, 
    'message' => 'No file uploaded. FILES keys: ' . implode(', ', array_keys($_FILES ?? [])),
    'debug' => [
      'content_type' => $_SERVER['CONTENT_TYPE'] ?? 'not set',
      'request_method' => $_SERVER['REQUEST_METHOD'] ?? 'not set',
      'has_post' => !empty($_POST),
      'has_files' => !empty($_FILES)
    ]
  ], 400);
}

if ($_FILES['image']['error'] !== UPLOAD_ERR_OK) {
  $error = $_FILES['image']['error'];
  $errors = [
    UPLOAD_ERR_INI_SIZE => 'File exceeds upload_max_filesize',
    UPLOAD_ERR_FORM_SIZE => 'File exceeds MAX_FILE_SIZE',
    UPLOAD_ERR_PARTIAL => 'File was only partially uploaded',
    UPLOAD_ERR_NO_FILE => 'No file was uploaded',
    UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder',
    UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
    UPLOAD_ERR_EXTENSION => 'PHP extension stopped the upload',
  ];
  $msg = $errors[$error] ?? 'Upload error: ' . $error;
  respond([ 'success' => false, 'message' => $msg ], 400);
}

$file = $_FILES['image'];
$name = isset($_REQUEST['name']) ? trim($_REQUEST['name']) : '';
$dir  = isset($_REQUEST['dir'])  ? trim($_REQUEST['dir'])  : 'drinks';

// Validate file type
$allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mimeType, $allowedTypes, true)) {
  respond([ 'success' => false, 'message' => 'Invalid file type. Only images are allowed.' ], 415);
}

// Validate file size (max 5MB)
if ($file['size'] > 5 * 1024 * 1024) {
  respond([ 'success' => false, 'message' => 'File too large. Maximum size is 5MB' ], 413);
}

// Prepare storage directory
$root = realpath(__DIR__ . '/../');
if ($root === false) {
  $root = __DIR__;
}
$saveDir = $root . DIRECTORY_SEPARATOR . $dir;
if (!is_dir($saveDir)) {
  if (!mkdir($saveDir, 0755, true)) {
    respond([ 'success' => false, 'message' => 'Failed to create directory' ], 500);
  }
}

// Generate filename
$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
if ($name !== '') {
  $base = pathinfo($name, PATHINFO_FILENAME);
  $extOverride = pathinfo($name, PATHINFO_EXTENSION);
  if ($extOverride !== '') { $ext = $extOverride; }
} else {
  $base = pathinfo($file['name'], PATHINFO_FILENAME);
  if ($base === '') { $base = 'file'; }
}
$unique = (string) round(microtime(true) * 1000) . '-' . mt_rand(100000, 999999);
$fileName = $base . '-' . $unique . ($ext ? ('.' . $ext) : '');
$savePath = $saveDir . DIRECTORY_SEPARATOR . $fileName;

// Move uploaded file
if (!move_uploaded_file($file['tmp_name'], $savePath)) {
  respond([ 'success' => false, 'message' => 'Failed to save file' ], 500);
}

// Build public URL
$schemeOut = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$hostOut   = $_SERVER['HTTP_HOST'] ?? 'localhost';
$publicPath = '/' . trim($dir, '/') . '/' . rawurlencode($fileName);
$publicUrl  = $schemeOut . '://' . $hostOut . $publicPath;

respond([
  'success'  => true,
  'url'      => $publicUrl,
  'path'     => $dir . '/' . $fileName,
  'fileName' => $fileName,
  'mime'     => $mimeType,
  'bytes'    => $file['size'],
  'message'  => 'File uploaded successfully'
]);

