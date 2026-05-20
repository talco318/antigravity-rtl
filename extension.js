const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

let myStatusBarItem;

/**
 * JavaScript injected into the IDE workbench to enforce RTL layouts.
 * Detects Hebrew and Arabic characters and applies 'direction: rtl' dynamically,
 * while leaving code elements, pre-formatted blocks, and action buttons untouched.
 */
const rtlScript = `
/* ===== START-ANTIGRAVITY-RTL-JS ===== */
setTimeout(function() {
    function enforceRTL() {
        // Targets paragraph, list items, span tags inside the conversation, and pre-wrap whitespace elements
        const textElements = document.querySelectorAll('#conversation p, #conversation li, #conversation span, .whitespace-pre-wrap');
        
        // Regex includes Hebrew and standard Arabic/Persian/Urdu Unicode ranges
        const rtlRegex = /[\\u0590-\\u05FF\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]/;

        textElements.forEach(el => {
            if (rtlRegex.test(el.textContent) && !el.closest('pre') && !el.closest('code') && !el.closest('button')) {
                el.style.setProperty('direction', 'rtl', 'important');
                el.style.setProperty('text-align', 'right', 'important');
            }
        });

        // Ensure correct layout padding for lists containing RTL items
        document.querySelectorAll('#conversation ul, #conversation ol').forEach(list => {
            if (rtlRegex.test(list.textContent)) {
                list.style.setProperty('padding-right', '1.5em', 'important');
                list.style.setProperty('padding-left', '0', 'important');
            }
        });
    }

    enforceRTL();

    // Set up a MutationObserver to apply RTL overrides dynamically as new chat items render
    const observer = new MutationObserver(() => enforceRTL());
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}, 3000);
/* ===== END-ANTIGRAVITY-RTL-JS ===== */
`;

/**
 * Resolves the path to the main workbench desktop JS file within the active IDE.
 * @returns {string} Absolute path to workbench.desktop.main.js
 */
function getWorkbenchJsPath() {
	const appRoot = vscode.env.appRoot;
	return path.join(appRoot, 'out', 'vs', 'workbench', 'workbench.desktop.main.js');
}

/**
 * Verifies if the RTL injection script is present in the workbench file.
 * @returns {boolean} True if RTL patch is applied, false otherwise.
 */
function checkIsRtlEnabled() {
	try {
		const content = fs.readFileSync(getWorkbenchJsPath(), 'utf8');
		return content.includes('START-ANTIGRAVITY-RTL-JS');
	} catch (err) {
		return false;
	}
}

/**
 * Injects or removes the RTL layout patch from the IDE workbench main JS file.
 */
function toggleRtl() {
	const jsPath = getWorkbenchJsPath();
	try {
		let content = fs.readFileSync(jsPath, 'utf8');
		const isEnabled = content.includes('START-ANTIGRAVITY-RTL-JS');

		if (isEnabled) {
			// Disable: remove the script block
			content = content.replace(/\/\* ===== START-ANTIGRAVITY-RTL-JS ===== \*\/[\s\S]*?\/\* ===== END-ANTIGRAVITY-RTL-JS ===== \*\//, '');
			fs.writeFileSync(jsPath, content.trim(), 'utf8');
			updateStatusBar(false);
			promptRestart('RTL Support Disabled.');
		} else {
			// Enable: append the script block
			fs.writeFileSync(jsPath, content + '\n' + rtlScript, 'utf8');
			updateStatusBar(true);
			promptRestart('RTL Support Enabled!');
		}
	} catch (err) {
		vscode.window.showErrorMessage('Failed to toggle RTL script: ' + err.message);
	}
}

/**
 * Updates the extension status bar indicator based on the current enable/disable status.
 * @param {boolean} isEnabled 
 */
function updateStatusBar(isEnabled) {
	if (isEnabled) {
		myStatusBarItem.text = `$(arrow-left) RTL: ON`;
		myStatusBarItem.tooltip = `Antigravity RTL is Enabled. Click to disable.`;
		myStatusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.prominentBackground');
	} else {
		myStatusBarItem.text = `$(arrow-right) RTL: OFF`;
		myStatusBarItem.tooltip = `Antigravity RTL is Disabled. Click to enable.`;
		myStatusBarItem.backgroundColor = undefined;
	}
	myStatusBarItem.show();
}

/**
 * Prompt the developer/user to reload the window to apply layout overrides.
 * @param {string} message Confirmation message to display
 */
function promptRestart(message) {
	vscode.window.showInformationMessage(message + ' Please restart Antigravity IDE.', 'Restart Now').then(selection => {
		if (selection === 'Restart Now') {
			vscode.commands.executeCommand('workbench.action.reloadWindow');
		}
	});
}

/**
 * Extension activation hook
 * @param {vscode.ExtensionContext} context 
 */
function activate(context) {
	// Register the toggle status command
	let toggleCmd = vscode.commands.registerCommand('antigravity-rtl.toggle', toggleRtl);

	// Create and display the Status Bar Item (aligned to the right side of the status bar)
	myStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
	myStatusBarItem.command = 'antigravity-rtl.toggle';

	// Query current status and sync UI state
	const currentState = checkIsRtlEnabled();
	updateStatusBar(currentState);

	context.subscriptions.push(toggleCmd, myStatusBarItem);
}

/**
 * Extension deactivation hook
 */
function deactivate() { }

module.exports = { activate, deactivate }