import { dbStore, createPasswordHash } from "../config/store";
import { env } from "../config/env";

const email = (process.argv[2] || env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = (process.argv[3] || env.ADMIN_PASSWORD || "").trim();
const name = (process.argv[4] || env.ADMIN_NAME || "Mess Administrator").trim();

if (!email || !password || password.length < 12) {
  console.error("Usage: npm run seed:admin -- <email> <password(min 12 chars)> [name]");
  console.error("Or set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env");
  process.exit(1);
}

const { hash, salt, iterations } = createPasswordHash(password);
const messId = dbStore.getPrimaryMessId();

dbStore.mutate(state => {
  const existingIdx = state.users.findIndex(u => u.email.toLowerCase() === email);
  if (existingIdx !== -1) {
    state.users[existingIdx] = {
      ...state.users[existingIdx],
      name,
      passwordHash: hash,
      salt,
      passwordIterations: iterations,
      role: "mess_admin",
      isActive: true
    };
  } else {
    state.users.push({
      id: `usr-admin-${Date.now()}`,
      messId,
      name,
      email,
      passwordHash: hash,
      salt,
      passwordIterations: iterations,
      role: "mess_admin",
      isActive: true,
      createdAt: new Date().toISOString()
    });
  }
});

console.log(`Mess Admin account configured for ${email} (${name}).`);
