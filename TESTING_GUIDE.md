# Testing Guide - WhatsApp Injaaz Dashboard

This guide will help you test the dashboard locally before getting WhatsApp API verified.

## Prerequisites

1. ✅ MongoDB running (local or Atlas)
2. ✅ Node.js installed
3. ✅ Backend dependencies installed
4. ✅ Frontend dependencies installed

---

## Step 1: Set Up MongoDB

### Option A: MongoDB Atlas (Recommended - Easiest)

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create free cluster
3. Get connection string
4. Update `.env` file:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/whatsapp-injaaz
   ```

### Option B: Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service
3. `.env` should have:
   ```env
   MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz
   ```

---

## Step 2: Configure Test Mode

Create or update your `.env` file:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/whatsapp-injaaz
# OR MongoDB Atlas connection string

# JWT
JWT_SECRET=test-secret-key-12345
JWT_EXPIRE=7d

# Test Mode - Enable this to test without WhatsApp API
TEST_MODE=true

# WhatsApp API (not needed in test mode, but can leave empty)
WHATSAPP_API_URL=
WHATSAPP_API_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_PROVIDER=whatsapp_business
```

**Important**: Set `TEST_MODE=true` to enable test mode. This will:
- Simulate message sending (no actual WhatsApp messages)
- Allow you to test all features without API credentials
- Show test mode indicators in console

---

## Step 3: Seed the Database

Run the seed script to populate test data:

```bash
npm run seed
```

This will create:
- ✅ 1 test user (admin@test.com / admin123)
- ✅ 4 tags (VIP, Regular, New Lead, Premium)
- ✅ 20 contacts
- ✅ 3 sample broadcasts
- ✅ Multiple messages with different statuses
- ✅ 5 sample tickets

**Login Credentials:**
- Email: `admin@test.com`
- Password: `admin123`

---

## Step 4: Start Backend Server

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 3000
📱 WhatsApp Injaaz API ready
```

If you see test mode messages like:
```
🧪 TEST MODE: Simulating message to...
```

That means test mode is working correctly!

---

## Step 5: Start Frontend Dashboard

Open a new terminal:

```bash
cd frontend
npm install  # If not already done
npm run dev
```

Dashboard will start on: `http://localhost:3001`

---

## Step 6: Test the Dashboard

### 6.1 Login

1. Go to `http://localhost:3001/login`
2. Enter credentials:
   - Email: `admin@test.com`
   - Password: `admin123`
3. Click "Sign In"

### 6.2 Test Dashboard Overview

- ✅ Check statistics cards (Contacts, Broadcasts, Messages, Tickets)
- ✅ View recent broadcasts
- ✅ Check message statistics

### 6.3 Test Contacts Page

1. Navigate to "Contacts"
2. ✅ View list of 20 contacts
3. ✅ Search for a contact
4. ✅ Filter by tags
5. ✅ Click "Add Contact" - create a new contact
6. ✅ Edit a contact
7. ✅ Delete a contact

### 6.4 Test Tags Page

1. Navigate to "Tags"
2. ✅ View all tags with colors
3. ✅ Create a new tag
4. ✅ Edit a tag
5. ✅ Delete a tag

### 6.5 Test Broadcasts

1. Navigate to "Broadcasts"
2. ✅ View existing broadcasts
3. ✅ Click "New Broadcast"
4. ✅ Create a broadcast:
   - Enter campaign name
   - Write message
   - Select contacts or tags
   - Click "Send Broadcast"
5. ✅ Check broadcast status (will show as "sending" in test mode)

**Note**: In test mode, messages are simulated. You'll see:
- Console logs showing simulated messages
- Messages saved to database
- Status updates (but no actual WhatsApp delivery)

### 6.6 Test Messages Page

1. Navigate to "Messages"
2. ✅ View all sent messages
3. ✅ See different statuses (sent, delivered, read, failed)
4. ✅ Filter by status
5. ✅ View message details

### 6.7 Test Tickets Page

1. Navigate to "Tickets"
2. ✅ View all tickets
3. ✅ See different statuses (open, in_progress, resolved, closed)
4. ✅ Filter by status
5. ✅ View ticket details

### 6.8 Test Team Inbox

1. Navigate to "Team Inbox"
2. ✅ View list of open tickets
3. ✅ Click on a ticket to view conversation
4. ✅ See message history
5. ✅ Send a reply (will be saved to database)

### 6.9 Test Analytics

1. Navigate to "Analytics"
2. ✅ View statistics cards
3. ✅ See charts (messages over time, status distribution)
4. ✅ Check delivery rates

### 6.10 Test Templates

1. Navigate to "Templates"
2. ✅ View template list (currently shows sample data)
3. ✅ Create new template (when implemented)

---

## Step 7: Test API Endpoints

You can also test the API directly using curl or Postman:

### Register a new user:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"test123"}'
```

### Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}'
```

### Get contacts (with token):
```bash
curl -X GET http://localhost:3000/api/contacts \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create a broadcast:
```bash
curl -X POST http://localhost:3000/api/broadcast/send \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Campaign",
    "message": "This is a test message",
    "tagIds": ["TAG_ID_HERE"]
  }'
```

---

## Test Mode Features

When `TEST_MODE=true`:

✅ **Message Sending**: Simulated (no actual WhatsApp messages)
✅ **Webhooks**: Simulated (no real webhook calls)
✅ **Status Updates**: Simulated (random statuses)
✅ **All Features**: Work normally (just without real WhatsApp)

**Console Output:**
- You'll see `🧪 TEST MODE:` messages in console
- Messages are logged but not sent
- All database operations work normally

---

## Common Issues & Solutions

### Issue: MongoDB connection error

**Solution:**
- Make sure MongoDB is running
- Check `.env` file has correct `MONGODB_URI`
- For Atlas: Make sure IP is whitelisted

### Issue: Frontend can't connect to backend

**Solution:**
- Make sure backend is running on port 3000
- Check `frontend/vite.config.js` has correct proxy settings
- Check browser console for errors

### Issue: Login fails

**Solution:**
- Make sure you ran `npm run seed` to create test user
- Check backend is running
- Check browser console for errors

### Issue: No data showing

**Solution:**
- Run `npm run seed` again to populate data
- Check MongoDB connection
- Check browser network tab for API errors

---

## Testing Checklist

Before going to production, make sure:

- [ ] ✅ All dashboard pages load correctly
- [ ] ✅ Can create, edit, delete contacts
- [ ] ✅ Can create, edit, delete tags
- [ ] ✅ Can create broadcasts
- [ ] ✅ Can view messages
- [ ] ✅ Can view tickets
- [ ] ✅ Team inbox works
- [ ] ✅ Analytics show data
- [ ] ✅ Search and filters work
- [ ] ✅ Authentication works
- [ ] ✅ API endpoints respond correctly

---

## Next Steps After Testing

Once you've tested everything:

1. **Get WhatsApp API Credentials**
   - Register with Meta/Facebook
   - Complete business verification
   - Get API token and phone number ID

2. **Disable Test Mode**
   - Set `TEST_MODE=false` in `.env`
   - Add real WhatsApp API credentials

3. **Deploy to Production**
   - Deploy backend to cloud
   - Deploy frontend
   - Set up domain and SSL
   - Configure webhooks

4. **Submit Templates**
   - Create message templates
   - Submit for WhatsApp approval
   - Wait for approval

5. **Go Live!**
   - Test with real WhatsApp numbers
   - Start sending real broadcasts

---

## Need Help?

- Check console logs for errors
- Check browser developer tools
- Review API responses in Network tab
- Check MongoDB connection
- Verify `.env` configuration

Happy Testing! 🚀
