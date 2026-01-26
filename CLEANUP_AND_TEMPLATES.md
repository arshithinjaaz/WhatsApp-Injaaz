# Cleanup Test Data & Create Team Templates

## Step 1: Clean Up Test Data

Remove all test contacts, messages, broadcasts, and templates (keeps admin user):

```bash
npm run cleanup
```

This will:
- ✅ Delete all contacts
- ✅ Delete all tags
- ✅ Delete all broadcasts
- ✅ Delete all messages
- ✅ Delete all tickets
- ✅ Delete all templates
- ✅ **Keep admin user** (admin@test.com / admin123)

---

## Step 2: Create Your First Team Template

### Quick Example: Team Meeting Reminder

1. **Login to dashboard:** `http://localhost:3001`
2. **Go to Templates page**
3. **Click "Create Template"**

Fill in:

```
Name: team_meeting_reminder
Category: UTILITY
Language: en

Body:
Hi {{1}}, reminder: Team meeting on {{2}} at {{3}}.
Agenda: {{4}}
Location: {{5}}

Footer:
Reply CONFIRM to confirm attendance

Buttons:
- QUICK_REPLY: "Confirm"
- QUICK_REPLY: "Reschedule"
```

**Variable Examples:**
- `{{1}}` = "John"
- `{{2}}` = "Monday, Jan 27"
- `{{3}}` = "2:00 PM"
- `{{4}}` = "Q1 Planning"
- `{{5}}` = "Conference Room A"

4. **Click "Save"**
5. **Click "Submit to Meta"**
6. **Wait for approval** (usually minutes for UTILITY templates)

---

## Step 3: Use Your Template

Once approved:

1. **Go to Broadcasts page**
2. **Click "Create Broadcast"**
3. **Select "Use Template"**
4. **Choose your template**
5. **Fill in variables**
6. **Select contacts**
7. **Send!**

---

## More Template Examples

See full guide: `docs/TEAM_MESSAGE_TEMPLATES_GUIDE.md`

### Common Team Templates:

1. **Team Meeting Reminder** - Remind team of meetings
2. **Task Assignment** - Assign tasks to team members
3. **Daily Standup Reminder** - Daily team check-ins
4. **Project Status Update** - Share project progress
5. **Team Announcement** - Company/team news
6. **Shift Reminder** - Work schedule reminders

---

## Template Categories

- **UTILITY** ⭐ (Best for teams) - Fast approval, no opt-in needed
- **AUTHENTICATION** - For security codes, login alerts
- **MARKETING** - Promotional messages (slower approval)

**Recommendation:** Use **UTILITY** category for all team messages!

---

## Tips

✅ **DO:**
- Use lowercase_with_underscores for template names
- Keep messages clear and concise
- Provide good variable examples
- Use UTILITY category for team messages

❌ **DON'T:**
- Use spaces or special characters in template names
- Exceed character limits
- Use promotional language in UTILITY templates
- Submit without reviewing first

---

**Ready?** Run `npm run cleanup` and start creating your team templates! 🚀
