const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

let myStatusBarItem;

// הלוגיקה המנצחת שלנו
const rtlScript = `
/* ===== START-ANTIGRAVITY-RTL-JS ===== */
setTimeout(function() {
    function enforceRTL() {
        const textElements = document.querySelectorAll('#conversation p, #conversation li, #conversation span, .whitespace-pre-wrap');
        textElements.forEach(el => {
            if (/[\\u0590-\\u05FF]/.test(el.textContent) && !el.closest('pre') && !el.closest('code') && !el.closest('button')) {
                el.style.setProperty('direction', 'rtl', 'important');
                el.style.setProperty('text-align', 'right', 'important');
            }
        });
        document.querySelectorAll('#conversation ul, #conversation ol').forEach(list => {
            if (/[\\u0590-\\u05FF]/.test(list.textContent)) {
                list.style.setProperty('padding-right', '1.5em', 'important');
                list.style.setProperty('padding-left', '0', 'important');
            }
        });
    }
    enforceRTL();
    const observer = new MutationObserver(() => enforceRTL());
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}, 3000);
/* ===== END-ANTIGRAVITY-RTL-JS ===== */
`;

function getWorkbenchJsPath() {
	// שימוש ב-API הרשמי של התוכנה לקבלת תיקיית השורש שלה
	const appRoot = vscode.env.appRoot;
	return path.join(appRoot, 'out', 'vs', 'workbench', 'workbench.desktop.main.js');
}

function checkIsRtlEnabled() {
	try {
		const content = fs.readFileSync(getWorkbenchJsPath(), 'utf8');
		return content.includes('START-ANTIGRAVITY-RTL-JS');
	} catch (err) {
		return false;
	}
}

function toggleRtl() {
	const jsPath = getWorkbenchJsPath();
	try {
		let content = fs.readFileSync(jsPath, 'utf8');
		const isEnabled = content.includes('START-ANTIGRAVITY-RTL-JS');

		if (isEnabled) {
			// כיבוי: מחיקת הבלוק שלנו
			content = content.replace(/\/\* ===== START-ANTIGRAVITY-RTL-JS ===== \*\/[\s\S]*?\/\* ===== END-ANTIGRAVITY-RTL-JS ===== \*\//, '');
			fs.writeFileSync(jsPath, content.trim(), 'utf8');
			updateStatusBar(false);
			promptRestart('RTL Support Disabled.');
		} else {
			// הדלקה: הזרקת הבלוק
			fs.writeFileSync(jsPath, content + '\n' + rtlScript, 'utf8');
			updateStatusBar(true);
			promptRestart('RTL Support Enabled!');
		}
	} catch (err) {
		vscode.window.showErrorMessage('Failed to toggle RTL script. ' + err.message);
	}
}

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

function promptRestart(message) {
	vscode.window.showInformationMessage(message + ' Please restart Antigravity IDE.', 'Restart Now').then(selection => {
		if (selection === 'Restart Now') {
			vscode.commands.executeCommand('workbench.action.reloadWindow');
		}
	});
}

function activate(context) {
	// רישום פקודת ההחלפה
	let toggleCmd = vscode.commands.registerCommand('antigravity-rtl.toggle', toggleRtl);

	// יצירת הכפתור בשורת המצב (בצד ימין)
	myStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
	myStatusBarItem.command = 'antigravity-rtl.toggle';

	// בדיקת מצב נוכחי בהפעלה ועדכון הכפתור
	const currentState = checkIsRtlEnabled();
	updateStatusBar(currentState);

	context.subscriptions.push(toggleCmd, myStatusBarItem);
}

function deactivate() { }

module.exports = { activate, deactivate }