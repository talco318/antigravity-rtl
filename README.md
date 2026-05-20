# Antigravity AI Chat RTL Support

A lightweight Visual Studio Code extension designed specifically to patch and fix Right-to-Left (RTL) text rendering for Hebrew and Arabic in the Antigravity IDE built-in AI Chat. 

This extension automatically ensures that while Hebrew text aligns perfectly to the right, code blocks (`<pre>`, `<code>`) and English segments remain correctly formatted from Left-to-Right (LTR).

---

## Features

- **Automatic RTL Text Alignment:** Fixes the frustrating inverted and left-aligned Hebrew text within the IDE's AI chat interface.
- **Smart Formatting:** Intelligent CSS patching ensures that code snippets, markdown syntax, and standard programming symbols retain their original LTR alignment and syntax readability.
- **Toggle via Command Palette:** Easily enable or disable the RTL styling patches on-the-fly without diving into settings.
- **Persistent State:** Remembers your preference across different IDE windows and sessions.

---

## How It Works

Antigravity IDE dynamically renders chat content. This extension patches the underlying workbench styles to apply custom Tailwind and standard CSS overrides (`direction: rtl` and `unicode-bidi: plaintext`) to target classes, providing a native right-to-left experience for bi-directional languages.

---

## Usage

Since the custom UI of Antigravity overrides the standard VS Code Status Bar, the extension can be fully controlled via the global Command Palette:

1. Open the Command Palette by pressing `Ctrl + Shift + P` (or `Cmd + Shift + P` on macOS).
2. Type **`Antigravity RTL: Toggle Status`** and press **Enter**.
3. A notification will appear asking to apply the changes. Click **Restart Now** to refresh the IDE with the proper layout.

---

## Extension Settings & Requirements

This extension requires the following permissions to work correctly:
- Access to the internal application path via `vscode.env.appRoot` to find and inject the custom workbench patch.

---

## Known Issues

- **IDE Updates:** If the Antigravity IDE undergoes a major core release that overwrites its layout core styles, you may simply need to run the `Toggle Status` command again to re-apply the patch.

---

## License

MIT License. Free to use, modify, and distribute. Developed by **talco**.