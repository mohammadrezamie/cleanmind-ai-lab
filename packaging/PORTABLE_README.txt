CleanMind AI Lab - Windows x64 portable application
==================================================
Extract the ENTIRE ZIP to a normal local folder.
Open the inner CleanMind folder and double-click CleanMind.exe.
Keep the console open while using the application. Your default browser
opens the local URL printed by the launcher. Ctrl+C or close to stop.
Port 8000 is preferred; if occupied a free local port is selected automatically.

If the window closes or the browser does not open:
1. Double-click DIAGNOSE.cmd in the same folder. It keeps errors visible
   and prints the actual local URL without launching the browser.
2. Open that URL manually if the server is running.
3. Otherwise keep the error text and the startup log printed by the launcher.
   The default is %LOCALAPPDATA%\CleanMind\Logs\startup.log. If that path
   is unavailable, the launcher prints a log path in a temporary folder.
   If no log is printed, copy the error shown by DIAGNOSE.cmd.
4. Check that _internal is beside the EXE, not left inside another ZIP.
   Do not disable Windows security. Report any specific security warning.

No Python, Node.js or package installation is required on the target.
An installed modern browser with WebGL is recommended; the 2D fallback
uses actual Python simulation data. Optional reference links need internet.
This build is unsigned. Verify the SHA-256 checksum and repository.
BUILD-PROVENANCE.json records build inputs; it is not a digital signature.
Explicit ports: CleanMind.exe --port 8010
