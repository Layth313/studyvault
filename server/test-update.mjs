import assert from "node:assert/strict";

const url = "http://127.0.0.1:3000/api/notes";

const createResponse = await fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    title: "Temporary test note",
    content: "Verify note updates."
  })
});

assert.equal(createResponse.status, 201);

const note = await createResponse.json();
const id = note.id;

async function updateNote(id, note, expectedStatus) {
  const response = await fetch(`${url}/${id}`, {
    method: "PUT",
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

const updatedNote = {
  title: "Updated study note",
  content: "Verify persistent note changes.",
  category: "SQL",
  priority: "High",
  completed: true
};

try {
  console.log("TEST 1: Verify default values");

  assert.equal(note.category, "General");
  assert.equal(note.priority, "Medium");
  assert.equal(note.completed, false);

  console.log("Default values verified.");

  console.log("\nTEST 2: Update existing note");
  const updated = await updateNote(id, updatedNote, 200);

  assert.equal(updated.id, id);
  assert.equal(updated.title, updatedNote.title);
  assert.equal(updated.content, updatedNote.content);
  assert.equal(updated.category, "SQL");
  assert.equal(updated.priority, "High");
  assert.equal(updated.completed, true);
  assert.equal(updated.createdAt, note.createdAt);

  console.log("\nTEST 3: Retrieve updated note");

  const getResponse = await fetch(`${url}/${id}`);
  assert.equal(getResponse.status, 200);

  const savedNote = await getResponse.json();
  assert.deepEqual(savedNote, updated);

  console.log("Stored note verified.");

  console.log("\nTEST 4: Verify note appears in list");

  const listResponse = await fetch(url);
  assert.equal(listResponse.status, 200);

  const notes = await listResponse.json();
  assert.deepEqual(
    notes.find(currentNote => currentNote.id === id),
    updated
  );

  console.log("\nTEST 5: Invalid title");
  await updateNote(id, {
    ...updatedNote,
    title: ""
  }, 400);

  console.log("\nTEST 6: Invalid ID");
  await updateNote("hello", updatedNote, 400);

  console.log("\nAll update tests passed.");
} finally {
  const cleanup = await fetch(`${url}/${id}`, {
    method: "DELETE"
  });

  assert.equal(cleanup.status, 200);
  console.log("Temporary test note removed.");
}

console.log("\nTEST 7: Update nonexistent note");
await updateNote(id, updatedNote, 404);

console.log("\nAll update and retrieval checks passed.");
