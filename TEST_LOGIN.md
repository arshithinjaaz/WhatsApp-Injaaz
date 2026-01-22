# Test Login - Troubleshooting Guide

## Login Credentials
- **Email**: `admin@test.com`
- **Password**: `admin123`

## Common Login Issues

### Issue 1: "Invalid credentials"
**Possible causes:**
- Password is incorrect
- User doesn't exist
- Backend not running

**Solution:**
1. Make sure backend is running: `npm run dev`
2. Check browser console for errors
3. Verify user exists: Run `npm run seed` again if needed

### Issue 2: "Network Error" or "Failed to fetch"
**Possible causes:**
- Backend not running
- CORS issue
- Wrong API URL

**Solution:**
1. Check backend is running on port 3000
2. Open browser console (F12) → Network tab
3. Check if API calls are being made
4. Verify `frontend/vite.config.js` has correct proxy

### Issue 3: Login page loads but nothing happens
**Possible causes:**
- JavaScript error
- API response format issue

**Solution:**
1. Open browser console (F12)
2. Check for JavaScript errors
3. Check Network tab for API response
4. Verify response has `success: true` and `token`

## Test Login via API

You can test login directly via curl or Postman:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}'
```

**Expected response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGci...",
  "user": {
    "id": "...",
    "username": "admin",
    "email": "admin@test.com",
    "role": "admin"
  }
}
```

## Reset User Password

If login still doesn't work, you can reset the user:

```bash
npm run seed
```

This will recreate the user with password `admin123`.

## Check Backend Logs

When you try to login, check your backend terminal for:
- Any error messages
- API request logs
- Database connection issues

## Verify Setup

1. ✅ Backend running on port 3000
2. ✅ Frontend running on port 3001
3. ✅ MongoDB connected
4. ✅ User exists in database
5. ✅ `.env` file has `JWT_SECRET` set
