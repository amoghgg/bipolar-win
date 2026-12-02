# Set up Bipolar on this Windows PC

**For Claude:** the person you're helping wants Bipolar installed (or updated) on this PC. Follow
these steps in order, run the commands yourself in PowerShell, and tell them in plain words what
you did. Only ask the person to do the steps marked **(person)**.

Bipolar is a terminal app for working with Claude Code: tabs in **Office** and **Personal**
sections, a list of which Claude sessions need you, and sessions that keep running when the window
is closed. It doesn't send anything anywhere, and it won't change Claude Code's settings unless the
person clicks **Turn it on** inside Bipolar. It runs on Windows 10 or 11 (64-bit, x64).

## 1. What did you receive?

- **A zip like `Bipolar-Windows-0.2.0.zip`**, holding a `Bipolar` folder (with `Bipolar.exe`) and
  this file: go to step 2.
- **The source code** (`package.json`, `main.js`, `renderer/`): it's built on a Mac with
  `npm install` and `npm run package`, which makes that zip. Ask the person for the zip instead.

## 2. Install (or update)

Each version goes into its own folder. Bipolar's background service keeps running from the
version that started it, so its files stay in use, and a new version never has to overwrite them.

```powershell
$zip  = "<full path to Bipolar-Windows-0.2.0.zip>"
$ver  = "0.2.0"                                      # from the zip's name
$dest = "$env:LOCALAPPDATA\Programs\Bipolar\$ver"

# An update: close the Bipolar window first. Its sessions keep running and the new version reconnects to them.
Get-Process Bipolar -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | ForEach-Object { $_.CloseMainWindow() | Out-Null }
Start-Sleep 2

$tmp = Join-Path $env:TEMP "bipolar-$ver"
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
Expand-Archive -LiteralPath $zip -DestinationPath $tmp
$src = Get-ChildItem $tmp -Recurse -Filter Bipolar.exe | Select-Object -First 1
New-Item -ItemType Directory -Force $dest | Out-Null
Copy-Item "$($src.DirectoryName)\*" $dest -Recurse -Force
Get-ChildItem $dest -Recurse | Unblock-File          # downloaded files are marked; this stops repeated warnings
Start-Process "$dest\Bipolar.exe"
```

When Bipolar opens, it points the **Start menu** shortcut (and the desktop one, if there is one) at
this copy. Older version folders in `%LOCALAPPDATA%\Programs\Bipolar\` can be deleted after the
next Windows restart. An older copy somewhere else (for example in Downloads) can be deleted then
too. **Never** end `Bipolar.exe` processes in Task Manager: one of them runs everyone's sessions.

## 3. Claude Code

Check `claude --version` in PowerShell. If it's missing, **ask the person before installing**,
then use Anthropic's installer: `irm https://claude.ai/install.ps1 | iex`, and open a new
PowerShell. They sign in the first time they run `claude`.

## 4. First launch (person)

1. **"Windows protected your PC"** (SmartScreen, because the app isn't signed): **More info → Run
   anyway**. This happens once.
2. **"Let Bipolar see what Claude is doing?"** If they click **Turn it on**, Bipolar adds a small
   status hook to `%USERPROFILE%\.claude\settings.json`, after backing it up as
   `settings.json.bipolar-backup`. It's optional; without it, the status is estimated. Don't edit
   that file yourself.
3. There's no lock screen on Windows; Bipolar opens straight into work.

## 5. Check it worked

- **Ctrl+Shift+N** starts a new task; plain Ctrl+C / Ctrl+V copy and paste in the terminal.
- **Settings (Ctrl+,)** shows the version at the bottom, for example `Bipolar 0.2.0 · 1a2b3c4`.
  When asking for help, quote that line.
- Close the window and reopen Bipolar from the Start menu: the tabs come back with their screens.

## If something goes wrong

| What you see | What to do |
|---|---|
| Opening Bipolar just brings up an old window | An old version is still open. Close its window, then start `$dest\Bipolar.exe` again. |
| A tab says it couldn't start the shell | Close the window and reopen Bipolar. If it keeps happening, the person restarts Windows. |
| `claude` isn't recognised inside Bipolar | Open a new PowerShell and check `claude --version`. The installer adds `%USERPROFILE%\.local\bin` to PATH, and Bipolar sees it after a restart of Bipolar. |
| Anything else | `%USERPROFILE%\.config\switchboard\ptyd.log` (the session service). |

## Good to know

- Settings and the tab layout live in `%USERPROFILE%\.config\switchboard\config.json`; the folder
  keeps Bipolar's old name on purpose.
- Closing the window keeps sessions running. **Quit and End All Sessions** (in the palette,
  Ctrl+Shift+P) stops them all.
- **To uninstall:** end all sessions, then delete `%LOCALAPPDATA%\Programs\Bipolar`,
  `%USERPROFILE%\.config\switchboard`, and the Start menu and desktop shortcuts. If they turned on
  the status hook, restore `settings.json` from `settings.json.bipolar-backup`.
