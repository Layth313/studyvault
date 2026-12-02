import assert from "node:assert/strict";

const url = "http://127.0.0.1:3000/api/notes";

// Create a temporary note for testing
const createResponse = await fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    title: "Temporary test note",
    content: "Used to verify the delete endpoint."
  })
});

assert.equal(createResponse.status, 201);

const note = await createResponse.json();
const id = note.id;

console.log("Created temporary note:", id);

async function deleteNote(id, expectedStatus) {
  const response = await fetch(`${url}/${id}`, {
    method: "DELETE"
  });

  const data = await response.json();

  console.log("Status:", response.status);
  console.log("Response:", data);

  assert.equal(response.status, expectedStatus);
}

console.log("\nTEST 1: Delete existing note");
await deleteNote(id, 200);

console.log("\nTEST 2: Verify note no longer exists");
const getResponse = await fetch(`${url}/${id}`);

console.log("Status:", getResponse.status);
console.log("Response:", await getResponse.json());

assert.equal(getResponse.status, 404);

console.log("\nTEST 3: Delete nonexistent note");
await deleteNote(id, 404);

console.log("\nTEST 4: Invalid ID");
await deleteNote("hello", 400);

console.log("\nAll delete tests passed.");
