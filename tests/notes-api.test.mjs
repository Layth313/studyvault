import test from "node:test";
import assert from "node:assert/strict";

import {
  getNotes,
  createNote,
  updateNote,
  deleteNote
} from "../src/api/notes.js";

const validNote = {
  id: 1,
  title: "JavaScript practice",
  content: "Review arrays and functions.",
  category: "Coding",
  priority: "High",
  completed: false,
  createdAt: 1700000000000,
  updatedAt: 1700000000000
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json"
    }
  });
}

test("retrieves a valid notes list", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    return jsonResponse([validNote]);
  });

  const notes = await getNotes();

  assert.deepEqual(notes, [validNote]);
});

test("accepts an empty notes list", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    return jsonResponse([]);
  });

  const notes = await getNotes();

  assert.deepEqual(notes, []);
});

test("rejects invalid note information", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    return jsonResponse([
      {
        ...validNote,
        completed: 1
      }
    ]);
  });

  await assert.rejects(
    getNotes,
    /invalid notes list/
  );
});

test("handles network failures", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Connection failed");
  });

  await assert.rejects(
    getNotes,
    /Unable to reach the API/
  );
});

test("handles HTTP error responses", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    return jsonResponse({
      error: "Invalid category"
    }, 400);
  });

  await assert.rejects(
    () => createNote({
      title: "Example note",
      content: "Example content",
      category: "Unknown"
    }),
    /Invalid category/
  );
});

test("sends a valid creation request", async (t) => {
  const payload = {
    title: validNote.title,
    content: validNote.content,
    category: validNote.category,
    priority: validNote.priority,
    completed: validNote.completed
  };

  const fetchMock = t.mock.method(
    globalThis,
    "fetch",
    async () => jsonResponse(validNote, 201)
  );

  const created = await createNote(payload);

  assert.deepEqual(created, validNote);

  const [path, options] =
    fetchMock.mock.calls[0].arguments;

  assert.equal(path, "/api/notes");
  assert.equal(options.method, "POST");
  assert.deepEqual(JSON.parse(options.body), payload);
});

test("rejects an unexpected updated note ID", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    return jsonResponse({
      ...validNote,
      id: 99
    });
  });

  await assert.rejects(
    () => updateNote(1, validNote),
    /unexpected note ID/
  );
});

test("rejects an unexpected deletion response", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    return jsonResponse({
      message: "Note deleted successfully",
      id: 99
    });
  });

  await assert.rejects(
    () => deleteNote(1),
    /unexpected deletion response/
  );
});
