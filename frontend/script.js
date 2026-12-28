
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function displayTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = "<p>No tasks added yet.</p>";
        return;
    }

    tasks.forEach((task, index) => {
        const card = document.createElement("div");
        card.className = "task-card";

        card.innerHTML = `
            <h3>${task.title}</h3>
            <p>Deadline: ${task.date}</p>
            <p>Priority: ${task.priority}</p>
            <p>Status: ${task.completed ? "Completed" : "Pending"}</p>
            <div class="task-actions">
                <button onclick="completeTask(${index})">
                    ${task.completed ? "Undo" : "Complete"}
                </button>
                <button onclick="editTask(${index})">Edit</button>
                <button class="delete-btn" onclick="deleteTask(${index})">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(card);
    });
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const date = document.getElementById("taskDate").value;
    const priority = document.getElementById("taskPriority").value;

    if (!title || !date) return;

    tasks.push({
        title: title,
        date: date,
        priority: priority,
        completed: false
    });

    saveTasks();
    displayTasks();
    taskForm.reset();
});

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    displayTasks();
}

function completeTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    displayTasks();
}

function editTask(index) {
    const newTitle = prompt("Enter updated task name:", tasks[index].title);

    if (newTitle && newTitle.trim()) {
        tasks[index].title = newTitle.trim();
        saveTasks();
        displayTasks();
    }
}

async function callAI(action, data) {
    const response = await fetch("/api/ai/" + action, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "AI request failed");
    }

    return result;
}

document.getElementById("breakdownBtn").addEventListener("click", async function() {
    const assignment = document.getElementById("assignmentInput").value.trim();
    const resultBox = document.getElementById("breakdownResult");

    if (!assignment) {
        resultBox.textContent = "Please enter an assignment title.";
        return;
    }

    resultBox.textContent = "Gemini is breaking down your assignment...";

    try {
        const result = await callAI("breakdown", { assignment });
        resultBox.textContent = result.answer;
    } catch (error) {
        resultBox.textContent = error.message;
    }
});

document.getElementById("prioritizeBtn").addEventListener("click", async function() {
    const resultBox = document.getElementById("priorityResult");

    if (tasks.length === 0) {
        resultBox.textContent = "Please add tasks first.";
        return;
    }

    resultBox.textContent = "Gemini is analyzing your tasks...";

    try {
        const result = await callAI("prioritize", { tasks });
        resultBox.textContent = result.answer;
    } catch (error) {
        resultBox.textContent = error.message;
    }
});

displayTasks();