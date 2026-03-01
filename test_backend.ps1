$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:4000"
$email = "test.student.$(Get-Random)@example.com"
$password = "Secret123!"

Write-Host "--- 1. Testing Registration ---" -ForegroundColor Cyan
$regBody = @{
    email             = $email
    password          = $password
    name              = "Test Student"
    currentClass      = "10th"
    targetExam        = "JEE Mains"
    preferredLanguage = "English"
    medium            = "English"
} | ConvertTo-Json

try {
    $regResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $regBody -ContentType "application/json"
    Write-Host "✅ Registration Successful: $($regResponse.email)" -ForegroundColor Green
}
catch {
    Write-Error "Registration Failed: $_"
    exit 1
}

Write-Host "`n--- 2. Testing Login ---" -ForegroundColor Cyan
$loginBody = @{
    email    = $email
    password = $password
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.access_token
    $userId = $loginResponse.user.id
    
    if (-not $token) { throw "No access token received" }
    Write-Host "✅ Login Successful. User ID: $userId" -ForegroundColor Green
}
catch {
    Write-Error "Login Failed: $_"
    exit 1
}

$headers = @{
    Authorization = "Bearer $token"
}

Write-Host "`n--- 3. Testing Dashboard Stats ---" -ForegroundColor Cyan
try {
    $stats = Invoke-RestMethod -Uri "$baseUrl/users/$userId/stats" -Method Get -Headers $headers
    Write-Host "✅ Stats Fetched:" -ForegroundColor Green
    Write-Host "   - AI Tests Taken: $($stats.aiTestsTaken)"
    Write-Host "   - Current Courses: $($stats.currentCourses)"
}
catch {
    Write-Error "Stats Fetch Failed: $_"
}

Write-Host "`n--- 4. Testing Mock Test Generation ---" -ForegroundColor Cyan
try {
    $test = Invoke-RestMethod -Uri "$baseUrl/mock-test/generate?userId=$userId" -Method Get -Headers $headers
    Write-Host "✅ Test Generated: $($test.testId)" -ForegroundColor Green
    Write-Host "   - Questions Count: $($test.questions.Count)"
    Write-Host "✅ Test Generated: $($test.testId)" -ForegroundColor Green
    Write-Host "   - Questions Count: $($test.questions.Count)"
}
catch {
    $errObj = @{
        Status   = $_.Exception.Response.StatusCode.value__
        Response = (New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())).ReadToEnd()
    }
    $errObj | ConvertTo-Json | Set-Content error.log
    Write-Error "Failed. See error.log"
}

Write-Host "`n--- 5. Testing Test History ---" -ForegroundColor Cyan
try {
    $history = Invoke-RestMethod -Uri "$baseUrl/mock-test/history?userId=$userId" -Method Get -Headers $headers
    Write-Host "✅ History Fetched. Count: $($history.Count)" -ForegroundColor Green
}
catch {
    Write-Error "History Fetch Failed: $_"
}
