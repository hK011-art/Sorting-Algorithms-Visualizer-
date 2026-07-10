let array = [];
let sorting = false;
let speed = 50;
let arraySize = 50;
let bars = [];
let barStates = [];
let comparisons = 0;
let swaps = 0;
let stepMode = false;
let stepCount = 0;
let stepResolver = null;
let startTime = 0;

const arrayContainer = document.getElementById('arrayContainer');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const generateBtn = document.getElementById('generateBtn');
const stepModeBtn = document.getElementById('stepModeBtn');
const stepBtn = document.getElementById('stepBtn');
const algorithmSelect = document.getElementById('algorithm');
const arrayPresetSelect = document.getElementById('arrayPreset');
const speedSlider = document.getElementById('speed');
const arraySizeSlider = document.getElementById('arraySize');
const speedValue = document.getElementById('speedValue');
const arraySizeValue = document.getElementById('arraySizeValue');
const comparisonCount = document.getElementById('comparisonCount');
const swapCount = document.getElementById('swapCount');
const timeCount = document.getElementById('timeCount');
const stepCountEl = document.getElementById('stepCount');
const arraySizeStat = document.getElementById('arraySizeStat');
const speedStat = document.getElementById('speedStat');
const statusText = document.getElementById('statusText');
const statusBadge = document.getElementById('statusBadge');
const algorithmInfo = document.getElementById('algorithmInfo');
const complexityText = document.getElementById('complexityText');
const bestCaseText = document.getElementById('bestCaseText');
const averageCaseText = document.getElementById('averageCaseText');
const complexityBadge = document.getElementById('complexityBadge');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

const algorithmMeta = {
    bubble: {
        description: 'Bubble sort compares neighboring values and swaps them until the list is fully sorted.',
        complexity: 'O(n²)',
        best: 'O(n)',
        average: 'O(n²)'
    },
    insertion: {
        description: 'Insertion sort builds the final array one item at a time by placing each value in its correct position.',
        complexity: 'O(n²)',
        best: 'O(n)',
        average: 'O(n²)'
    },
    selection: {
        description: 'Selection sort repeatedly picks the smallest remaining value and places it into position.',
        complexity: 'O(n²)',
        best: 'O(n²)',
        average: 'O(n²)'
    },
    merge: {
        description: 'Merge sort divides the array into halves, sorts each half, and merges them back together.',
        complexity: 'O(n log n)',
        best: 'O(n log n)',
        average: 'O(n log n)'
    },
    quick: {
        description: 'Quick sort chooses a pivot and partitions the array around it for fast sorting.',
        complexity: 'O(n log n)',
        best: 'O(n log n)',
        average: 'O(n log n)'
    },
    heap: {
        description: 'Heap sort uses a binary heap to repeatedly extract the maximum element into its sorted position.',
        complexity: 'O(n log n)',
        best: 'O(n log n)',
        average: 'O(n log n)'
    }
};

function updateStats() {
    comparisonCount.textContent = comparisons;
    swapCount.textContent = swaps;
    stepCountEl.textContent = stepCount;
    arraySizeStat.textContent = arraySize;
    speedStat.textContent = speed;
    const elapsed = sorting ? ((performance.now() - startTime) / 1000).toFixed(1) : '0.0';
    timeCount.textContent = `${elapsed}s`;
    const progress = Math.min(100, Math.round((stepCount / Math.max(1, arraySize * arraySize * 2)) * 100));
    progressFill.style.width = `${progress}%`;
    progressText.textContent = `${progress}%`;
}

function updateStatus(message, state = 'idle') {
    statusText.textContent = message;
    statusBadge.textContent = state === 'running' ? 'Running' : state === 'success' ? 'Sorted' : 'Idle';
    statusBadge.className = `status-pill ${state}`;
}

function updateAlgorithmInfo() {
    const meta = algorithmMeta[algorithmSelect.value] || algorithmMeta.bubble;
    algorithmInfo.textContent = meta.description;
    complexityText.textContent = `${meta.complexity} time complexity`;
    bestCaseText.textContent = meta.best;
    averageCaseText.textContent = meta.average;
    complexityBadge.textContent = meta.complexity;
}

function updateStepButtonState() {
    stepBtn.disabled = !sorting || !stepMode;
}

