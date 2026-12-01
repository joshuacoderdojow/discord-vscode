
<div align="center">

# Techura Discord Presence

### Developer Tools & Integrations

**Techura Group Pty Ltd**

Advanced Discord Rich Presence integration for Visual Studio Code.

[![Organisation](https://img.shields.io/badge/Organisation-Techura%20Group-0078D4?style=for-the-badge)](https://github.com/joshuacoderdojow/discord-vscode)
[![Platform](https://img.shields.io/badge/Platform-Visual%20Studio%20Code-007ACC?style=for-the-badge&logo=visualstudiocode)](https://code.visualstudio.com/)
[![Discord](https://img.shields.io/badge/Integration-Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.com/)

[![Build Status](https://github.com/joshuacoderdojow/discord-vscode/actions/workflows/build-extension.yml/badge.svg)](https://github.com/joshuacoderdojow/discord-vscode/actions)
[![GitHub Stars](https://img.shields.io/github/stars/joshuacoderdojow/discord-vscode)](https://github.com/joshuacoderdojow/discord-vscode/stargazers)
[![GitHub Issues](https://img.shields.io/github/issues/joshuacoderdojow/discord-vscode)](https://github.com/joshuacoderdojow/discord-vscode/issues)
[![Licence](https://img.shields.io/github/license/joshuacoderdojow/discord-vscode)](LICENSE)

**Engineering better digital experiences.**

</div>

---

## Overview

Techura Discord Presence is a developer integration designed
to connect Visual Studio Code with Discord Rich Presence,
providing real-time visibility into development activities,
workspaces, programming languages and Git repositories.

Developed as an enhanced fork of Discord Presence, this
project forms part of Techura Group's Developer Tools &
Integrations initiative.

## Core Features

### Development Activity

- Real-time development activity synchronisation.
- Support for over 200 programming languages.
- Active file and workspace identification.
- Live cursor position and line count information.
- File size and diagnostic error reporting.
- Development session elapsed-time tracking.
- Customisable activity descriptions.

### Git Integration

- Automatic Git repository detection.
- Active branch identification.
- Repository name display.
- Direct repository navigation through Discord.
- Repository URL sanitisation.
- Support for HTTPS and SSH repository remotes.

### Editor Compatibility

- Visual Studio Code.
- Visual Studio Code Insiders.
- Cursor.
- Automatic debugging session detection.
- Configurable editor and language icons.

### Privacy & Configuration

- Individual workspace presence controls.
- Configurable activity visibility.
- Optional repository URL visibility.
- Optional timestamp visibility.
- Custom Rich Presence descriptions.
- Manual Discord reconnection.

## Installation

### Install from VSIX

1. Navigate to the repository's GitHub Actions page.
2. Select the latest successful extension build.
3. Download the extension artifact.
4. Extract the downloaded archive.
5. Open Visual Studio Code.
6. Navigate to the Extensions panel.
7. Select **Install from VSIX** from the options menu.
8. Select the downloaded `.vsix` file.
9. Restart Visual Studio Code.

No local Node.js installation is required when installing
a precompiled VSIX package.

### Automated Builds

Extension packaging is handled through GitHub Actions
when the build workflow is configured and enabled.

[View Build Pipeline](https://github.com/joshuacoderdojow/discord-vscode/actions)

## System Requirements

| Component | Requirement |
|-----------|-------------|
| Operating System | Windows, macOS or Linux |
| Editor | Compatible Visual Studio Code installation |
| Discord | Discord Desktop Application |
| Connectivity | Internet connection |
| Git | Optional, for repository integration |
| Node.js | Required for local development only |

## Configuration

Techura Discord Presence can be configured directly through
the Visual Studio Code settings interface.

1. Open Visual Studio Code.
2. Navigate to **File > Preferences > Settings**.
3. Search for **Discord Presence**.
4. Configure the available activity and privacy settings.

Available configuration options include:

- Activity details.
- Workspace visibility.
- Repository information.
- Programming language icons.
- Debugging activity.
- Session timestamps.
- Custom presence strings.

## Troubleshooting

### Windows

Ensure that Visual Studio Code and Discord are running
under the same Windows user account and privilege level.

Running either application with elevated administrator
privileges may interfere with Discord IPC communication.

### Linux

Discord installations distributed through Flatpak or Snap
may require additional configuration to support IPC
communication.

Where appropriate, install Discord directly from the
official distribution available at:

https://discord.com/download

### Connection Issues

If Rich Presence is not displaying correctly:

1. Ensure Discord Desktop is running.
2. Verify that Discord activity sharing is enabled.
3. Confirm that the extension is enabled.
4. Attempt to reconnect using the VS Code Command Palette.
5. Restart Discord and Visual Studio Code.
6. Review the extension output logs.

## Development & Contributions

Techura Group welcomes improvements, bug fixes and
technical contributions to this project.

### Contribution Workflow

1. Fork the repository.
2. Clone your fork.

   ```bash
   git clone https://github.com/your-username/discord-vscode.git
   ```

3. Navigate to the project directory.

   ```bash
   cd discord-vscode
   ```

4. Create a feature branch.

   ```bash
   git checkout -b feature/your-feature
   ```

5. Implement and review your changes.
6. Commit your changes.

   ```bash
   git add .
   git commit -m "feat: implement new feature"
   ```

7. Push your feature branch.

   ```bash
   git push -u origin feature/your-feature
   ```

8. Submit a pull request for review.

### Branch Naming Standards

| Prefix | Purpose |
|--------|---------|
| feature/ | New functionality |
| fix/ | Bug fixes |
| hotfix/ | Critical corrections |
| docs/ | Documentation updates |
| refactor/ | Code improvements |
| release/ | Release preparation |

## Support & Issue Reporting

For technical issues, feature requests or general
project-related enquiries, use the GitHub issue tracker.

[Submit an Issue](https://github.com/joshuacoderdojow/discord-vscode/issues)

When reporting an issue, include:

- Operating system and version.
- Visual Studio Code version.
- Extension version.
- Description of the issue.
- Steps to reproduce.
- Relevant error messages or logs.

Do not include credentials, authentication tokens or
confidential repository information.

## Project Governance

| Information | Details |
|-------------|---------|
| Organisation | Techura Group Pty Ltd |
| Project | Techura Discord Presence |
| Division | Technology & Engineering |
| Department | Developer Tools & Integrations |
| Distribution | GitHub |
| Classification | Open Source |
| Maintenance | Techura Group fork |

## Licence & Attribution

This project is an enhanced fork of the original
Discord Presence extension developed by iCrawl.

Original project:

https://github.com/iCrawl/discord-vscode

Original author:

https://github.com/iCrawl

All original copyright notices, licence conditions and
applicable third-party attributions remain in effect.

Techura Group Pty Ltd is responsible for its own
modifications and enhancements to this fork.

Refer to the [LICENSE](LICENSE) file for applicable
licensing terms.

This project is not officially affiliated with or
endorsed by Microsoft, Visual Studio Code or Discord.

---

<div align="center">

### TECHURA GROUP PTY LTD

**Technology. Infrastructure. Innovation.**

Developer Tools & Integrations  
Technology & Engineering Division

Copyright © 2026 Techura Group Pty Ltd.
Copyright applies to Techura Group's original modifications.

</div>
