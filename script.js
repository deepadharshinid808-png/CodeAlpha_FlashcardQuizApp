
const defaultCards = [
  {
    id: 1,
    question: "What is HTML?",
    answer: "HTML stands for HyperText Markup Language. It structures web pages.",
    topic: "Web Development",
    rating: null
  },
  {
    id: 2,
    question: "What is CSS?",
    answer: "CSS stands for Cascading Style Sheets. It styles web pages.",
    topic: "Web Development",
    rating: null
  },
  {
    id: 3,
    question: "What is JavaScript?",
    answer: "JavaScript is a programming language used to make web pages interactive.",
    topic: "Programming",
    rating: null
  },
  {
    id: 4,
    question: "What is a variable?",
    answer: "A variable is a named container used to store data.",
    topic: "Programming",
    rating: null
  },
  {
    id: 5,
    question: "What is the capital of India?",
    answer: "New Delhi is the capital of India.",
    topic: "General Knowledge",
    rating: null
  }
];

let cards = loadCards();
let currentIndex = 0;
let answerVisible = false;
let xp = Number(localStorage.getItem("mindsparkXP")) || 0;
let achievements = JSON.parse(
  localStorage.getItem("mindsparkAchievements") || "[]"
);
let streak = Number(localStorage.getItem("mindsparkStreak")) || 0;
let lastStudyDate = localStorage.getItem("mindsparkLastDate") || "";

function loadCards() {
  try {
    const saved = JSON.parse(localStorage.getItem("mindsparkCards"));
    return Array.isArray(saved) ? saved : defaultCards.map(card => ({...card}));
  } catch {
    return defaultCards.map(card => ({...card}));
  }
}

function saveData() {
  localStorage.setItem("mindsparkCards", JSON.stringify(cards));
  localStorage.setItem("mindsparkXP", xp);
  localStorage.setItem("mindsparkAchievements", JSON.stringify(achievements));
  localStorage.setItem("mindsparkStreak", streak);
  localStorage.setItem("mindsparkLastDate", lastStudyDate);
}

function getToday() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function updateStreak() {
  const today = getToday();

  if (lastStudyDate === today) return;

  if (lastStudyDate) {
    const previous = new Date(lastStudyDate + "T00:00:00");
    const current = new Date(today + "T00:00:00");
    const difference = Math.round((current - previous) / 86400000);

    streak = difference === 1 ? streak + 1 : 1;
  } else {
    streak = 1;
  }

  lastStudyDate = today;
}

function showMessage(message) {
  document.getElementById("formMessage").textContent = message;
}

function renderCard() {
  const question = document.getElementById("cardContent");
  const topic = document.getElementById("cardTopic");
  const label = document.getElementById("cardLabel");

  if (cards.length === 0) {
    document.getElementById("cardNumber").textContent = "No cards";
    topic.textContent = "No flashcards available";
    question.textContent = "Add a new flashcard below!";
    label.textContent = "WELCOME";
    document.getElementById("showAnswerBtn").disabled = true;
    document.getElementById("prevBtn").disabled = true;
    document.getElementById("nextBtn").disabled = true;
    return;
  }

  currentIndex = Math.max(0, Math.min(currentIndex, cards.length - 1));

  const card = cards[currentIndex];

  document.getElementById("cardNumber").textContent =
    `Card ${currentIndex + 1} / ${cards.length}`;

  topic.textContent = card.topic;
  question.textContent = answerVisible ? card.answer : card.question;
  label.textContent = answerVisible ? "ANSWER" : "QUESTION";

  document.getElementById("showAnswerBtn").textContent =
    answerVisible ? "Show Question" : "Show Answer";

  document.getElementById("showAnswerBtn").disabled = false;
  document.getElementById("prevBtn").disabled = currentIndex === 0;
  document.getElementById("nextBtn").disabled =
    currentIndex === cards.length - 1;

  document.getElementById("questionInput").value = card.question;
  document.getElementById("answerInput").value = card.answer;
  document.getElementById("topicInput").value = card.topic;
}

function updateDashboard() {
  document.getElementById("totalCards").textContent = cards.length;
  document.getElementById("xpPoints").textContent = xp;
  document.getElementById("achievementCount").textContent =
    achievements.length;
  document.getElementById("studyStreak").textContent = streak;

  const reviewed = cards.filter(card => card.rating !== null).length;
  const percentage = cards.length
    ? Math.round((reviewed / cards.length) * 100)
    : 0;

  document.getElementById("progressText").textContent =
    `${percentage}% completed (${reviewed}/${cards.length} cards reviewed)`;

  document.getElementById("progressFill").style.width =
    `${percentage}%`;

  renderAchievements();
  updateWeakTopics();
}

