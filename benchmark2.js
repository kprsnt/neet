const fs = require('fs');
const vm = require('vm');

const context = {
    console: console,
    performance: performance
};
vm.createContext(context);

const dataContent = fs.readFileSync('data.js', 'utf8');
vm.runInContext(dataContent, context);

vm.runInContext(`
// Preprocess TOPIC_KEYWORDS to be lowercase once
const LOWERCASE_TOPIC_KEYWORDS = {};
for (const subject in TOPIC_KEYWORDS) {
    LOWERCASE_TOPIC_KEYWORDS[subject] = {};
    for (const chapter in TOPIC_KEYWORDS[subject]) {
        LOWERCASE_TOPIC_KEYWORDS[subject][chapter] = TOPIC_KEYWORDS[subject][chapter].map(k => k.toLowerCase());
    }
}
`, context);

const appContent = fs.readFileSync('app_v2.js', 'utf8');
let match = appContent.match(/function searchAllTopics[\s\S]*?return results;\n\}/);

let updatedFunction = match[0].replace(
    /const keywordMatch = \(TOPIC_KEYWORDS\[subject\]\?\.\[ch\.name\] \|\| \[\]\)\.some\(k => k\.toLowerCase\(\)\.includes\(q\)\);/,
    `const keywordMatch = (LOWERCASE_TOPIC_KEYWORDS[subject]?.[ch.name] || []).some(k => k.includes(q));`
);

vm.runInContext(updatedFunction, context);

vm.runInContext(`
const start = performance.now();
let count = 0;
for(let i=0; i<10000; i++) {
    count += searchAllTopics("cell").length;
    count += searchAllTopics("acid").length;
    count += searchAllTopics("motion").length;
    count += searchAllTopics("a").length;
    count += searchAllTopics("e").length;
}
const end = performance.now();
console.log('Optimized Time: ' + (end - start) + ' ms, count: ' + count);
`, context);
