const { NCERT_DATA } = require('../data_mock.js');

function getCompletedChaptersMock(count) {
    const completed = [];
    for (let i = 0; i < count; i++) {
        completed.push(`subject-${Math.floor(i/50)}-${i}`);
    }
    return completed;
}

// Simulated large NCERT_DATA for more significant measurements
function generateLargeNCERTData(subjectCount, classCount, chapterCount) {
    const data = {};
    for (let s = 0; s < subjectCount; s++) {
        const subject = `subject-${s}`;
        data[subject] = {};
        for (let c = 0; c < classCount; c++) {
            const classLevel = `${11 + c}`;
            data[subject][classLevel] = [];
            for (let ch = 0; ch < chapterCount; ch++) {
                data[subject][classLevel].push({ number: ch, name: `Chapter ${ch}` });
            }
        }
    }
    return data;
}

const largeNCERTData = generateLargeNCERTData(3, 2, 500); // 3000 chapters total
const largeCompleted = [];
for (const subject in largeNCERTData) {
    for (const classLevel in largeNCERTData[subject]) {
        for (const chapter of largeNCERTData[subject][classLevel]) {
            if (Math.random() > 0.5) {
                largeCompleted.push(`${subject}-${classLevel}-${chapter.number}`);
            }
        }
    }
}

function originalUpdateSubjectProgress(data, completed) {
    const subjects = Object.keys(data);
    const results = {};
    for (const subject of subjects) {
        let total = 0;
        let done = 0;
        for (const classLevel of ['11', '12']) {
            const chapters = data[subject][classLevel];
            total += chapters.length;
            done += chapters.filter(ch => completed.includes(`${subject}-${classLevel}-${ch.number}`)).length;
        }
        results[subject] = total > 0 ? Math.round((done / total) * 100) : 0;
    }
    return results;
}

function optimizedUpdateSubjectProgress(data, completed) {
    const subjects = Object.keys(data);
    const results = {};
    const completedSet = new Set(completed);
    for (const subject of subjects) {
        let total = 0;
        let done = 0;
        for (const classLevel of ['11', '12']) {
            const chapters = data[subject][classLevel];
            total += chapters.length;
            done += chapters.filter(ch => completedSet.has(`${subject}-${classLevel}-${ch.number}`)).length;
        }
        results[subject] = total > 0 ? Math.round((done / total) * 100) : 0;
    }
    return results;
}

function benchmark(fn, data, completed, iterations) {
    const start = process.hrtime.bigint();
    for (let i = 0; i < iterations; i++) {
        fn(data, completed);
    }
    const end = process.hrtime.bigint();
    return Number(end - start) / 1000000; // ms
}

const iterations = 100;
console.log(`Benchmarking with ${largeCompleted.length} completed chapters out of ${3 * 2 * 500} total chapters...`);
const originalTime = benchmark(originalUpdateSubjectProgress, largeNCERTData, largeCompleted, iterations);
console.log(`Original Logic: ${originalTime.toFixed(4)} ms (total for ${iterations} iterations)`);
console.log(`Original Logic: ${(originalTime / iterations).toFixed(4)} ms (average per call)`);

const optimizedTime = benchmark(optimizedUpdateSubjectProgress, largeNCERTData, largeCompleted, iterations);
console.log(`Optimized Logic: ${optimizedTime.toFixed(4)} ms (total for ${iterations} iterations)`);
console.log(`Optimized Logic: ${(optimizedTime / iterations).toFixed(4)} ms (average per call)`);

const improvement = ((originalTime - optimizedTime) / originalTime * 100).toFixed(2);
console.log(`Improvement: ${improvement}%`);

if (JSON.stringify(originalUpdateSubjectProgress(largeNCERTData, largeCompleted)) !==
    JSON.stringify(optimizedUpdateSubjectProgress(largeNCERTData, largeCompleted))) {
    console.error("ERROR: Optimized logic produced different results!");
    process.exit(1);
}
