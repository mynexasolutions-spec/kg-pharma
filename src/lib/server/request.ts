import "server-only";

/** Browsers label requests coming from other sites; refuse those. */
export const fromThisSite = (request: Request) => ["same-origin", null].includes(request.headers.get("sec-fetch-site"));
export const privateJson = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
