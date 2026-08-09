const STORAGE_KEY = "studyTrackerData";
let data = [];

const subjectInput = document.getElementById("subjectInput");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectList = document.getElementById("subjectList");
const statusChip = document.getElementById("statusChip");
const storage = chrome?.storage?.local;

function render() {
  statusChip.textContent = `${getCompletedCount()} done`;
  subjectList.innerHTML = "";

  if (!data.length) {
    subjectList.innerHTML = `<div class="no-data">No subjects yet. Add one to start tracking your study topics.</div>`;
    return;
  }

  data.forEach((subject) => {
    const card = document.createElement("section");
    card.className = "subject-card";

    const header = document.createElement("div");
    header.className = "subject-head";
    header.innerHTML = `
      <div>
        <h2>${escapeText(subject.name)}</h2>
        <p>${subject.topics.length} topic${subject.topics.length === 1 ? "" : "s"}</p>
      </div>
    `;

    const actions = document.createElement("div");
    actions.className = "subject-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "action-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => editSubject(subject.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteSubject(subject.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    header.appendChild(actions);
    card.appendChild(header);

    subject.topics.forEach((topic) => {
      const row = document.createElement("div");
      row.className = `topic-row${topic.done ? " done" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = topic.done;
      checkbox.addEventListener("change", () => toggleTopic(subject.id, topic.id));

      const label = document.createElement("label");
      label.textContent = topic.name;
      label.addEventListener("click", () => toggleTopic(subject.id, topic.id));

      const topicActions = document.createElement("div");
      topicActions.className = "topic-actions";

      const editTopicBtn = document.createElement("button");
      editTopicBtn.textContent = "✎";
      editTopicBtn.title = "Edit topic";
      editTopicBtn.addEventListener("click", () => editTopic(subject.id, topic.id));

      const deleteTopicBtn = document.createElement("button");
      deleteTopicBtn.textContent = "✕";
      deleteTopicBtn.title = "Delete topic";
      deleteTopicBtn.addEventListener("click", () => deleteTopic(subject.id, topic.id));

      topicActions.appendChild(editTopicBtn);
      topicActions.appendChild(deleteTopicBtn);

      row.appendChild(checkbox);
      row.appendChild(label);
      row.appendChild(topicActions);
      card.appendChild(row);
    });

    const addTopicRow = document.createElement("div");
    addTopicRow.className = "topic-input-row";
    addTopicRow.innerHTML = `
      <input type="text" placeholder="Add a topic" />
      <button>Add</button>
    `;

    const topicInput = addTopicRow.querySelector("input");
    const topicBtn = addTopicRow.querySelector("button");

    topicBtn.addEventListener("click", () => {
      addTopic(subject.id, topicInput.value);
      topicInput.value = "";
      topicInput.focus();
    });

    topicInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        topicBtn.click();
      }
    });

    card.appendChild(addTopicRow);
    subjectList.appendChild(card);
  });
}

function save() {
  if (!storage) {
    console.warn("chrome.storage.local is unavailable; rendering locally only.");
    render();
    return;
  }

  chrome.storage.local.set({ [STORAGE_KEY]: data }, () => {
    if (chrome.runtime.lastError) {
      console.error("Save failed:", chrome.runtime.lastError);
    }
    render();
  });
}

function load() {
  if (!storage) {
    render();
    return;
  }

  chrome.storage.local.get([STORAGE_KEY], (result) => {
    if (chrome.runtime.lastError) {
      console.error("Load failed:", chrome.runtime.lastError);
      data = [];
      render();
      return;
    }

    data = result[STORAGE_KEY] || [];
    render();
  });
}

function createId() {
  return `id-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function addSubject() {
  const name = subjectInput.value.trim();
  if (!name) return;

  data.push({
    id: createId(),
    name,
    topics: []
  });

  subjectInput.value = "";
  save();
}

function editSubject(subjectId) {
  const subject = data.find((item) => item.id === subjectId);
  if (!subject) return;

  const newName = prompt("Rename subject", subject.name);
  if (newName && newName.trim()) {
    subject.name = newName.trim();
    save();
  }
}

function deleteSubject(subjectId) {
  data = data.filter((item) => item.id !== subjectId);
  save();
}

function addTopic(subjectId, topicName) {
  const subject = data.find((item) => item.id === subjectId);
  if (!subject || !topicName.trim()) return;

  subject.topics.push({
    id: createId(),
    name: topicName.trim(),
    done: false
  });

  save();
}

function toggleTopic(subjectId, topicId) {
  const subject = data.find((item) => item.id === subjectId);
  if (!subject) return;
  const topic = subject.topics.find((topic) => topic.id === topicId);
  if (!topic) return;
  topic.done = !topic.done;
  save();
}

function editTopic(subjectId, topicId) {
  const subject = data.find((item) => item.id === subjectId);
  if (!subject) return;
  const topic = subject.topics.find((topic) => topic.id === topicId);
  if (!topic) return;

  const newName = prompt("Edit topic", topic.name);
  if (newName && newName.trim()) {
    topic.name = newName.trim();
    save();
  }
}

function deleteTopic(subjectId, topicId) {
  const subject = data.find((item) => item.id === subjectId);
  if (!subject) return;
  subject.topics = subject.topics.filter((topic) => topic.id !== topicId);
  save();
}

function getCompletedCount() {
  return data.reduce((count, subject) => count + subject.topics.filter((topic) => topic.done).length, 0);
}

function escapeText(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

addSubjectBtn.addEventListener("click", addSubject);
subjectInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addSubject();
});

load();
