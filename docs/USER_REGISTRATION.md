# User Registration Guide

**How to create a user account after wiping the database.**

After running `npm run wipe-all`, you need to create a user account. You have three options:

---

## Option 1: Register via Dashboard (Easiest) ✅

**Step 1:** Make sure your backend and frontend are running:

```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

**Step 2:** Open your browser and go to:

```
http://localhost:3001/register
```

**Step 3:** Fill in the registration form:

- **Username:** Choose a username (e.g., `admin`, `yourname`)
- **Email:** Your email address (e.g., `your-email@example.com`)
- **Password:** Create a secure password (minimum 6 characters)
- **Confirm Password:** Re-enter your password

**Step 4:** Click "Create Account"

**Step 5:** You'll be redirected to the login page. Log in with your new credentials!

---

## Option 2: Create Admin Account (Recommended for First User)

**The easiest way to create an admin account:**

```bash
npm run create-admin
```

This creates:
- **Username:** `admin`
- **Email:** `admin@injaaz.com`
- **Password:** `admin123`
- **Role:** `admin`

**Custom credentials:**

```bash
# Custom username, email, password
node scripts/create-admin.js --username myadmin --email admin@mycompany.com --password mySecurePassword123
```

**Or using npm:**

```bash
npm run create-admin -- --username myadmin --email admin@mycompany.com --password mySecurePassword123
```

Then login at: `http://localhost:3001/login`

---

## Option 3: Register via API (Command Line)

**Using cURL (Windows PowerShell, Linux, Mac):**

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "your-secure-password"
  }'
```

**Using PowerShell (Windows):**

```powershell
$body = @{
    username = "admin"
    email = "admin@example.com"
    password = "your-secure-password"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

**Using Postman or similar:**

1. Method: `POST`
2. URL: `http://localhost:3000/api/auth/register`
3. Headers: `Content-Type: application/json`
4. Body (JSON):
```json
{
  "username": "admin",
  "email": "admin@example.com",
  "password": "your-secure-password"
}
```

**Response:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "admin",
    "email": "admin@example.com",
    "role": "user"
  }
}
```

**Then login at:** `http://localhost:3001/login`

---

## Option 4: Use Seed Script (Quick Test)

If you want test data along with a user:

```bash
npm run seed
```

This creates:
- User: `admin@test.com` / `admin123`
- Sample contacts, tags, templates, etc.

**Note:** This is for testing only. For production, use Option 1 or 2.

---

## Troubleshooting

**"User already exists" error:**
- The email or username is already taken
- Try a different email/username
- Or check existing users: `npm run check-db`

**"Registration failed" error:**
- Make sure backend is running on port 3000
- Check that MongoDB is connected
- Verify `.env` file has correct `MONGODB_URI`

**Can't access `/register` page:**
- Make sure frontend is running on port 3001
- Try hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Check browser console for errors

**Password requirements:**
- Minimum 6 characters
- No special requirements (but use a strong password!)

---

## Admin Account Notes

**First User = Admin:**
- The **first user** registered via dashboard or API automatically becomes an admin
- After that, all new users are regular users by default

**Create Admin Later:**
- Use `npm run create-admin` to create additional admin accounts
- Or update existing user: `npm run create-admin -- --email existing@email.com`

---

## After Registration

Once registered:

1. ✅ Login at `http://localhost:3001/login`
2. ✅ Start adding your contacts
3. ✅ Create message templates
4. ✅ Send broadcasts
5. ✅ Manage your WhatsApp business!

---

## Quick Reference

| Method | URL/Command | Best For | Role |
|--------|-------------|----------|------|
| Create Admin | `npm run create-admin` | First admin account | Admin |
| Dashboard | `http://localhost:3001/register` | Visual form | Admin (if first) or User |
| API | `POST http://localhost:3000/api/auth/register` | Automation | Admin (if first) or User |
| Seed Script | `npm run seed` | Testing with sample data | Admin |