function renderAchievements() {
  const list = document.getElementById("achievementList");
  list.innerHTML = "";

  const allAchievements = [
    { name: "First Step", condition: cards.some(c => c.rating !== null) },
    { name: "Knowledge Seeker", condition: xp >= 50 },
    { name: "XP Champion", condition: xp >= 100 },
    { name: "Dedicated Learner", condition: streak >= 3 },
    { name: "Flashcard Master", condition: cards.length >= 10 }
  ];

  allAchievements.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.condition ? "🏆" : "🔒"} ${item.name}`;
    list.appendChild(li);

    if (item.condition && !achievements.includes(item.name)) {
      achievements.push(item.name);
    }
  });
}

function updateWeakTopics() {
  const list = document.getElementById("weakTopicList");
  list.innerHTML = "";

  const topics = {};

  cards.forEach(card => {
    if (!topics[card.topic]) {
      topics[card.topic] = { total: 0, practice: 0, almost: 0 };
    }

    topics[card.topic].total++;

    if (card.rating === "practice") topics[card.topic].practice++;
    if (card.rating === "almost") topics[card.topic].almost++;
  });

  const weak = Object.entries(topics)
    .filter(([, data]) => data.practice > 0 || data.almost > 0)
    .sort((a, b) =>
      (b[1].practice + b[1].almost) -
      (a[1].practice + a[1].almost)
    );

  if (weak.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No weak topics yet. Keep learning!";
    list.appendChild(li);
    return;
  }

  weak.forEach(([topic, data]) => {
    const li = document.createElement("li");
    li.textContent =
      `${topic} – ${data.practice} practice, ${data.almost} almost`;
    list.appendChild(li);
  });
}

function refresh() {
  saveData();
  renderCard();
  updateDashboard();
}

document.getElementById("showAnswerBtn").addEventListener("click", () => {
  if (!cards.length) return;

  answerVisible = !answerVisible;
  renderCard();
});

document.getElementById("prevBtn").addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex--;
    answerVisible = false;
    renderCard();
  }
});

document.getElementById("nextBtn").addEventListener("click", () => {
  if (currentIndex < cards.length - 1) {
    currentIndex++;
    answerVisible = false;
    renderCard();
  }
});

document.getElementById("shuffleBtn").addEventListener("click", () => {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  currentIndex = 0;
  answerVisible = false;
  refresh();
});

function rateConfidence(rating, points) {
  if (!cards.length) return;

  if (!answerVisible) {
    showMessage("Please show the answer before rating!");
    return;
  }

  cards[currentIndex].rating = rating;
  xp += points;

  updateStreak();
  refresh();

  showMessage(`Great job! You earned ${points} XP 🎉`);
  document.getElementById("xpMessage")?.remove();
}

document.getElementById("knowBtn").addEventListener("click", () => {
  rateConfidence("know", 10);
});

document.getElementById("almostBtn").addEventListener("click", () => {
  rateConfidence("almost", 5);
});

document.getElementById("practiceBtn").addEventListener("click", () => {
  rateConfidence("practice", 2);
});

document.getElementById("addBtn").addEventListener("click", () => {
  const question = document.getElementById("questionInput").value.trim();
  const answer = document.getElementById("answerInput").value.trim();
  const topic = document.getElementById("topicInput").value.trim();

  if (!question || !answer || !topic) {
    showMessage("Please fill all three fields.");
    return;
  }

  cards.push({
    id: Date.now(),
    question,
    answer,
    topic,
    rating: null
  });

  currentIndex = cards.length - 1;
  answerVisible = false;
  refresh();
  showMessage("Flashcard added successfully! 💧");
});

document.getElementById("editBtn").addEventListener("click", () => {
  if (!cards.length) {
    showMessage("No card available to update.");
    return;
  }

  const question = document.getElementById("questionInput").value.trim();
  const answer = document.getElementById("answerInput").value.trim();
  const topic = document.getElementById("topicInput").value.trim();

  if (!question || !answer || !topic) {
    showMessage("Please fill all three fields.");
    return;
  }

  cards[currentIndex].question = question;
  cards[currentIndex].answer = answer;
  cards[currentIndex].topic = topic;

  answerVisible = false;
  refresh();
  showMessage("Flashcard updated successfully! ✨");
});

document.getElementById("deleteBtn").addEventListener("click", () => {
  if (!cards.length) {
    showMessage("No card available to delete.");
    return;
  }

  if (!confirm("Are you sure you want to delete this card?")) return;

  cards.splice(currentIndex, 1);

  if (currentIndex >= cards.length) {
    currentIndex = Math.max(0, cards.length - 1);
  }

  answerVisible = false;
  refresh();
  showMessage("Flashcard deleted successfully.");
});

refresh();
