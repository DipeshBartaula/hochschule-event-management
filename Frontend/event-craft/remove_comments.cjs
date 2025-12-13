const fs = require('fs');
const path = require('path');

// Manually set path or use .
const directory = 'd:\\gdsd-project-group-3\\Frontend\\event-craft\\src';

function removeComments(content) {
    try {
        return content.replace(/("(?:\\[\s\S]|[^"])*"|'(?:\\[\s\S]|[^'])*'|`(?:\\[\s\S]|[^`])*`)|(\/\/.*)|(\/\*[\s\S]*?\*\/)/g, (match, str) => {
            if (str) return str;
            return '';
        });
    } catch (e) {
        return content;
    }
}

function traverseAndClean(dir) {
    if (!fs.existsSync(dir)) {
        console.log("Directory not found: " + dir);
        return;
    }
    const files = fs.readdirSync(dir);

    files.forEach(file => {
        const fullPath = path.join(dir, file);
        try {
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory()) {
                traverseAndClean(fullPath);
            } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
                const content = fs.readFileSync(fullPath, 'utf8');
                const cleanContent = removeComments(content);
                if (content !== cleanContent) {
                    fs.writeFileSync(fullPath, cleanContent, 'utf8');
                    console.log("Cleaned: " + file);
                }
            }
        } catch (e) {
            console.error("Failed on: " + fullPath + " " + e.message);
        }
    });
}

console.log('Starting cleanup...');
traverseAndClean(directory);
console.log('Cleanup complete.');
