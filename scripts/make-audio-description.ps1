# Erzeugt die Audiodeskription (WCAG 1.2.5) fuer das Demo-Video:
#  1. liest die Beschreibungen aus public/media/video/lunora-demo.descriptions.de.vtt
#  2. holt jeden Satz als WAV - aus eigenen Sprachaufnahmen (-Engine recordings, Standard),
#     mit Google Cloud Text-to-Speech (-Engine google) oder einer Windows-Stimme (-Engine windows)
#  3. mischt die Saetze zeitgenau ueber die (leiser gestellte) Musik
#  Ergebnis: public/media/video/lunora-demo-ad.mp4
#
# Nutzung (PowerShell):
#   .\scripts\make-audio-description.ps1 -Ffmpeg "C:\...\ffmpeg.exe"
# Optional: -Lang en  (nur zum Testen ohne deutsche Stimme)

param(
  [Parameter(Mandatory = $true)][string]$Ffmpeg,
  [ValidateSet('recordings', 'google', 'windows')][string]$Engine = 'recordings',
  [string]$RecordingsDir = 'media\audiodeskription\my recordings',
  # eine Aufnahme pro Beschreibung, in derselben Reihenfolge wie in der VTT-Datei
  [string[]]$RecordingNames = @('New Recording 29 copy.m4a', 'New Recording 30.m4a', 'New Recording 31.m4a', 'New Recording 32.m4a', 'New Recording 33.m4a', 'New Recording 34.m4a'),
  [string]$GoogleVoice = 'de-DE-Neural2-C',
  [string]$Lang = 'de',
  [double]$MusicVolume = 0.35
)

$ErrorActionPreference = 'Stop'
$root   = Split-Path -Parent $PSScriptRoot
$vtt    = Join-Path $root 'public\media\video\lunora-demo.descriptions.de.vtt'
$video  = Join-Path $root 'public\media\video\lunora-demo.mp4'
$outMp4 = Join-Path $root 'public\media\video\lunora-demo-ad.mp4'
$work   = Join-Path $root 'media\audiodeskription'
New-Item -ItemType Directory -Force $work | Out-Null

# --- Cues aus der VTT-Datei lesen
$lines = Get-Content $vtt -Encoding UTF8
$cues = @()
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($lines[$i] -match '^(\d\d):(\d\d):(\d\d\.\d{3}) --> (\d\d):(\d\d):(\d\d\.\d{3})') {
    $start = [int]$Matches[1] * 3600 + [int]$Matches[2] * 60 + [double]::Parse($Matches[3], [Globalization.CultureInfo]::InvariantCulture)
    $end   = [int]$Matches[4] * 3600 + [int]$Matches[5] * 60 + [double]::Parse($Matches[6], [Globalization.CultureInfo]::InvariantCulture)
    $text = ''
    $j = $i + 1
    while ($j -lt $lines.Count -and $lines[$j].Trim() -ne '') { $text += ' ' + $lines[$j].Trim(); $j++ }
    $cues += [pscustomobject]@{ Start = $start; End = $end; Text = $text.Trim() }
  }
}
Write-Host ("{0} Beschreibungen gefunden" -f $cues.Count)

$ffprobe = $Ffmpeg -replace 'ffmpeg(.exe)?$', 'ffprobe$1'

