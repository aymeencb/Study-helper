let notes = JSON.parse(localStorage.getItem("ayuwiki_notes")) || [];

function saveNotes() {
  localStorage.setItem("ayuwiki_notes", JSON.stringify(notes));
}

function addNote() {
  const title = document.getElementById("noteTitle").value.trim();
  const content = document.getElementById("noteContent").value.trim();
  const tags = document.getElementById("noteTags").value.trim().split(",").map(t => t.trim()).filter(Boolean);

  if (!title || !content) {
    alert("Title and content are required!");
    return;
  }

  notes.unshift({
    title,
    content,
    tags,
    pinned: false,
    created: new Date().toISOString()
  });

  saveNotes();

  document.getElementById("noteTitle").value = "";
  document.getElementById("noteContent").value = "";
  document.getElementById("noteTags").value = "";

  renderNotes();
}

function deleteNote(index) {
  if (confirm("Delete this note?")) {
    notes.splice(index, 1);
    saveNotes();
    renderNotes();
  }
}

function editNote(index) {
  const note = notes[index];
  const newTitle = prompt("Edit title:", note.title);
  const newContent = prompt("Edit content:", note.content);
  const newTags = prompt("Edit tags (comma-separated):", note.tags.join(","));

  if (newTitle && newContent) {
    notes[index] = {
      ...note,
      title: newTitle,
      content: newContent,
      tags: newTags.split(",").map(t => t.trim()).filter(Boolean)
    };
    saveNotes();
    renderNotes();
  }
}

function togglePin(index) {
  notes[index].pinned = !notes[index].pinned;
  saveNotes();
  renderNotes();
}

function searchNote(query) {
  document.getElementById("searchInput").value = query;
  renderNotes();
}

function renderNotes() {
  const container = document.getElementById("notesContainer");
  const search = document.getElementById("searchInput").value.toLowerCase();
  container.innerHTML = "";

  [...notes]
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))
    .filter(note =>
      note.title.toLowerCase().includes(search) ||
      note.content.toLowerCase().includes(search) ||
      note.tags.join(" ").toLowerCase().includes(search)
    )
    .forEach((note, i) => {
      const div = document.createElement("div");
      div.className = "note";
      div.innerHTML = `
        <button onclick="togglePin(${i})">${note.pinned ? "📌" : "📍"}</button>
        <button onclick="editNote(${i})">✏️</button>
        <button onclick="deleteNote(${i})">🗑️</button>
        <h3>${note.title}</h3>
        <p>${note.content.replace(/\[\[(.*?)\]\]/g, '<span class="link" onclick="searchNote(\'$1\')">📎 $1</span>')}</p>
        <div class="tags">${note.tags.map(t => `<span class="tag" onclick="searchNote('${t}')">#${t}</span>`).join(" ")}</div>
      `;
      container.appendChild(div);
    });
}

function toggleTheme() {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem("ayuwiki_theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
}

if (localStorage.getItem("ayuwiki_theme") === "dark") {
  document.body.classList.add("dark-mode");
}

function exportNotes() {
  const blob = new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ayuwiki_notes.json";
  a.click();
  URL.revokeObjectURL(url);
}

renderNotes();
