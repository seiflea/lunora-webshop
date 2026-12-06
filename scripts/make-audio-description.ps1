# Erzeugt die Audiodeskription (WCAG 1.2.5) fuer das Demo-Video:
#  1. liest die Beschreibungen aus public/media/video/intune-demo.descriptions.de.vtt
#  2. spricht jeden Satz mit einer deutschen Windows-Stimme ein (WAV)
#  3. mischt die Saetze zeitgenau ueber die (leiser gestellte) Musik
#  Ergebnis: public/media/video/intune-demo-ad.mp4
#
# Nutzung (PowerShell):
#   .\scripts\make-audio-description.ps1 -Ffmpeg "C:\...\ffmpeg.exe"
# Optional: -Lang en  (nur zum Testen ohne deutsche Stimme)

param(
  [Parameter(Mandatory = $true)][string]$Ffmpeg,
  [string]$Lang = 'de',
  [double]$MusicVolume = 0.35
)

$ErrorActionPreference = 'Stop'
$root   = Split-Path -Parent $PSScriptRoot
$vtt    = Join-Path $root 'public\media\video\intune-demo.descriptions.de.vtt'
$video  = Join-Path $root 'public\media\video\intune-demo.mp4'
$outMp4 = Join-Path $root 'public\media\video\intune-demo-ad.mp4'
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

# --- Stimme waehlen (WinRT/OneCore bevorzugt, sonst SAPI)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.Language -like "$Lang*" } | Select-Object -First 1
if ($null -eq $voice) { throw "Keine Stimme fuer Sprache '$Lang' installiert. Windows-Einstellungen -> Zeit und Sprache -> Sprache -> Deutsch -> Optionen -> Sprachausgabe installieren." }
Write-Host ("Stimme: {0} ({1})" -f $voice.DisplayName, $voice.Language)

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-WinRt($op, [Type]$type) {
  $t = $asTaskGeneric.MakeGenericMethod($type).Invoke($null, @($op))
  $t.Wait(-1) | Out-Null
  $t.Result
}

$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$synth.Voice = $voice
$ffprobe = $Ffmpeg -replace 'ffmpeg(\.exe)?$', 'ffprobe$1'

# --- Jeden Satz als WAV erzeugen und Laenge pruefen
$n = 0
foreach ($c in $cues) {
  $n++
  $wav = Join-Path $work ("cue-{0}.wav" -f $n)
  $stream = Wait-WinRt ($synth.SynthesizeTextToStreamAsync($c.Text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
  $fs = [System.IO.File]::Create($wav)
  $in.CopyTo($fs); $fs.Close(); $in.Close()
  $dur = [double]::Parse((& $ffprobe -v error -show_entries format=duration -of csv=p=0 $wav).Trim(), [Globalization.CultureInfo]::InvariantCulture)
  $slot = $c.End - $c.Start
  $flag = if ($dur -gt $slot) { '  <-- zu lang, Text kuerzen!' } else { '' }
  Write-Host ("  {0}. {1:N1}s / Platz {2:N1}s{3}  {4}" -f $n, $dur, $slot, $flag, $c.Text)
  $c | Add-Member -NotePropertyName Wav -NotePropertyValue $wav
}

# --- Mischen: Musik leiser, Saetze zeitgenau darueber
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
