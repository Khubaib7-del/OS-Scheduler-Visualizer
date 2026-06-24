# OS Scheduler Visualizer

An interactive web-based tool for visualizing and understanding CPU scheduling algorithms. Watch how different scheduling strategies allocate CPU time to processes in real-time with detailed animations and statistics.

## 🎯 Features

- **Multiple Scheduling Algorithms**
  - First Come First Serve (FCFS)
  - Shortest Job First (SJF - Non-Preemptive)
  - Shortest Remaining Time First (SRTF - Preemptive)
  - Round Robin (RR) with configurable time quantum

- **Interactive Visualization**
  - Gantt chart with real-time animation
  - System state visualization showing Ready Queue, CPU, and Completed processes
  - Animated timeline marker showing current execution time
  - Color-coded process identification

- **Playback Controls**
  - Play/Pause simulation animation
  - Adjustable playback speed (0.2x - 5.0x)
  - Manual process management (add, remove processes)

- **Detailed Statistics**
  - Per-process metrics: Arrival Time, Burst Time, Completion Time, Turnaround Time, Waiting Time
  - Average Turnaround Time calculation
  - Average Waiting Time calculation
  - Dynamic statistics table that updates in real-time

## 🚀 Getting Started

### Prerequisites
- Any modern web browser (Chrome, Firefox, Safari, Edge)
- No installation or dependencies required

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Khubaib7-del/OS-Scheduler-Visualizer.git
cd OS-Scheduler-Visualizer
```

2. Open `index.html` in your web browser or use a local server:
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js http-server
npx http-server
```

3. Navigate to `http://localhost:8000` in your browser

## 💻 Usage

### Adding Processes
1. Enter the **Arrival Time** (when the process enters the ready queue)
2. Enter the **Burst Time** (how long the process needs the CPU)
3. Click **Add Process** or press Enter
4. Repeat for multiple processes

### Configuring Algorithm
1. Select a scheduling algorithm from the dropdown
2. If using Round Robin, set the **Time Quantum** value (only visible for RR)
3. Click **Generate Schedule** to create the schedule

### Watching the Simulation
1. Click **Play** to start the animation
2. Use the **Speed** slider to adjust animation speed
3. Click **Pause** to pause the simulation
4. Click **Play** again to resume from where you paused

### Resetting
- Click **Reset All** to clear all processes and start over

## 📊 How the Algorithms Work

### FCFS (First Come First Serve)
- Processes are executed in the order they arrive
- Non-preemptive: once a process gets the CPU, it runs until completion
- Simple but can lead to high waiting times

### SJF (Shortest Job First)
- Among all ready processes, the one with shortest burst time gets the CPU
- Non-preemptive: the chosen process runs to completion
- Minimizes average waiting time but can starve longer processes

### SRTF (Shortest Remaining Time First)
- Preemptive version of SJF
- If a new process arrives with less remaining time than the current process, the current process is preempted
- Further reduces average waiting time but adds complexity

### Round Robin (RR)
- Each process gets a fixed time quantum to execute
- If a process doesn't complete within the quantum, it goes to the back of the queue
- Fair scheduling with good average waiting time

## 📁 Project Structure

```
OS-Scheduler-Visualizer/
├── index.html          # Main HTML structure and UI layout
├── style.css          # Styling and animations
├── script.js          # Core scheduling algorithms and visualization logic
└── README.md          # This file
```

## 🛠️ Technologies Used

- **HTML5** - Semantic markup and structure
- **CSS3** - Responsive design with animations and glass-morphism effects
- **JavaScript (Vanilla)** - Algorithm implementations and DOM manipulation
- **SVG** - Icons for UI elements

### Language Composition
- JavaScript: 42.6%
- CSS: 37.7%
- HTML: 19.7%

## 🎨 Key Components

### Controls Panel
- Algorithm selection dropdown
- Time quantum input (for Round Robin)
- Process input fields (Arrival Time, Burst Time)
- Process list with remove functionality
- Action buttons (Add Process, Reset, Generate Schedule)

### Visualization Panel
- Gantt chart display with animated blocks
- System state visualization (Ready Queue → CPU → Completed)
- Playback controls (Play, Pause, Speed slider)
- Timeline with time markers

### Statistics Panel
- Detailed process metrics table
- Average Turnaround Time
- Average Waiting Time

## 📈 Understanding the Output

### Gantt Chart
- Each colored block represents a process executing on the CPU
- Gray blocks represent idle time
- The timeline marker shows current progress during animation

### Statistics Table
- **Arrive**: When the process entered the system
- **Burst**: Total execution time needed
- **Finish**: When the process completed
- **Turnaround**: Finish time - Arrival time
- **Waiting**: Turnaround time - Burst time

### System State
- **Ready Queue**: Processes waiting for CPU access
- **CPU**: Process currently using the processor
- **Completed**: Processes that have finished execution

## 🔧 Development

### Adding New Algorithms
1. Implement a new `run[AlgorithmName]()` function in `script.js`
2. Add the algorithm option to the select element in `index.html`
3. Call your function from the `generateSchedule()` function
4. Add the algorithm description to this README

### Customization
- Modify colors array in `script.js` to change process colors
- Adjust animation speed base in `playAnimation()` function (currently 250ms per time unit)
- Customize styling in `style.css`

## 🐛 Known Limitations

- Time values are limited to integers for simplicity
- Maximum of 8 processes are visually distinct with unique colors
- Processes arrive at integer time units only

## 📝 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

**Khubaib7-del**

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs and issues
- Suggest new features or algorithms
- Improve documentation
- Optimize code

## 📚 Learning Resources

- [CPU Scheduling - GeeksforGeeks](https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/)
- [Operating Systems: Process Scheduling](https://en.wikipedia.org/wiki/Scheduling_(computing))
- [Galvin's OS Textbook](https://www.os-book.com/)

## 🎓 Educational Use

This tool is perfect for:
- Operating Systems courses
- Algorithm visualization practice
- Understanding scheduling trade-offs
- Computer Science education
- Interview preparation

---

**Last Updated**: June 2026

For questions or support, please open an issue on GitHub.
