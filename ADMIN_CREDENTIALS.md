# Admin Account Credentials

**Default admin accounts created by the application.**

---

## Admin Accounts

### Option 1: Seed Script Admin (Test Data)

**Created by:** `npm run seed`

**Credentials:**
- **Email:** `admin@test.com`
- **Password:** `admin123`
- **Username:** `admin`
- **Role:** `admin`

**Includes:** Test user + sample contacts, tags, broadcasts, messages, tickets, and templates

---

### Option 2: Create Admin Script (Production)

**Created by:** `npm run create-admin`

**Default Credentials:**
- **Email:** `admin@injaaz.com`
- **Password:** `admin123`
- **Username:** `admin`
- **Role:** `admin`

**Custom Credentials:**
```bash
npm run create-admin -- --username myadmin --email admin@mycompany.com --password mySecurePassword123
```

**Includes:** Only admin user (no test data)

---

## Quick Reference

| Method | Email | Password | Command |
|--------|-------|----------|---------|
| Seed Script | `admin@test.com` | `admin123` | `npm run seed` |
| Create Admin | `admin@injaaz.com` | `admin123` | `npm run create-admin` |

---

## Login

**URL:** `http://localhost:3001/login`

**Use either:**
- `admin@test.com` / `admin123` (if you ran seed)
- `admin@injaaz.com` / `admin123` (if you ran create-admin)

---

## Change Admin Password

**Option 1: Update via create-admin script**
```bash
npm run create-admin -- --email admin@test.com --password newPassword123
```

**Option 2: Register new admin via dashboard**
- Go to: `http://localhost:3001/register`
- First user automatically becomes admin

**Option 3: Update via API**
```bash
# Login first to get token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}'

# Then update password (requires admin endpoint or direct DB update)
```

---

## Security Note

⚠️ **Change default passwords in production!**

These are default credentials for development/testing only. For production:
1. Use strong, unique passwords
2. Change default admin credentials
3. Consider implementing password reset functionality
4. Use environment-specific credentials

---

## Troubleshooting

**Can't login?**
1. Make sure you ran `npm run seed` or `npm run create-admin`
2. Check database: `npm run check-db`
3. Verify backend is running
4. Check browser console for errors

**Forgot which admin account exists?**
```bash
npm run check-db
```
This shows all users in the database.