function applyBarStates() {
    bars.forEach((bar, idx) => {
        bar.className = 'array-bar';
        if (barStates[idx] === 'sorted') {
            bar.classList.add('sorted');
        } else if (barStates[idx]) {
            bar.classList.add(barStates[idx]);
        }
    });
}

function setBarState(indices, state) {
    indices.forEach(idx => {
        if (bars[idx] && barStates[idx] !== 'sorted') {
            barStates[idx] = state;
        }
    });
    applyBarStates();
}

function markSorted(indices) {
    indices.forEach(idx => {
        if (bars[idx]) {
            barStates[idx] = 'sorted';
        }
    });
    applyBarStates();
}

function resetBars() {
    barStates = Array(array.length).fill('default');
    applyBarStates();
}

function createPresetArray() {
    const preset = arrayPresetSelect.value;
    array = [];

    if (preset === 'nearly') {
        for (let i = 0; i < arraySize; i++) {
            array.push(i + 1);
        }
        for (let i = 0; i < Math.max(3, Math.floor(arraySize / 8)); i++) {
            const a = Math.floor(Math.random() * arraySize);
            const b = Math.floor(Math.random() * arraySize);
            [array[a], array[b]] = [array[b], array[a]];
        }
    } else if (preset === 'reverse') {
        for (let i = arraySize; i > 0; i--) {
            array.push(i);
        }
    } else if (preset === 'few') {
        const values = [24, 56, 89, 120, 180, 240, 300, 360];
        for (let i = 0; i < arraySize; i++) {
            array.push(values[Math.floor(Math.random() * values.length)]);
        }
    } else {
        for (let i = 0; i < arraySize; i++) {
            array.push(Math.floor(Math.random() * 380) + 20);
        }
    }
}

function generateArray() {
    createPresetArray();
    renderArray();
    comparisons = 0;
    swaps = 0;
    stepCount = 0;
    updateStats();
    updateStatus('Ready to sort');
}

function renderArray() {
    arrayContainer.innerHTML = '';
    bars = [];
    const containerWidth = arrayContainer.offsetWidth || 900;
    const barWidth = Math.max((containerWidth / arraySize) - 2, 2);

    array.forEach(value => {
        const bar = document.createElement('div');
        bar.className = 'array-bar';
        bar.style.height = `${(value / 400) * 100}%`;
        bar.style.width = `${barWidth}px`;
        arrayContainer.appendChild(bar);
        bars.push(bar);
    });

    resetBars();
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForAdvance() {
    stepCount += 1;
    updateStats();

    if (stepMode) {
        await new Promise(resolve => {
            stepResolver = resolve;
        });
        stepResolver = null;
    } else {
        await sleep(Math.max(10, 110 - speed));
    }
}

function requestNextStep() {
    if (stepResolver) {
        const resolve = stepResolver;
        stepResolver = null;
        resolve();
    }
}

function recordComparison() {
    comparisons += 1;
    updateStats();
}

function recordSwap() {
    swaps += 1;
    updateStats();
}

async function bubbleSort() {
    const n = array.length;
    const sortedIndices = [];

    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (!sorting) return;
            setBarState([j, j + 1], 'comparing');
            recordComparison();
            await waitForAdvance();

            if (array[j] > array[j + 1]) {
                setBarState([j, j + 1], 'swapping');
                recordSwap();
                [array[j], array[j + 1]] = [array[j + 1], array[j]];
                [bars[j].style.height, bars[j + 1].style.height] = [bars[j + 1].style.height, bars[j].style.height];
                await waitForAdvance();
            }
        }
        sortedIndices.push(n - i - 1);
        markSorted(sortedIndices);
    }
    sortedIndices.push(0);
    markSorted(sortedIndices);
}

async function insertionSort() {
    markSorted([0]);

    for (let i = 1; i < array.length; i++) {
        if (!sorting) return;
        let key = array[i];
        let keyHeight = bars[i].style.height;
        let j = i - 1;

        setBarState([i], 'comparing');
        recordComparison();
        await waitForAdvance();

        while (j >= 0 && array[j] > key) {
            if (!sorting) return;
            setBarState([j, j + 1], 'swapping');
            recordSwap();
            array[j + 1] = array[j];
            bars[j + 1].style.height = bars[j].style.height;
            await waitForAdvance();
            j--;
        }
        array[j + 1] = key;
        bars[j + 1].style.height = keyHeight;
        markSorted([i]);
    }
}

