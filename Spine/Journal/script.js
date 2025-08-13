let entries = JSON.parse(localStorage.getItem("ayujournal_entries")) || [];

const prompts = [
  "What made you smile today?",
  "What’s something you learned recently?",
  "Describe your current mood.",
  "What are you grateful for today?",
  "What’s something you're looking forward to?",
  "What would you tell your past self today?",
  "Write a letter to future you.",
  "What’s been challenging lately?",
  "What helped you feel calm today?",
  "Describe a tiny win from today."
];

function saveEntries() {
  localStorage.setItem("ayujournal_entries", JSON.stringify(entries));
}

function saveEntry() {
  const mood = document.getElementById("journalMood").value;
  const content = document.getElementById("journalEntry").value.trim();
  const date = document.getElementById("journalDate").value || new Date().toLocaleDateString();

  if (!mood || !content) {
    alert("Please select a mood and write something.");
    return;
  }

  entries.unshift({ date, mood, content });
  saveEntries();

  document.getElementById("journalMood").value = "";
  document.getElementById("journalEntry").value = "";
  document.getElementById("journalDate").value = "";

  renderEntries();
  updateMoodChart();
}

function deleteEntry(index) {
  if (confirm("Delete this entry?")) {
    entries.splice(index, 1);
    saveEntries();
    renderEntries();
    updateMoodChart();
  }
}

function renderEntries() {
  const container = document.getElementById("entriesContainer");
  container.innerHTML = "";

  entries.forEach((entry, i) => {
    const div = document.createElement("div");
    div.className = "entry";
    div.innerHTML = `
      <div class="mood">${entry.mood}</div>
      <div class="date">${entry.date}</div>
      <p>${entry.content}</p>
      <button onclick="deleteEntry(${i})">🗑️</button>
    `;
    container.appendChild(div);
  });
}

function generatePrompt() {
  const random = prompts[Math.floor(Math.random() * prompts.length)];
  document.getElementById("journalPrompt").textContent = random;
}

function toggleTheme() {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem("ayujournal_theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
}

function exportEntries() {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ayujournal_entries.json";
  a.click();
  URL.revokeObjectURL(url);
}

let moodChart;
function updateMoodChart() {
  const ctx = document.getElementById("moodChart").getContext("2d");
  const moodCounts = entries.reduce((acc, e) => {
    acc[e.mood] = (acc[e.mood] || 0) + 1;
    return acc;
  }, {});

  const labels = Object.keys(moodCounts);
  const data = Object.values(moodCounts);

  if (moodChart) moodChart.destroy();

  moodChart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels,
      datasets: [{
        label: 'Mood Distribution',
        data,
        backgroundColor: ['#f7c1cc', '#fcd5ce', '#cdb4db', '#b5ead7', '#c9c1e4']
      }]
    }
  });
}

if (localStorage.getItem("ayujournal_theme") === "dark") {
  document.body.classList.add("dark-mode");
}

generatePrompt();
renderEntries();
updateMoodChart();
