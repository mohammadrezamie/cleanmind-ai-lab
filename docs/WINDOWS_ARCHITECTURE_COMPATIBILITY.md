# Windows architecture compatibility

The v1.0.1 compatibility update adds a native 32-bit Windows build alongside the existing 64-bit build. The simulation engine and educational guide are unchanged. Choose the package that matches the operating system, not just the CPU. Python and Node are build-time dependencies only. A modern supported browser is required; the 2D renderer can be used if WebGL is unavailable.

## Verification

The x86 workflow installs CPython 3.11 x86, checks pointer width, builds the full portable bundle, verifies every bundled PE executable/DLL/PYD uses the x86 machine type, runs relocated HTTP/WebSocket and startup-recovery smoke checks, and records the checksum. Node runs on the hosted build machine and is not included in the end-user package. The x64 build remains separate. These checks use hosted x64 Windows with WOW64; they do not certify every 32-bit OS, graphics driver, older browser or physical device. No support for obsolete Windows versions is claimed.

## Legacy preview

Windows 7 is not supported by the stable x86 or x64 package. A separate [Windows 7 SP1 x86 experimental preview](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1-win7-x86-preview) has its own launcher, checksum, and documented prerequisites. Its relocated backend was tested on hosted Windows Server 2022, not on Windows 7. Actual Windows 7 startup and browser rendering remain open in [issue #196](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/196). Prefer a stable package on a supported Windows system.

## Release

For this compatibility-only v1.0.1 delivery, publication is authorized only for the exact merged PR #195 and after all six exact-main workflows, archive verification for both architectures, correct provenance and verified uploaded assets. The release workflow creates a new version, never modifies v1.0.0, and discloses physical-device limitations. Each architecture has its own ZIP, SHA-256 and provenance. The source and runtime contents remain the same scientific product. Do not label an unverified artifact stable.