async function selectionSort() {
    const n = array.length;

    for (let i = 0; i < n - 1; i++) {
        if (!sorting) return;
        let minIdx = i;
        setBarState([i], 'comparing');

        for (let j = i + 1; j < n; j++) {
            if (!sorting) return;
            setBarState([minIdx, j], 'comparing');
            recordComparison();
            await waitForAdvance();

            if (array[j] < array[minIdx]) {
                minIdx = j;
            }
        }

        if (minIdx !== i) {
            setBarState([i, minIdx], 'swapping');
            recordSwap();
            [array[i], array[minIdx]] = [array[minIdx], array[i]];
            [bars[i].style.height, bars[minIdx].style.height] = [bars[minIdx].style.height, bars[i].style.height];
            await waitForAdvance();
        }
        markSorted([i]);
    }
    markSorted([n - 1]);
}

async function merge(l, m, r) {
    const n1 = m - l + 1;
    const n2 = r - m;
    const L = array.slice(l, m + 1);
    const R = array.slice(m + 1, r + 1);

    let i = 0;
    let j = 0;
    let k = l;

    while (i < n1 && j < n2) {
        if (!sorting) return;
        setBarState([k], 'comparing');
        recordComparison();
        await waitForAdvance();

        if (L[i] <= R[j]) {
            array[k] = L[i];
            bars[k].style.height = `${(L[i] / 400) * 100}%`;
            i++;
        } else {
            array[k] = R[j];
            bars[k].style.height = `${(R[j] / 400) * 100}%`;
            j++;
        }
        k++;
    }

    while (i < n1) {
        if (!sorting) return;
        array[k] = L[i];
        bars[k].style.height = `${(L[i] / 400) * 100}%`;
        recordSwap();
        await waitForAdvance();
        i++;
        k++;
    }

    while (j < n2) {
        if (!sorting) return;
        array[k] = R[j];
        bars[k].style.height = `${(R[j] / 400) * 100}%`;
        recordSwap();
        await waitForAdvance();
        j++;
        k++;
    }
}

async function mergeSortHelper(l, r) {
    if (l < r) {
        const m = Math.floor((l + r) / 2);
        await mergeSortHelper(l, m);
        await mergeSortHelper(m + 1, r);
        await merge(l, m, r);
    }
}

async function mergeSort() {
    await mergeSortHelper(0, array.length - 1);
    const allIndices = Array.from({ length: array.length }, (_, i) => i);
    markSorted(allIndices);
}

async function partition(low, high) {
    const pivot = array[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
        if (!sorting) return i;
        setBarState([j, high], 'comparing');
        recordComparison();
        await waitForAdvance();

        if (array[j] < pivot) {
            i++;
            setBarState([i, j], 'swapping');
            recordSwap();
            [array[i], array[j]] = [array[j], array[i]];
            [bars[i].style.height, bars[j].style.height] = [bars[j].style.height, bars[i].style.height];
            await waitForAdvance();
        }
    }

    setBarState([i + 1, high], 'swapping');
    recordSwap();
    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    [bars[i + 1].style.height, bars[high].style.height] = [bars[high].style.height, bars[i + 1].style.height];
    await waitForAdvance();

    return i + 1;
}

async function quickSortHelper(low, high) {
    if (low < high) {
        const pi = await partition(low, high);
        if (!sorting) return;
        await quickSortHelper(low, pi - 1);
        await quickSortHelper(pi + 1, high);
    }
}

async function quickSort() {
    await quickSortHelper(0, array.length - 1);
    const allIndices = Array.from({ length: array.length }, (_, i) => i);
    markSorted(allIndices);
}

async function heapify(n, i) {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;

    if (l < n) {
        if (!sorting) return;
        setBarState([largest, l], 'comparing');
        recordComparison();
        await waitForAdvance();
        if (array[l] > array[largest]) largest = l;
    }

    if (r < n) {
        if (!sorting) return;
        setBarState([largest, r], 'comparing');
        recordComparison();
        await waitForAdvance();
        if (array[r] > array[largest]) largest = r;
    }

    if (largest !== i) {
        setBarState([i, largest], 'swapping');
        recordSwap();
        [array[i], array[largest]] = [array[largest], array[i]];
        [bars[i].style.height, bars[largest].style.height] = [bars[largest].style.height, bars[i].style.height];
        await waitForAdvance();
        await heapify(n, largest);
    }
}

