import assert from "node:assert/strict";

const url = "http://127.0.0.1:3000/api/notes";

async function createNote(note, expectedStatus) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(note)
  });

  const data = await response.json();

  console.log("Status:", response.status);
  console.log("Response:", data);

  assert.equal(response.status, expectedStatus);

  return data;
}

const validNote = {
  title: "API testing",
  content: "Verify note creation and validation."
};

console.log("TEST 1: Missing title");
await createNote({ ...validNote, title: "" }, 400);

console.log("\nTEST 2: Invalid title type");
await createNote({ ...validNote, title: 123 }, 400);

console.log("\nTEST 3: Title too long");
await createNote({
  ...validNote,
  title: "a".repeat(61)
}, 400);

console.log("\nTEST 4: Invalid category");
await createNote({
  ...validNote,
  category: "Unknown"
}, 400);

console.log("\nTEST 5: Invalid priority");
await createNote({
  ...validNote,
  priority: "Unknown"
}, 400);

console.log("\nTEST 6: Invalid completion type");
await createNote({
  ...validNote,
  completed: "true"
}, 400);

console.log("\nTEST 7: Create a complete note");

const note = await createNote({
  ...validNote,
  category: "Coding",
  priority: "High",
  completed: true
}, 201);

try {
  assert.equal(note.category, "Coding");
  assert.equal(note.priority, "High");
  assert.equal(note.completed, true);
  assert.ok(Number.isFinite(note.createdAt));
  assert.ok(Number.isFinite(note.updatedAt));

  console.log("\nAll creation tests passed.");
} finally {
  const cleanup = await fetch(`${url}/${note.id}`, {
    method: "DELETE"
  });

  assert.equal(cleanup.status, 200);
  console.log("Temporary test note removed.");
}
