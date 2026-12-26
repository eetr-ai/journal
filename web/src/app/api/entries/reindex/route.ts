import { admit, postedJson } from "@/features/vault/admit";
import { reindexEntries } from "@/features/entries/service";

/**
 * One pass over the entries search is behind on.
 *
 * A route handler rather than a server action: actions are dispatched one at a
 * time, so a pass would hold every save behind it. The body carries the key and
 * nothing else: nothing here may log it or keep it.
 */

const MAX_BODY_BYTES = 1024;
const TOO_LARGE = 413;
const BAD_GATEWAY = 502;

export async function POST(request: Request): Promise<Response> {
  const admitted = await admit(request);

  if ("refused" in admitted) {
    return admitted.refused;
  }

  const posted = await postedJson(request, MAX_BODY_BYTES);

  if (posted === "tooLarge") {
    return new Response(null, { status: TOO_LARGE });
  }

  const pass = await reindexEntries(posted);

  return pass ? Response.json(pass) : new Response(null, { status: BAD_GATEWAY });
}