if ($Engine -eq 'recordings') {
  # --- Eigene Sprachaufnahmen: Stille vorne/hinten entfernen, Rauschen unten abschneiden, Lautstaerke angleichen
  $recDir = Join-Path $root $RecordingsDir
  if ($RecordingNames.Count -ne $cues.Count) { throw "Anzahl Aufnahmen ($($RecordingNames.Count)) passt nicht zu Beschreibungen ($($cues.Count))." }
  Write-Host ("Stimme: eigene Aufnahmen aus {0}" -f $RecordingsDir)
  $script:recIndex = 0
  $synthesize = {
    param($text, $wav)
    $name = $RecordingNames[$script:recIndex]
    $script:recIndex++
    if ([string]::IsNullOrWhiteSpace($name)) { return }   # Satz bewusst auslassen
    $src = Join-Path $recDir $name
    if (-not (Test-Path $src)) { throw "Aufnahme fehlt: $src" }
    $clean = 'silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.05,areverse,highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=7'
    & $Ffmpeg -hide_banner -loglevel error -y -i $src -af $clean -ar 48000 -ac 1 $wav
    if ($LASTEXITCODE -ne 0) { throw "ffmpeg konnte $src nicht verarbeiten" }
  }
} elseif ($Engine -eq 'google') {
  # --- Google Cloud Text-to-Speech (REST, API-Schluessel)
  $key = $env:GOOGLE_TTS_API_KEY
  $envFile = Join-Path $root '.env'
  if (-not $key -and (Test-Path $envFile)) {
    $line = Get-Content $envFile | Where-Object { $_ -match '^s*GOOGLE_TTS_API_KEYs*=' } | Select-Object -First 1
    if ($line) { $key = ($line -split '=', 2)[1].Trim().Trim('"') }
  }
  if (-not $key) { throw 'Kein API-Schluessel gefunden. GOOGLE_TTS_API_KEY als Umgebungsvariable oder in .env setzen.' }
  $langCode = ($GoogleVoice -split '-')[0..1] -join '-'
  Write-Host ("Stimme: Google Cloud Text-to-Speech, {0}" -f $GoogleVoice)
  $synthesize = {
    param($text, $wav)
    $body = @{
      input = @{ text = $text }
      voice = @{ languageCode = $langCode; name = $GoogleVoice }
      audioConfig = @{ audioEncoding = 'LINEAR16'; sampleRateHertz = 48000 }
    } | ConvertTo-Json -Depth 4
    $bytes = [Text.Encoding]::UTF8.GetBytes($body)
    $res = Invoke-RestMethod -Method Post -Uri 'https://texttospeech.googleapis.com/v1/text:synthesize' -Headers @{ 'X-Goog-Api-Key' = $key } -ContentType 'application/json; charset=utf-8' -Body $bytes
    [IO.File]::WriteAllBytes($wav, [Convert]::FromBase64String($res.audioContent))
  }
} else {
  # --- Windows-Sprachsynthese (WinRT/OneCore)
  Add-Type -AssemblyName System.Runtime.WindowsRuntime
  $null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
  $voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.Language -like "$Lang*" } | Select-Object -First 1
  if ($null -eq $voice) { throw "Keine Stimme fuer Sprache '$Lang' installiert." }
  Write-Host ("Stimme: {0} ({1})" -f $voice.DisplayName, $voice.Language)
  $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
  $synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
  $synth.Voice = $voice
  $synthesize = {
    param($text, $wav)
    $t = $asTaskGeneric.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null, @($synth.SynthesizeTextToStreamAsync($text)))
    $t.Wait(-1) | Out-Null
    $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($t.Result)
    $fs = [System.IO.File]::Create($wav)
    $in.CopyTo($fs); $fs.Close(); $in.Close()
  }
}

# --- Jeden Satz als WAV erzeugen und Laenge pruefen
$n = 0
foreach ($c in $cues) {
  $n++
  $wav = Join-Path $work ("cue-{0}.wav" -f $n)
  if (Test-Path $wav) { Remove-Item $wav }
  & $synthesize $c.Text $wav
  if (-not (Test-Path $wav)) { Write-Host ("  {0}. ausgelassen (keine Aufnahme)  {1}" -f $n, $c.Text); continue }
  $dur = [double]::Parse((& $ffprobe -v error -show_entries format=duration -of csv=p=0 $wav).Trim(), [Globalization.CultureInfo]::InvariantCulture)
  $slot = $c.End - $c.Start
  $flag = if ($dur -gt $slot) { '  <-- zu lang, Text kuerzen!' } else { '' }
  Write-Host ("  {0}. {1:N1}s / Platz {2:N1}s{3}  {4}" -f $n, $dur, $slot, $flag, $c.Text)
  $c | Add-Member -NotePropertyName Wav -NotePropertyValue $wav
}

# --- Mischen: Musik leiser, Saetze zeitgenau darueber
$cues = @($cues | Where-Object { $_.PSObject.Properties['Wav'] })
$ffArgs = @('-y', '-i', $video)
foreach ($c in $cues) { $ffArgs += @('-i', $c.Wav) }
$filter = "[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=$MusicVolume[m];"
$labels = '[m]'
for ($k = 0; $k -lt $cues.Count; $k++) {
  $ms = [int]($cues[$k].Start * 1000)
  $filter += "[$($k + 1):a]aresample=48000,aformat=channel_layouts=stereo,adelay=${ms}|${ms},volume=2.5[d$k];"
  $labels += "[d$k]"
}
$filter += "${labels}amix=inputs=$($cues.Count + 1):normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[out]"
$ffArgs += @('-filter_complex', $filter, '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', $outMp4)
& $Ffmpeg -hide_banner -loglevel error @ffArgs
if ($LASTEXITCODE -ne 0) { throw "ffmpeg ist mit Code $LASTEXITCODE fehlgeschlagen" }
Write-Host "Fertig: $outMp4"
