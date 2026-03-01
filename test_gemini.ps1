$apiKey = $env:GOOGLE_API_KEY
if (-not $apiKey) {
    Write-Error "GOOGLE_API_KEY environment variable is not set. Please set it before running this script."
    exit 1
}

$url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=$apiKey"
$body = @{
    contents = @(
        @{
            parts = @(
                @{ text = "Explain how AI works in a few words" }
            )
        }
    )
} | ConvertTo-Json -Depth 4

try {
    $response = Invoke-RestMethod -Uri $url -Method Post -Body $body -ContentType "application/json"
    "✅ API Call Successful! Response: $($response.candidates[0].content.parts[0].text)" | Set-Content gemini_result.txt
}
catch {
    $err = "API Call Failed. Status: $($_.Exception.Response.StatusCode.value__) `nDetails: $((New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())).ReadToEnd())"
    $err | Set-Content gemini_result.txt
    Write-Host $err -ForegroundColor Red
}
