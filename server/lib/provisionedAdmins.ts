import { db, audit } from '../db.js';
import { hashPassword, verifyPassword } from './auth.js';

/* Named administrators who must always be able to sign in — to the app and to the
 * planned-offers board (/offers-board), which shares the same sign-in. On every boot each
 * address is created if missing, or re-activated, promoted to administrator and given the
 * shared admin password if it drifted. The password itself lives only in the environment
 * (PROVISIONED_ADMIN_PASSWORD) and is never committed. */
const DEFAULT_EMAILS = ['saachi@physique57india.com', 'mitali@physique57india.com'];

export function provisionedAdminEmails(env = process.env) {
  const list = env.PROVISIONED_ADMIN_EMAILS?.trim()
    ? env.PROVISIONED_ADMIN_EMAILS.split(',')
    : DEFAULT_EMAILS;
  return [...new Set(list.map(email => email.trim().toLowerCase()).filter(Boolean))];
}

const nameFor = (email: string) => {
  const local = email.split('@')[0];
  return local.charAt(0).toUpperCase() + local.slice(1);
};

export function ensureProvisionedAdmins(env = process.env) {
  const password = env.PROVISIONED_ADMIN_PASSWORD || '';
  if (!password) return [] as string[];
  const changed: string[] = [];
  db.transaction(() => {
    for (const email of provisionedAdminEmails(env)) {
      const user = db.prepare('SELECT id,role,active,password_hash FROM users WHERE email=?').get(email) as any;
      if (!user) {
        const result = db
          .prepare('INSERT INTO users(email,name,password_hash,role,active) VALUES (?,?,?,?,1)')
          .run(email, nameFor(email), hashPassword(password), 'administrator');
        audit({ userId: Number(result.lastInsertRowid), action: 'admin_provisioned', entityType: 'user', entityId: result.lastInsertRowid });
        changed.push(email);
        continue;
      }
      if (user.role === 'administrator' && user.active === 1 && verifyPassword(password, user.password_hash)) continue;
      db.prepare("UPDATE users SET role='administrator', active=1, password_hash=?, assigned_studio_id=NULL WHERE id=?").run(
        hashPassword(password),
        user.id,
      );
      audit({ userId: user.id, action: 'admin_provisioned', entityType: 'user', entityId: user.id });
      changed.push(email);
    }
  })();
  return changed;
}
