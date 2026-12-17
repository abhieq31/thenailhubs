// POST bodies are user input. A non-JSON body should be a 400, not a stack trace.
export async function readJsonBody(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
    return body;
  } catch {
    return null;
  }
}
