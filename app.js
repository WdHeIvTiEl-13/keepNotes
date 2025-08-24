// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyCQRrLHyIeD-hdPjI0uhbIe-AxjTUIQ-Ok",
    authDomain: "keepnotes-59cd8.firebaseapp.com",
    projectId: "keepnotes-59cd8",
    storageBucket: "keepnotes-59cd8.firebasestorage.app",
    messagingSenderId: "1041002714459",
    appId: "1:1041002714459:web:18697118503675dc24367e"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// DOM Elements
const showCreate = document.getElementById("showCreate");
const showAccess = document.getElementById("showAccess");
const createSection = document.getElementById("createSection");
const accessSection = document.getElementById("accessSection");

const creatorInput = document.getElementById("creator");
const createPassword = document.getElementById("createPassword");
const noteContent = document.getElementById("noteContent");
const createNoteBtn = document.getElementById("createNoteBtn");
const newNoteId = document.getElementById("newNoteId");

const accessNoteId = document.getElementById("accessNoteId");
const accessPassword = document.getElementById("accessPassword");
const accessNoteBtn = document.getElementById("accessNoteBtn");
const noteDisplay = document.getElementById("noteDisplay");
const displayCreator = document.getElementById("displayCreator");
const displayContent = document.getElementById("displayContent");
const copyBtn = document.getElementById("copyBtn");
const accessError = document.getElementById("accessError");

// Toggle sections
showCreate.addEventListener("click", () => {
  createSection.style.display = "block";
  accessSection.style.display = "none";
  newNoteId.textContent = "";
});

showAccess.addEventListener("click", () => {
  accessSection.style.display = "block";
  createSection.style.display = "none";
  noteDisplay.style.display = "none";
  accessError.textContent = "";
});

// Generate unique 6-digit Note ID
async function generateUniqueNoteId() {
  let noteId;
  let exists = true;

  while (exists) {
    noteId = Math.floor(100000 + Math.random() * 900000).toString();
    const docRef = doc(db, "notes", noteId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) exists = false;
  }
  return noteId;
}

// Create Note
createNoteBtn.addEventListener("click", async () => {
  const creator = creatorInput.value.trim();
  const password = createPassword.value.trim();
  const content = noteContent.value.trim();

  if (!creator || !password || !content) {
    alert("Please fill all fields!");
    return;
  }

  const noteId = await generateUniqueNoteId();
  await setDoc(doc(db, "notes", noteId), {
    creator,
    password,
    content,
    createdAt: serverTimestamp()
  });

  newNoteId.textContent = `✅ Your Note ID: ${noteId}`;
  creatorInput.value = "";
  createPassword.value = "";
  noteContent.value = "";
});

// Access Note
accessNoteBtn.addEventListener("click", async () => {
  const noteId = accessNoteId.value.trim();
  const password = accessPassword.value.trim();

  if (!noteId || !password) {
    accessError.textContent = "Please fill both fields!";
    noteDisplay.style.display = "none";
    return;
  }

  const docRef = doc(db, "notes", noteId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    accessError.textContent = "Note ID not found!";
    noteDisplay.style.display = "none";
    return;
  }

  const data = docSnap.data();
  if (data.password !== password) {
    accessError.textContent = "Incorrect password!";
    noteDisplay.style.display = "none";
    return;
  }

  // Show note
  displayCreator.textContent = data.creator;
  displayContent.value = data.content;
  noteDisplay.style.display = "block";
  accessError.textContent = "";
});

// Copy Note
copyBtn.addEventListener("click", () => {
  displayContent.select();
  document.execCommand("copy");
  alert("Note copied to clipboard!");
});
