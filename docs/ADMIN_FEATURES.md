# Admin Features & Permissions

**Admin account has full access to all features and can manage users.**

---

## Admin Access

### What Admins Can Do

**✅ Full Access:**
- **See ALL templates** (not just their own)
- **See ALL contacts** (not just their own)
- **See ALL messages, broadcasts, tickets** (all users' data)
- **Edit/Delete any template** (even if created by other users)
- **Edit/Delete any contact** (even if created by other users)
- **Manage users** (create, edit, delete, change roles)

**Regular Users:**
- Can only see/edit/delete their own data
- Cannot access user management

---

## User Management

**Access:** Admin only (visible in sidebar under "Admin" section)

**Features:**
- ✅ View all users
- ✅ Search users by username or email
- ✅ Filter by role (Admin/User)
- ✅ Change user roles (promote to admin or demote to user)
- ✅ Edit user details (username, email, password)
- ✅ Delete users
- ✅ Export user list
- ✅ View user statistics

**URL:** `http://localhost:3001/home/users`

---

## Template Access

**Admin:**
- Sees ALL templates from all users
- Can edit/delete any template
- Can submit any template to Meta
- Can check status of any template
- Template cards show creator name

**Regular Users:**
- Only see templates they created
- Can only edit/delete their own templates

---

## Contact Access

**Admin:**
- Sees ALL contacts from all users
- Can edit/delete any contact
- Can manage tags for any contact

**Regular Users:**
- Only see contacts they created
- Can only edit/delete their own contacts

---

## How It Works

### Backend

**Admin Middleware:** `middleware/admin.js`
- Checks if user role is 'admin'
- Used for admin-only routes

**Controller Updates:**
- Templates: `controllers/templateController.js` - Admin sees all templates
- Contacts: `controllers/contactController.js` - Admin sees all contacts
- Users: `controllers/userController.js` - Admin-only user management

**Query Logic:**
```javascript
// Admin sees everything
const query = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

// Regular users only see their own
const query = { createdBy: req.user._id };
```

### Frontend

**Layout:** Shows "User Management" link only for admins

**Templates Page:** Shows creator name when admin is viewing

**Users Page:** Full CRUD operations for user management

---

## API Endpoints

### User Management (Admin Only)

```
GET    /api/users           - Get all users
GET    /api/users/stats     - Get user statistics
GET    /api/users/:id       - Get single user
PUT    /api/users/:id       - Update user
DELETE /api/users/:id       - Delete user
```

**All require:**
- Authentication (JWT token)
- Admin role

---

## Security

**Protections:**
- ✅ Admin cannot delete themselves
- ✅ Admin cannot remove their own admin role
- ✅ Regular users cannot access admin routes
- ✅ All admin routes protected by middleware

---

## Quick Reference

| Feature | Admin | Regular User |
|---------|-------|--------------|
| View all templates | ✅ | ❌ (only own) |
| View all contacts | ✅ | ❌ (only own) |
| Edit any template | ✅ | ❌ (only own) |
| Delete any contact | ✅ | ❌ (only own) |
| User management | ✅ | ❌ |
| Change user roles | ✅ | ❌ |
| Delete users | ✅ | ❌ |

---

## Testing Admin Features

1. **Login as admin:**
   - Email: `admin@injaaz.com`
   - Password: `admin123`

2. **Check templates:**
   - Go to Templates page
   - Should see ALL templates (from all users)
   - Template cards show "by [username]"

3. **Check user management:**
   - Look in sidebar → "Admin" section
   - Click "User Management"
   - Should see all users
   - Can change roles, edit, delete

4. **Test regular user:**
   - Create a regular user account
   - Login with that account
   - Should only see their own templates/contacts
   - Should NOT see "User Management" in sidebar

---

## Troubleshooting

**Admin not seeing all templates?**
- Check user role: `npm run check-db` (should show role: 'admin')
- Hard refresh browser: `Ctrl+Shift+R`
- Check server logs for role

**User Management not showing?**
- Verify user role is 'admin'
- Check browser console for errors
- Verify `/api/users` endpoint is accessible

**Can't edit other users' templates?**
- Make sure you're logged in as admin
- Check template controller allows admin access
- Restart server if needed