async function heapSort() {
    const n = array.length;

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        if (!sorting) return;
        await heapify(n, i);
    }

    for (let i = n - 1; i > 0; i--) {
        if (!sorting) return;
        setBarState([0, i], 'swapping');
        recordSwap();
        [array[0], array[i]] = [array[i], array[0]];
        [bars[0].style.height, bars[i].style.height] = [bars[i].style.height, bars[0].style.height];
        await waitForAdvance();
        markSorted([i]);
        await heapify(i, 0);
    }
    markSorted([0]);
}

async function startSorting() {
    if (sorting) {
        sorting = false;
        if (stepResolver) {
            const resolve = stepResolver;
            stepResolver = null;
            resolve();
        }
        startBtn.textContent = 'Start';
        updateStatus('Sorting stopped');
        updateStepButtonState();
        return;
    }

    sorting = true;
    startTime = performance.now();
    comparisons = 0;
    swaps = 0;
    stepCount = 0;
    startBtn.textContent = 'Stop';
    algorithmSelect.disabled = true;
    arraySizeSlider.disabled = true;
    arrayPresetSelect.disabled = true;
    resetBtn.disabled = true;
    generateBtn.disabled = true;
    updateStepButtonState();
    updateStats();
    updateStatus('Sorting in progress', 'running');

    const algorithm = algorithmSelect.value;

    switch (algorithm) {
        case 'bubble':
            await bubbleSort();
            break;
        case 'insertion':
            await insertionSort();
            break;
        case 'selection':
            await selectionSort();
            break;
        case 'merge':
            await mergeSort();
            break;
        case 'quick':
            await quickSort();
            break;
        case 'heap':
            await heapSort();
            break;
    }

    sorting = false;
    startBtn.textContent = 'Start';
    algorithmSelect.disabled = false;
    arraySizeSlider.disabled = false;
    arrayPresetSelect.disabled = false;
    resetBtn.disabled = false;
    generateBtn.disabled = false;
    updateStepButtonState();

    if (array.every((value, index) => index === 0 || value >= array[index - 1])) {
        updateStatus('Sorting complete', 'success');
    } else {
        updateStatus('Ready to sort');
    }
    updateStats();
}

startBtn.addEventListener('click', startSorting);
stepBtn.addEventListener('click', () => {
    if (stepMode && sorting) {
        requestNextStep();
    }
});
resetBtn.addEventListener('click', () => {
    sorting = false;
    if (stepResolver) {
        const resolve = stepResolver;
        stepResolver = null;
        resolve();
    }
    startBtn.textContent = 'Start';
    algorithmSelect.disabled = false;
    arraySizeSlider.disabled = false;
    arrayPresetSelect.disabled = false;
    resetBtn.disabled = false;
    generateBtn.disabled = false;
    updateStepButtonState();
    generateArray();
});
generateBtn.addEventListener('click', () => {
    sorting = false;
    if (stepResolver) {
        const resolve = stepResolver;
        stepResolver = null;
        resolve();
    }
    startBtn.textContent = 'Start';
    algorithmSelect.disabled = false;
    arraySizeSlider.disabled = false;
    arrayPresetSelect.disabled = false;
    resetBtn.disabled = false;
    generateBtn.disabled = false;
    updateStepButtonState();
    generateArray();
});
stepModeBtn.addEventListener('click', () => {
    stepMode = !stepMode;
    stepModeBtn.textContent = stepMode ? 'Step Mode: On' : 'Step Mode: Off';
    stepModeBtn.classList.toggle('active', stepMode);
    updateStepButtonState();
    if (!sorting) {
        updateStatus(stepMode ? 'Step mode enabled' : 'Ready to sort');
    }
});

speedSlider.addEventListener('input', (e) => {
    speed = parseInt(e.target.value, 10);
    speedValue.textContent = speed;
    updateStats();
});

arraySizeSlider.addEventListener('input', (e) => {
    arraySize = parseInt(e.target.value, 10);
    arraySizeValue.textContent = arraySize;
    if (!sorting) {
        generateArray();
    }
});

arrayPresetSelect.addEventListener('change', () => {
    if (!sorting) {
        generateArray();
    }
});

algorithmSelect.addEventListener('change', () => {
    updateAlgorithmInfo();
    if (!sorting) {
        updateStatus('Ready to sort');
    }
});

window.addEventListener('resize', () => {
    if (!sorting) {
        renderArray();
    }
});

updateAlgorithmInfo();
updateStepButtonState();
generateArray();
