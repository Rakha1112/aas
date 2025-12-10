<#
PowerShell helper to create repo, push code and set GitHub Actions secrets using GitHub CLI (gh).
Usage examples:
  # Interactive: create repo (if missing), push and set Vercel secrets
  .\scripts\deploy_setup.ps1 -Repo "Rakha1112/AAS-Hosting" -UseVercel

  # Interactive: run SSH secrets setup
  .\scripts\deploy_setup.ps1 -Repo "Rakha1112/AAS-Hosting" -UseSSH

Requirements:
- Git installed and repo initialized
- GitHub CLI (`gh`) installed and authenticated: `gh auth login`
- Run from repository root
#>

param(
  [string] $Repo = "Rakha1112/AAS-Hosting",
  [switch] $UseVercel,
  [switch] $UseSSH
)

function ExitWith($msg, $code = 1) {
  Write-Host "ERROR: $msg" -ForegroundColor Red
  exit $code
}

# Check for GitHub CLI
try {
  gh --version > $null 2>&1
} catch {
  ExitWith "GitHub CLI (gh) is required. Install from https://cli.github.com/."
}

# Ensure we're in a git repo
$inside = (git rev-parse --is-inside-work-tree 2>$null)
if (-not $inside) {
  Write-Host "Initializing git repository..."
  git init
}

# Ensure a branch named main exists locally
try {
  git rev-parse --verify main > $null 2>&1
} catch {
  # create main branch from current
  git branch -M main 2>$null
}

# Add remote if missing
$remoteUrl = "https://github.com/$Repo.git"
$existingRemote = git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Adding remote origin -> $remoteUrl"
  git remote add origin $remoteUrl
} else {
  Write-Host "Remote origin already set to: $existingRemote"
}

# Check if repo exists on GitHub
$repoExists = $true
try {
  gh repo view $Repo > $null 2>&1
  if ($LASTEXITCODE -ne 0) { $repoExists = $false }
} catch {
  $repoExists = $false
}

if (-not $repoExists) {
  Write-Host "GitHub repository $Repo not found — creating via gh..."
  gh repo create $Repo --public --source=. --remote=origin --push || ExitWith "Failed to create repo via gh"
} else {
  Write-Host "GitHub repo $Repo exists. Proceeding to push local changes."

  # Stage and commit changes if any
  $status = git status --porcelain
  if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host "No changes to commit."
  } else {
    git add -A
    git commit -m "chore: add/update CI and deployment configs" || Write-Host "Commit skipped (maybe no changes to commit)"
  }

  Write-Host "Pushing to origin main..."
  git push -u origin main
}

# Optionally set Vercel secrets
if ($UseVercel) {
  Write-Host "Setting Vercel secrets on GitHub (interactive)..."
  $vercelToken = Read-Host -Prompt "Enter VERCEL_TOKEN (paste token)"
  if (![string]::IsNullOrWhiteSpace($vercelToken)) {
    gh secret set VERCEL_TOKEN --body "$vercelToken" --repo $Repo
  }
  $vercelOrg = Read-Host -Prompt "Enter VERCEL_ORG_ID (optional)"
  if ($vercelOrg) { gh secret set VERCEL_ORG_ID --body "$vercelOrg" --repo $Repo }
  $vercelProj = Read-Host -Prompt "Enter VERCEL_PROJECT_ID (optional)"
  if ($vercelProj) { gh secret set VERCEL_PROJECT_ID --body "$vercelProj" --repo $Repo }
  Write-Host "Vercel secrets set (if provided)."
}

# Optionally set SSH deployment secrets
if ($UseSSH) {
  Write-Host "Setting SSH deployment secrets on GitHub (interactive)..."
  $sshHost = Read-Host -Prompt "Enter SSH_HOST (server IP or domain)"
  if ($sshHost) { gh secret set SSH_HOST --body "$sshHost" --repo $Repo }
  $sshUser = Read-Host -Prompt "Enter SSH_USER (e.g., ubuntu)"
  if ($sshUser) { gh secret set SSH_USER --body "$sshUser" --repo $Repo }
  $deployPath = Read-Host -Prompt "Enter DEPLOY_PATH on server (e.g., /home/ubuntu/digital-library)"
  if ($deployPath) { gh secret set DEPLOY_PATH --body "$deployPath" --repo $Repo }
  $sshPort = Read-Host -Prompt "Enter SSH_PORT (default 22)"
  if ($sshPort) { gh secret set SSH_PORT --body "$sshPort" --repo $Repo }

  $keyPath = Read-Host -Prompt "Enter path to private SSH key file to upload as secret (e.g., C:\Users\you\.ssh\deploy_key)"
  if (Test-Path $keyPath) {
    $keyContent = Get-Content -Raw -Path $keyPath
    gh secret set SSH_KEY --body "$keyContent" --repo $Repo
    Write-Host "SSH_KEY secret stored. Ensure the corresponding public key is in server's authorized_keys."
  } else {
    Write-Host "Key file not found, skipped SSH_KEY."
  }
}

Write-Host "All done. If you enabled Vercel, go to Vercel and import the repo or ensure project settings are configured."
Write-Host "Check GitHub Actions -> Actions tab to watch the workflow run after push." -ForegroundColor Green
