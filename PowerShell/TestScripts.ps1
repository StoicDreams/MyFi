<#
.SYNOPSIS
Runs the PowerShell scripts' tests (tests/powershell/*.Tests.ps1) with Pester.

.DESCRIPTION
The same in every Stoic Dreams project, so change it in all of them at once. Publish.ps1 runs it.
Pester 5.5 or later is installed for your user the first time, from the PowerShell Gallery, when this computer has none.
Each test runs a script in a temporary folder, never in this project. The tests run one at a time, and nothing is
retried: a test that only sometimes passes is a bug to fix.

.PARAMETER Path
Test files to run, relative to the project root. By default, every *.Tests.ps1 file in tests/powershell.

.PARAMETER Name
Run only the tests whose full name (the Describe and It names, joined by '.') matches one of these wildcards, such as
'*Publish.ps1*runs every step*'.
#>
[CmdletBinding()]
param(
    [string[]]$Path,
    [string[]]$Name
)
$ErrorActionPreference = 'Stop'

$minimum = [version]'5.5.0'
if (-not (Get-Module -ListAvailable -Name Pester | Where-Object Version -GE $minimum)) {
    Write-Host "Installing Pester $minimum or later for your user, which the scripts' tests need." -ForegroundColor Cyan
    Install-Module -Name Pester -MinimumVersion $minimum -Scope CurrentUser -Force -SkipPublisherCheck
}
Import-Module -Name Pester -MinimumVersion $minimum

# (Back with Set-Location -LiteralPath: Pop-Location reads [ ] in the folder it returns to as a wildcard, 2026-12-10)
$startedIn = (Get-Location).ProviderPath
$repo = Split-Path $PSScriptRoot -Parent
# (Pester reads its paths, and the folder it goes back to with Set-Location -Path, as wildcards, 2026-12-10: from a
# folder named with [ ] it starts in the temporary folder, given the tests' full paths escaped)
$runFrom = if ($repo -match '[\[\]*?]') { [System.IO.Path]::GetTempPath() } else { $repo }
Set-Location -LiteralPath $runFrom
try {
    $config = New-PesterConfiguration
    $config.Run.Path = @(@(if ($Path) { $Path } else { 'tests/powershell' }) | ForEach-Object { [System.IO.Path]::Combine($repo, $_) -replace '([\[\]*?`])', '`$1' })
    $config.Run.PassThru = $true
    if ($Name) { $config.Filter.FullName = $Name }
    $config.Output.Verbosity = 'Detailed'
    $result = Invoke-Pester -Configuration $config
    # Not Run.Exit, which would end Publish.ps1 when it runs this.
    if ($result.Result -ne 'Passed') { exit 1 }
    if ($result.PassedCount -eq 0) {
        Write-Host 'No tests ran.' -ForegroundColor Red
        exit 1
    }
}
finally {
    Set-Location -LiteralPath $startedIn
}
