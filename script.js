document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let processes = [];
    let pidCounter = 1;
    let schedule = []; // Array of {id, start, end, color}
    let totalTime = 0;
    let computedStats = [];
    let systemStates = [];
    let lastRenderedStateStr = "";

    // Animation state
    let animationId = null;
    let currentTime = 0;
    let isPlaying = false;
    let lastTimestamp = 0;

    // Color Palette
    const colors = [
        '#ef4444', // p1 red
        '#f97316', // p2 orange
        '#eab308', // p3 yellow
        '#22c55e', // p4 green
        '#06b6d4', // p5 cyan
        '#3b82f6', // p6 blue
        '#8b5cf6', // p7 violet
        '#d946ef'  // p8 fuchsia
    ];

    // --- DOM Elements ---
    const algorithmSelect = document.getElementById('algorithm');
    const quantumGroup = document.getElementById('quantum-group');
    const quantumInput = document.getElementById('quantum');
    const arrivalInput = document.getElementById('arrival-time');
    const burstInput = document.getElementById('burst-time');
    const addProcessBtn = document.getElementById('add-process-btn');
    const processList = document.getElementById('process-list');
    const resetBtn = document.getElementById('reset-btn');
    const generateBtn = document.getElementById('generate-btn');

    const playBtn = document.getElementById('play-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const speedSlider = document.getElementById('speed-slider');
    const speedDisplay = document.getElementById('speed-display');

    const ganttContainer = document.getElementById('gantt-container');
    const ganttChart = document.getElementById('gantt-chart');
    const timeAxis = document.getElementById('time-axis');
    const timeMarker = document.getElementById('current-time-marker');
    const markerLabel = document.getElementById('marker-label');

    const readyQueueEl = document.getElementById('ready-queue');
    const cpuNodeEl = document.getElementById('cpu-node');
    const cpuStatusEl = document.getElementById('cpu-status');
    const completedQueueEl = document.getElementById('completed-queue');
    const systemStateContainer = document.getElementById('system-state-container');
    const ganttTitle = document.getElementById('gantt-title');
    const forwardPaths = document.querySelectorAll('.state-path.forward');

    const statsTableBody = document.querySelector('#stats-table tbody');
    const avgTatDisplay = document.getElementById('avg-tat');
    const avgWtDisplay = document.getElementById('avg-wt');

    // --- Event Listeners ---
    algorithmSelect.addEventListener('change', (e) => {
        if (e.target.value === 'rr') {
            quantumGroup.style.display = 'block';
            quantumGroup.style.animation = 'fadeIn 0.3s ease-out';
        } else {
            quantumGroup.style.display = 'none';
        }
    });

    addProcessBtn.addEventListener('click', addProcess);

    // Handle Enter key in inputs
    const inputs = [arrivalInput, burstInput];
    inputs.forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addProcess();
        });
    });

    resetBtn.addEventListener('click', resetAll);
    generateBtn.addEventListener('click', generateSchedule);

    playBtn.addEventListener('click', () => {
        if (currentTime >= totalTime) {
            currentTime = 0; // Restart if at end
            updateVisuals(0);
        }
        playAnimation();
    });

    pauseBtn.addEventListener('click', pauseAnimation);

    speedSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value).toFixed(1);
        speedDisplay.textContent = `${val}x`;
    });

    // --- Core Functions ---
    function getColor(pid) {
        if (pid === 'Idle') return 'transparent';
        const num = parseInt(pid.replace('P', ''));
        return colors[(num - 1) % colors.length];
    }

    function addProcess() {
        const at = parseInt(arrivalInput.value);
        const bt = parseInt(burstInput.value);

        if (isNaN(at) || isNaN(bt) || at < 0 || bt <= 0) {
            alert('Please enter valid Arrival (≥0) and Burst (>0) times.');
            return;
        }

        const process = {
            id: `P${pidCounter}`,
            at: at,
            bt: bt,
            color: getColor(`P${pidCounter}`)
        };

        pidCounter++;
        processes.push(process);
        renderProcessList();

        // Smart input defaults for next process
        const maxAt = Math.max(...processes.map(p => p.at));
        arrivalInput.value = maxAt + Math.floor(Math.random() * 3); // Slightly stagger
        burstInput.value = Math.floor(Math.random() * 6) + 2;

        arrivalInput.focus();
    }

    function removeProcess(id) {
        processes = processes.filter(p => p.id !== id);
        // We do not recount PIDs here to maintain their colors, unless empty
        if (processes.length === 0) {
            pidCounter = 1;
            arrivalInput.value = 0;
            burstInput.value = 4;
        }
        renderProcessList();
    }

    function renderProcessList() {
        if (processes.length === 0) {
            processList.innerHTML = '<div class="empty-state">No processes added yet</div>';
            return;
        }

        processList.innerHTML = '';

        // Sort visually by arrival time for user clarity
        const sorted = [...processes].sort((a, b) => a.at - b.at);

        sorted.forEach(p => {
            const div = document.createElement('div');
            div.className = 'process-item';
            div.style.borderLeftColor = p.color;
            div.innerHTML = `
                <div class="process-info">
                    <span class="p-id" style="color: ${p.color}">${p.id}</span>
                    <span class="p-details">Arrive: <strong>${p.at}</strong> • Burst: <strong>${p.bt}</strong></span>
                </div>
                <button class="delete-btn" data-id="${p.id}" title="Remove Process">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"></path></svg>
                </button>
            `;
            processList.appendChild(div);
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const btnNode = e.target.closest('.delete-btn');
                removeProcess(btnNode.getAttribute('data-id'));
            });
        });
    }

    function resetAll() {
        pauseAnimation();

        processes = [];
        pidCounter = 1;
        arrivalInput.value = 0;
        burstInput.value = 4;
        renderProcessList();

        schedule = [];
        totalTime = 0;
        currentTime = 0;
        computedStats = [];
        systemStates = [];
        lastRenderedStateStr = "";

        document.querySelector('.gantt-empty').classList.remove('hide');
        ganttChart.classList.add('hide');
        timeAxis.classList.add('hide');
        timeMarker.classList.add('hide');
        systemStateContainer.classList.add('hide');
        ganttTitle.classList.add('hide');

        statsTableBody.innerHTML = '<tr><td colspan="6" class="table-empty">No data available</td></tr>';
        avgTatDisplay.textContent = '0.00';
        avgWtDisplay.textContent = '0.00';

        playBtn.disabled = true;
        pauseBtn.disabled = true;

        // Scroll to top of visualization
        document.querySelector('.controls-panel').scrollIntoView({ behavior: 'smooth' });
    }

    // --- Scheduling Simulation ---
    function generateSchedule() {
        if (processes.length === 0) {
            alert('Please add at least one process to generate a schedule.');
            return;
        }

        pauseAnimation();
        schedule = [];

        const algo = algorithmSelect.value;
        let pCopy = processes.map(p => ({
            ...p,
            rt: p.bt, // remaining burst time
            ct: 0,    // completion time
            tat: 0,   // turnaround time
            wt: 0,    // waiting time
        }));

        pCopy.sort((a, b) => a.at - b.at); // Always strictly sort by AT first

        if (algo === 'fcfs') {
            runFCFS(pCopy);
        } else if (algo === 'sjf') {
            runSJF(pCopy);
        } else if (algo === 'srtf') {
            runSRTF(pCopy);
        } else if (algo === 'rr') {
            runRR(pCopy);
        }

        // Compute Averages & Populate Table
        computedStats = [...pCopy].sort((a, b) => parseInt(a.id.substring(1)) - parseInt(b.id.substring(1)));

        let totalTat = 0;
        let totalWt = 0;

        statsTableBody.innerHTML = '';
        computedStats.forEach(p => {
            totalTat += p.tat;
            totalWt += p.wt;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong style="color: ${p.color};">${p.id}</strong></td>
                <td>${p.at}</td>
                <td>${p.bt}</td>
                <td>${p.ct}</td>
                <td>${p.tat}</td>
                <td>${p.wt}</td>
            `;
            statsTableBody.appendChild(tr);
        });

        avgTatDisplay.textContent = (totalTat / computedStats.length).toFixed(2);
        avgWtDisplay.textContent = (totalWt / computedStats.length).toFixed(2);

        // Prep Visualization
        totalTime = schedule.length > 0 ? schedule[schedule.length - 1].end : 0;
        currentTime = 0;

        // Generate System States per tick
        systemStates = [];
        for (let t = 0; t <= totalTime; t++) {
            let state = { time: t, cpu: null, ready: [], completed: [] };

            // What is on CPU right now?
            let activeSeg = schedule.find(s => t >= s.start && t < s.end && s.id !== 'Idle');
            if (activeSeg) {
                state.cpu = activeSeg.id;
            }

            // Populate Queues
            computedStats.forEach(p => {
                if (t >= p.ct) {
                    state.completed.push(p.id);
                } else if (t >= p.at && p.id !== state.cpu) {
                    state.ready.push(p.id);
                }
            });

            systemStates.push(state);
        }

        drawInitialGantt();

        // UI State Updates
        document.querySelector('.gantt-empty').classList.add('hide');
        ganttChart.classList.remove('hide');
        timeAxis.classList.remove('hide');
        timeMarker.classList.remove('hide');
        systemStateContainer.classList.remove('hide');
        ganttTitle.classList.remove('hide');

        playBtn.disabled = false;
        pauseBtn.disabled = true;

        // Auto-play
        playAnimation();

        // Scroll to visualizer gracefully
        document.querySelector('.visualization-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function addScheduleSegment(id, start, end, color) {
        if (schedule.length > 0) {
            let last = schedule[schedule.length - 1];
            if (last.id === id && last.end === start) {
                last.end = end; // Merge contiguous blocks
                return;
            }
        }
        schedule.push({ id, start, end, color });
    }

    // Algorithm Impls
    function runFCFS(pCopy) {
        let time = 0;
        for (let i = 0; i < pCopy.length; i++) {
            let p = pCopy[i];
            if (time < p.at) {
                addScheduleSegment('Idle', time, p.at, 'transparent');
                time = p.at;
            }
            addScheduleSegment(p.id, time, time + p.bt, p.color);
            time += p.bt;
            p.ct = time;
            p.tat = p.ct - p.at;
            p.wt = p.tat - p.bt;
        }
    }

    function runSJF(pCopy) {
        let time = 0;
        let n = pCopy.length;
        let completed = 0;
        let isCompleted = new Array(n).fill(false);

        while (completed < n) {
            let idx = -1;
            let minBt = Infinity;

            for (let i = 0; i < n; i++) {
                if (pCopy[i].at <= time && !isCompleted[i]) {
                    if (pCopy[i].bt < minBt) {
                        minBt = pCopy[i].bt;
                        idx = i;
                    }
                    else if (pCopy[i].bt === minBt) {
                        if (pCopy[i].at < pCopy[idx].at) idx = i;
                    }
                }
            }

            if (idx !== -1) {
                let p = pCopy[idx];
                addScheduleSegment(p.id, time, time + p.bt, p.color);
                time += p.bt;
                p.ct = time;
                p.tat = p.ct - p.at;
                p.wt = p.tat - p.bt;
                isCompleted[idx] = true;
                completed++;
            } else {
                let nextAt = Infinity;
                for (let i = 0; i < n; i++) {
                    if (!isCompleted[i] && pCopy[i].at > time) {
                        nextAt = Math.min(nextAt, pCopy[i].at);
                    }
                }
                addScheduleSegment('Idle', time, nextAt, 'transparent');
                time = nextAt;
            }
        }
    }

    function runSRTF(pCopy) {
        let time = 0;
        let n = pCopy.length;
        let completed = 0;

        while (completed < n) {
            let idx = -1;
            let minRt = Infinity;

            for (let i = 0; i < n; i++) {
                if (pCopy[i].at <= time && pCopy[i].rt > 0) {
                    if (pCopy[i].rt < minRt) {
                        minRt = pCopy[i].rt;
                        idx = i;
                    }
                    else if (pCopy[i].rt === minRt) {
                        if (pCopy[i].at < pCopy[idx].at) idx = i;
                    }
                }
            }

            if (idx !== -1) {
                let p = pCopy[idx];
                addScheduleSegment(p.id, time, time + 1, p.color);
                p.rt -= 1;
                time++;

                if (p.rt === 0) {
                    p.ct = time;
                    p.tat = p.ct - p.at;
                    p.wt = p.tat - p.bt;
                    completed++;
                }
            } else {
                let nextAt = Infinity;
                for (let i = 0; i < n; i++) {
                    if (pCopy[i].rt > 0 && pCopy[i].at > time) {
                        nextAt = Math.min(nextAt, pCopy[i].at);
                    }
                }
                addScheduleSegment('Idle', time, nextAt, 'transparent');
                time = nextAt;
            }
        }
    }

    function runRR(pCopy) {
        let time = 0;
        let n = pCopy.length;
        let completed = 0;
        let q = parseInt(quantumInput.value);
        if (isNaN(q) || q < 1) q = 2;

        let queue = [];
        let pIndex = 0;

        // Push processes arriving at time 0
        while (pIndex < n && pCopy[pIndex].at <= time) {
            queue.push(pCopy[pIndex]);
            pIndex++;
        }

        while (completed < n) {
            if (queue.length === 0) {
                let nextAt = pIndex < n ? pCopy[pIndex].at : Infinity;
                if (nextAt !== Infinity) {
                    addScheduleSegment('Idle', time, nextAt, 'transparent');
                    time = nextAt;
                    while (pIndex < n && pCopy[pIndex].at <= time) {
                        queue.push(pCopy[pIndex]);
                        pIndex++;
                    }
                }
            } else {
                let p = queue.shift();
                let execTime = Math.min(q, p.rt);

                addScheduleSegment(p.id, time, time + execTime, p.color);
                time += execTime;
                p.rt -= execTime;

                // Important RR logic: any processes arriving DURING execution are queued first
                while (pIndex < n && pCopy[pIndex].at <= time) {
                    queue.push(pCopy[pIndex]);
                    pIndex++;
                }

                // THEN put current process back into queue if not finished
                if (p.rt > 0) {
                    queue.push(p);
                } else {
                    p.ct = time;
                    p.tat = p.ct - p.at;
                    p.wt = p.tat - p.bt;
                    completed++;
                }
            }
        }
    }

    // --- Visualization & Animation ---

    function drawInitialGantt() {
        ganttChart.innerHTML = '';
        timeAxis.innerHTML = '';

        schedule.forEach((seg, index) => {
            const block = document.createElement('div');
            block.className = `gantt-block ${seg.id === 'Idle' ? 'idle' : ''}`;
            block.id = `block-${index}`;
            // Position left fixed, width initializes to 0 for animation
            block.style.left = `${(seg.start / totalTime) * 100}%`;
            block.style.width = '0%';

            if (seg.id !== 'Idle') {
                block.style.backgroundColor = seg.color;
            }

            const label = document.createElement('span');
            label.textContent = seg.id;
            label.style.opacity = '0';
            label.id = `label-${index}`;

            block.appendChild(label);
            ganttChart.appendChild(block);
        });

        // Time Ticks
        let uniqueTimes = new Set();
        uniqueTimes.add(0);
        schedule.forEach(seg => uniqueTimes.add(seg.end));

        Array.from(uniqueTimes).forEach(t => {
            const tick = document.createElement('div');
            tick.className = 'time-tick';
            tick.textContent = t;
            tick.style.left = `${(t / totalTime) * 100}%`;
            timeAxis.appendChild(tick);
        });

        // Reset marker
        timeMarker.style.left = '0%';
        markerLabel.textContent = '0.0';
    }

    function playAnimation() {
        if (totalTime === 0) return;

        isPlaying = true;
        playBtn.disabled = true;
        pauseBtn.disabled = false;

        lastTimestamp = performance.now();

        function step(timestamp) {
            if (!isPlaying) return;

            const deltaMs = timestamp - lastTimestamp;
            lastTimestamp = timestamp;

            const speed = parseFloat(speedSlider.value);
            // 1 simulation time unit takes 250ms at 1.0x speed
            const simDelta = (deltaMs / 250) * speed;

            currentTime += simDelta;

            if (currentTime >= totalTime) {
                currentTime = totalTime;
                updateVisuals(currentTime);
                pauseAnimation();
                playBtn.disabled = false;
                return;
            }

            updateVisuals(currentTime);
            animationId = requestAnimationFrame(step);
        }

        animationId = requestAnimationFrame(step);
    }

    function pauseAnimation() {
        isPlaying = false;
        playBtn.disabled = false;
        pauseBtn.disabled = true;
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    }

    function updateVisuals(time) {
        // Update Marker
        const percent = (time / totalTime) * 100;
        timeMarker.style.left = `${percent}%`;
        markerLabel.textContent = time.toFixed(1);

        // Update Blocks
        schedule.forEach((seg, index) => {
            const block = document.getElementById(`block-${index}`);
            const label = document.getElementById(`label-${index}`);

            if (time <= seg.start) {
                block.style.width = '0%';
                label.style.opacity = '0';
            } else if (time > seg.start && time < seg.end) {
                const wPercent = ((time - seg.start) / totalTime) * 100;
                block.style.width = `${wPercent}%`;
                label.style.opacity = '1';
                // highlight current row in stats table if needed
            } else {
                const wPercent = ((seg.end - seg.start) / totalTime) * 100;
                block.style.width = `${wPercent}%`;
                label.style.opacity = '1';
            }
        });

        // Update System State Visualization
        if (systemStates && systemStates.length > 0) {
            const currentIntTime = Math.min(Math.floor(time), systemStates.length - 1);
            renderSystemState(systemStates[currentIntTime]);
        }
    }

    function renderSystemState(state) {
        const stateStr = JSON.stringify(state);
        // Only redraw DOM if state has fundamentally changed this tick
        if (stateStr === lastRenderedStateStr) return;
        lastRenderedStateStr = stateStr;

        // Render Ready Queue
        readyQueueEl.innerHTML = '';
        state.ready.forEach(pid => {
            const p = computedStats.find(x => x.id === pid);
            readyQueueEl.innerHTML += `<div class="process-node" style="background: ${p.color};">${pid}</div>`;
        });

        // Render CPU
        if (state.cpu) {
            const p = computedStats.find(x => x.id === state.cpu);
            cpuNodeEl.innerHTML = `<div class="process-node" style="background: ${p.color};">${state.cpu}</div>`;
            cpuNodeEl.classList.add('active');
            cpuStatusEl.textContent = 'RUNNING';
            cpuStatusEl.classList.add('running');
            forwardPaths.forEach(el => el.classList.add('active'));
        } else {
            cpuNodeEl.innerHTML = `<div class="cpu-idle default-idle">IDLE</div>`;
            cpuNodeEl.classList.remove('active');
            cpuStatusEl.textContent = 'WAITING';
            cpuStatusEl.classList.remove('running');
            forwardPaths.forEach(el => el.classList.remove('active'));
        }

        // Render Completed Queue
        completedQueueEl.innerHTML = '';
        state.completed.forEach(pid => {
            const p = computedStats.find(x => x.id === pid);
            completedQueueEl.innerHTML += `<div class="process-node" style="background: ${p.color};">${pid}</div>`;
        });
    }

});
