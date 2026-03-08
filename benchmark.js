const fs = require('fs');
const vm = require('vm');

const context = {
    console: console,
    performance: performance
};
vm.createContext(context);

const dataContent = fs.readFileSync('data.js', 'utf8');
vm.runInContext(dataContent, context);

const appContent = fs.readFileSync('app_v2.js', 'utf8');
const match = appContent.match(/function searchAllTopics[\s\S]*?return results;\n\}/);
vm.runInContext(match[0], context);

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
console.log('Baseline Time: ' + (end - start) + ' ms, count: ' + count);
`, context);
