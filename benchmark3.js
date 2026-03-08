const fs = require('fs');
const vm = require('vm');

const context = {
    console: console,
    performance: performance,
    document: { addEventListener: () => {} },
    window: {},
    setInterval: () => {},
    setTimeout: () => {}
};
vm.createContext(context);

const dataContent = fs.readFileSync('data.js', 'utf8');
vm.runInContext(dataContent, context);

const appContent = fs.readFileSync('app_v2.js', 'utf8');
// This runs the whole app_v2.js to initialize LOWERCASE_TOPIC_KEYWORDS and define searchAllTopics
vm.runInContext(appContent, context);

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
console.log('Final Application Time: ' + (end - start) + ' ms, count: ' + count);
`, context);
