import type { Message } from "../shared/routes.js";
import { messages } from "../shared/schema.js";
export async function save(data: Message) {
  const { db } = await import("./db.js");
  await db.insert(messages).values(data);
}
