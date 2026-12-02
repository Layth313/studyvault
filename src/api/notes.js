async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(path, options);
  } catch {
    throw new Error(
      "Unable to reach the API. Check your connection."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error || `Request failed (HTTP ${response.status})`
    );
  }

  if (data === null) {
    throw new Error("The API returned an invalid response.");
  }

  return data;
}

function isNote(note) {
  return (
    note !== null &&
    typeof note === "object" &&
    Number.isInteger(note.id) &&
    note.id > 0 &&
    typeof note.title === "string" &&
    typeof note.content === "string" &&
    typeof note.category === "string" &&
    typeof note.priority === "string" &&
    typeof note.completed === "boolean" &&
    Number.isFinite(note.createdAt) &&
    Number.isFinite(note.updatedAt)
  );
}

function validateNoteResponse(note) {
  if (!isNote(note)) {
    throw new Error("The API returned invalid note information.");
  }

  return note;
}

export async function getNotes() {
  const data = await request("/api/notes");

  if (!Array.isArray(data) || !data.every(isNote)) {
    throw new Error("The API returned an invalid notes list.");
  }

  return data;
}

export async function createNote(note) {
  const data = await request("/api/notes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(note)
  });

  return validateNoteResponse(data);
}

export async function updateNote(id, note) {
  const data = await request(`/api/notes/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(note)
  });

  const updatedNote = validateNoteResponse(data);

  if (updatedNote.id !== id) {
    throw new Error("The API returned an unexpected note ID.");
  }

  return updatedNote;
}

export async function deleteNote(id) {
  const data = await request(`/api/notes/${id}`, {
    method: "DELETE"
  });

  if (data?.id !== id) {
    throw new Error("The API returned an unexpected deletion response.");
  }

  return data;
}
