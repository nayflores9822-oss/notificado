const fs = require('fs');
const path = require('path');

function getChromeExecutablePath() {
    const baseDir = path.join(__dirname, '.local-browser', 'chrome');
    if (!fs.existsSync(baseDir)) return null;
    
    const buildFolders = fs.readdirSync(baseDir).filter(f => !f.startsWith('.'));
    if (buildFolders.length === 0) return null;
    
    const buildFolder = buildFolders[0];
    const execPath = path.join(baseDir, buildFolder, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing');
    
    if (fs.existsSync(execPath)) {
        return execPath;
    }
    return null;
}

module.exports = { getChromeExecutablePath };
