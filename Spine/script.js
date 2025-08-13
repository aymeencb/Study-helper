function showTab(id) {
    document.querySelectorAll('.tab').forEach(tab => tab.style.display = 'none');
    document.getElementById(id).style.display = 'block';
  }
  showTab('todo'); // default tab
  
  // ------------------ TO-DO LIST ------------------
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  
  function renderTasks() {
    const list = document.getElementById("todoList");
    list.innerHTML = "";
    tasks.forEach((task, i) => {
      const li = document.createElement("li");
      li.textContent = task;
      li.onclick = () => {
        tasks.splice(i, 1);
        saveTasks();
      };
      list.appendChild(li);
    });
  }
  
  function addTask() {
    const input = document.getElementById("taskInput");
    if (input.value.trim()) {
      tasks.push(input.value.trim());
      saveTasks();
      input.value = "";
    }
  }
  
  function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks();
  }
  renderTasks();
  
  // ------------------ SUBJECT TRACKER ------------------
  let subjects = JSON.parse(localStorage.getItem("subjects")) || [];
  
  function renderSubjects() {
    const list = document.getElementById("subjectList");
    list.innerHTML = "";
    subjects.forEach((subj, i) => {
      const li = document.createElement("li");
      li.textContent = subj;
      li.onclick = () => {
        if (confirm(`Remove subject "${subj}"?`)) {
          subjects.splice(i, 1);
          saveSubjects();
        }
      };
      list.appendChild(li);
    });
  }
  
  function addSubject() {
    const input = document.getElementById("subjectInput");
    if (input.value.trim()) {
      subjects.push(input.value.trim());
      saveSubjects();
      input.value = "";
    }
  }
  
  function saveSubjects() {
    localStorage.setItem("subjects", JSON.stringify(subjects));
    renderSubjects();
  }
  renderSubjects();
  // ------------------ FLASHCARDS ------------------
  let flashcards = JSON.parse(localStorage.getItem("flashcards")) || {};
  
  function updateFlashcardSubjectDropdown() {
    const fcSelect = document.getElementById("flashcardSubject");
    const pomoSelect = document.getElementById("pomoSubject");
    fcSelect.innerHTML = `<option value="">-- Select Subject --</option>`;
    pomoSelect.innerHTML = `<option value="">-- Select Subject --</option>`;
    subjects.forEach(subj => {
      const opt1 = new Option(subj, subj);
      const opt2 = new Option(subj, subj);
      fcSelect.add(opt1);
      pomoSelect.add(opt2);
    });
  }
  updateFlashcardSubjectDropdown();
  
  function addFlashcard() {
    const subj = document.getElementById("flashcardSubject").value;
    const q = document.getElementById("flashcardQ").value;
    const a = document.getElementById("flashcardA").value;
    if (!subj || !q || !a) return alert("Fill everything!");
  
    if (!flashcards[subj]) flashcards[subj] = [];
    flashcards[subj].push({ q, a });
    localStorage.setItem("flashcards", JSON.stringify(flashcards));
    document.getElementById("flashcardQ").value = "";
    document.getElementById("flashcardA").value = "";
    renderFlashcards();
  }
  
  function renderFlashcards() {
    function renderFlashcards() {
    const subj = document.getElementById("flashcardSubject").value;
    const list = document.getElementById("flashcardList");
    list.innerHTML = "";
    if (!subj || !flashcards[subj]) return;
  
    flashcards[subj].forEach((card, i) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>Q:</strong> ${card.q}<br>
        <strong>A:</strong> ${card.a}
        <button onclick="editFlashcard('${subj}', ${i})">✏️</button>
        <button onclick="deleteFlashcard('${subj}', ${i})">🗑️</button>
      `;
      list.appendChild(li);
    });
  }
  
  function editFlashcard(subj, index) {
    const newQ = prompt("Edit question:", flashcards[subj][index].q);
    const newA = prompt("Edit answer:", flashcards[subj][index].a);
    if (newQ && newA) {
      flashcards[subj][index] = { q: newQ, a: newA };
      saveFlashcards();
    }
  }
  
  function deleteFlashcard(subj, index) {
    if (confirm("Delete this card?")) {
      flashcards[subj].splice(index, 1);
      saveFlashcards();
    }
  }
  
  function saveFlashcards() {
    localStorage.setItem("flashcards", JSON.stringify(flashcards));
    renderFlashcards();
  }
  
    };
  
  
  // 🔁 PRACTICE MODE
  let currentCardIndex = 0;
  let currentDeck = [];
  
  function startFlashPractice() {
    const subj = document.getElementById("flashcardSubject").value;
    if (!subj || !flashcards[subj] || flashcards[subj].length === 0) {
      alert("No cards for this subject!");
      return;
    }
    currentDeck = [...flashcards[subj]];
    currentCardIndex = 0;
    showFlashcard();
  }
  
  function showFlashcard() {
    const box = document.getElementById("flashPractice");
    if (currentCardIndex >= currentDeck.length) {
      box.innerHTML = "🎉 All cards done!";
      return;
    }
  
    const card = currentDeck[currentCardIndex];
    box.innerHTML = `<div><strong>Q:</strong> ${card.q}</div>
      <button onclick="revealAnswer()">Show Answer</button>`;
  }
  
  function revealAnswer() {
    const card = currentDeck[currentCardIndex];
    const box = document.getElementById("flashPractice");
    box.innerHTML = `<div><strong>Q:</strong> ${card.q}</div>
      <div><strong>A:</strong> ${card.a}</div>
      <button onclick="nextCard()">Next</button>`;
  }
  
  function nextCard() {
    currentCardIndex++;
    showFlashcard();
  }
  
  // ------------------ POMODORO ------------------
  let pomoTime = 25 * 60;
  let pomoInterval = null;
  let pomoRunning = false;
  let pomoSessions = 0;
  
  function updatePomoDisplay() {
    const min = String(Math.floor(pomoTime / 60)).padStart(2, '0');
    const sec = String(pomoTime % 60).padStart(2, '0');
    document.getElementById("pomoTimer").textContent = `${min}:${sec}`;
  }
  
  function startPomodoro() {
    if (pomoRunning) return;
    pomoRunning = true;
    document.getElementById("pomoStatus").textContent = "Status: Focusing...";
    pomoInterval = setInterval(() => {
        if (pomoTime > 0) {
            pomoTime--;
            updatePomoDisplay();
        } else {
            document.getElementById("sessionCount").textContent = `Sessions Completed: ${pomoSessions}`;

            // Log to subject tracker
            const subj = document.getElementById("pomoSubject").value;
            if (subj) {
                let logs = JSON.parse(localStorage.getItem("studyLogs") || "{}");
                logs[subj] = (logs[subj] || 0) + 25;
                localStorage.setItem("studyLogs", JSON.stringify(logs));
                updateProgressChart();
            }

            clearInterval(pomoInterval); // Stop the interval when time is up
            pomoRunning = false;
        }
    }, 1000); // Corrected placement of the closing brace and semicolon
  }
  
  function pausePomodoro() {
    clearInterval(pomoInterval);
    pomoRunning = false;
    document.getElementById("pomoStatus").textContent = "Status: Paused";
  }
  
  function resetPomodoro() {
    pausePomodoro();
    pomoTime = 25 * 60;
    updatePomoDisplay();
    document.getElementById("pomoStatus").textContent = "Status: Ready";
  }
  updatePomoDisplay();
  
  let chart;
  
  function updateProgressChart() {
    const ctx = document.getElementById('progressChart').getContext('2d');
    const logs = JSON.parse(localStorage.getItem("studyLogs") || "{}");
  
    const labels = Object.keys(logs);
    const data = Object.values(logs);
  
    if (chart) chart.destroy();
    chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Minutes Focused',
          data,
          backgroundColor: '#fcd5e8',
          borderColor: '#c05f9a',
          borderWidth: 1
        }]
      },
      options: {
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }
  updateProgressChart();
