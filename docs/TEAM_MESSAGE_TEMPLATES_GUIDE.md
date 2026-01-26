# Team Message Templates Guide

This guide explains how to create professional WhatsApp message templates for team communication and internal messaging.

## Table of Contents

1. [Understanding WhatsApp Templates](#understanding-whatsapp-templates)
2. [Template Categories for Teams](#template-categories-for-teams)
3. [Creating Team Message Templates](#creating-team-message-templates)
4. [Example Templates](#example-templates)
5. [Submitting Templates to Meta](#submitting-templates-to-meta)
6. [Best Practices](#best-practices)

---

## Understanding WhatsApp Templates

### What are Templates?

WhatsApp **requires pre-approved message templates** for sending messages outside the 24-hour customer service window. Templates must be submitted to Meta for approval before use.

### When to Use Templates

- ✅ **Outbound messages** (initiated by your business)
- ✅ **Messages sent after 24 hours** of last customer interaction
- ✅ **Bulk broadcasts** to multiple contacts
- ✅ **Automated notifications** (order updates, reminders, etc.)

### When NOT to Use Templates

- ❌ **Within 24-hour window** - You can send free-form messages
- ❌ **Replying to customer messages** - Use regular messages
- ❌ **Customer-initiated conversations** - No template needed

---

## Template Categories for Teams

### 1. **UTILITY** (Recommended for Team Messages)

Best for:
- Team announcements
- Meeting reminders
- Task assignments
- Status updates
- Internal notifications

**Approval Time:** Usually fastest (minutes to hours)

### 2. **AUTHENTICATION**

Best for:
- Login notifications
- Security alerts
- Access codes
- Verification messages

**Approval Time:** Fast (usually approved quickly)

### 3. **MARKETING**

Best for:
- Team events
- Company updates
- Product launches (to team)
- Promotional announcements

**Approval Time:** Longer (can take 24-48 hours)

---

## Creating Team Message Templates

### Step 1: Access Templates Page

1. Login to dashboard: `http://localhost:3001`
2. Navigate to **Templates** page
3. Click **"Create Template"** button

### Step 2: Template Structure

A template consists of:

#### **Header** (Optional)
- **Type:** TEXT, IMAGE, VIDEO, or DOCUMENT
- **Text Limit:** 60 characters
- **Variables:** Can include 1 variable `{{1}}`

#### **Body** (Required)
- **Text Limit:** 1024 characters
- **Variables:** Can include multiple variables `{{1}}`, `{{2}}`, `{{3}}`, etc.
- **Example Values:** Must provide example for each variable

#### **Footer** (Optional)
- **Text Limit:** 60 characters
- **Purpose:** Usually for opt-out instructions or company info

#### **Buttons** (Optional)
- **Types:** QUICK_REPLY, URL, PHONE_NUMBER, COPY_CODE
- **Max Buttons:** 3 buttons
- **Text Limit:** 25 characters per button

---

## Example Templates

### Example 1: Team Meeting Reminder (UTILITY)

**Template Name:** `team_meeting_reminder`

**Category:** UTILITY

**Language:** en

**Components:**

```
Header: (None)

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

**Full Example Message:**
```
Hi John, reminder: Team meeting on Monday, Jan 27 at 2:00 PM.
Agenda: Q1 Planning
Location: Conference Room A

Reply CONFIRM to confirm attendance
[Confirm] [Reschedule]
```

---

### Example 2: Task Assignment (UTILITY)

**Template Name:** `task_assignment`

**Category:** UTILITY

**Language:** en

**Components:**

```
Header: (None)

Body:
Hello {{1}}, you have been assigned a new task:
Task: {{2}}
Priority: {{3}}
Due Date: {{4}}
Details: {{5}}

Footer:
Reply DONE when completed

Buttons:
- URL: "View Task" (https://tasks.company.com/{{6}})
```

**Variable Examples:**
- `{{1}}` = "Sarah"
- `{{2}}` = "Update website content"
- `{{3}}` = "High"
- `{{4}}` = "Jan 30, 2025"
- `{{5}}` = "Update homepage with new product images"
- `{{6}}` = "task-12345"

---

### Example 3: Daily Standup Reminder (UTILITY)

**Template Name:** `daily_standup_reminder`

**Category:** UTILITY

**Language:** en

**Components:**

```
Header: (None)

Body:
Good morning {{1}}! 
Daily standup in {{2}} minutes.
Today's focus: {{3}}

Footer:
Reply STATUS to share your updates

Buttons:
- QUICK_REPLY: "Ready"
- QUICK_REPLY: "Running Late"
```

**Variable Examples:**
- `{{1}}` = "Team"
- `{{2}}` = "15"
- `{{3}}` = "Sprint planning and bug fixes"

---

### Example 4: Project Status Update (UTILITY)

**Template Name:** `project_status_update`

**Category:** UTILITY

**Language:** en

**Components:**

```
Header: TEXT
"Project Update: {{1}}"

Body:
Hi {{2}},
Project: {{3}}
Status: {{4}}
Progress: {{5}}%
Next Milestone: {{6}}
Notes: {{7}}

Footer:
Reply with questions or concerns
```

**Variable Examples:**
- `{{1}}` = "Website Redesign"
- `{{2}}` = "Team"
- `{{3}}` = "Website Redesign"
- `{{4}}` = "On Track"
- `{{5}}` = "75"
- `{{6}}` = "Jan 31, 2025"
- `{{7}}` = "Design phase complete, starting development"

---

### Example 5: Team Announcement (UTILITY)

**Template Name:** `team_announcement`

**Category:** UTILITY

**Language:** en

**Components:**

```
Header: TEXT
"📢 Team Announcement"

Body:
Hello {{1}} team,
{{2}}

{{3}}

{{4}}

Footer:
Questions? Reply to this message

Buttons:
- URL: "Learn More" ({{5}})
```

**Variable Examples:**
- `{{1}}` = "Development"
- `{{2}}` = "We're excited to announce our new office location!"
- `{{3}}` = "Starting Feb 1st, we'll be at 123 Main St, Suite 500."
- `{{4}}` = "Office hours: 9 AM - 6 PM. See you there!"
- `{{5}}` = "https://company.com/office-move"

---

### Example 6: Shift Reminder (UTILITY)

**Template Name:** `shift_reminder`

**Category:** UTILITY

**Language:** en

**Components:**

```
Header: (None)

Body:
Hi {{1}}, this is a reminder:
Your shift starts on {{2}} at {{3}}.
Location: {{4}}
Role: {{5}}

Footer:
Reply CONFIRM to confirm or CANCEL if unavailable
```

**Variable Examples:**
- `{{1}}` = "Mike"
- `{{2}}` = "Monday, Jan 27"
- `{{3}}` = "9:00 AM"
- `{{4}}` = "Main Office"
- `{{5}}` = "Customer Support"

---

## Submitting Templates to Meta

### Step 1: Create Template in Dashboard

1. Go to **Templates** page
2. Click **"Create Template"**
3. Fill in all required fields:
   - **Name:** lowercase_with_underscores (e.g., `team_meeting_reminder`)
   - **Category:** Choose UTILITY, AUTHENTICATION, or MARKETING
   - **Language:** en (or your language code)
   - **Body:** Your message with variables
   - **Footer:** Optional
   - **Buttons:** Optional

### Step 2: Review Template

- Check all variable examples are provided
- Ensure text lengths are within limits
- Verify template name follows rules (lowercase, underscores only)

### Step 3: Submit to Meta

1. Click **"Submit to Meta"** button on your template
2. Status will change to **PENDING**
3. Wait for approval (usually minutes to hours for UTILITY templates)

### Step 4: Check Status

- **PENDING:** Under review
- **APPROVED:** Ready to use! ✅
- **REJECTED:** Check rejection reason and fix

### Step 5: Use Template

Once approved, you can:
- Use in broadcasts
- Send to contacts
- Schedule for later

---

## Best Practices

### ✅ DO's

1. **Use UTILITY category** for team messages (fastest approval)
2. **Keep messages clear and concise**
3. **Provide meaningful variable examples**
4. **Use footer for opt-out instructions** (if needed)
5. **Test template preview** before submitting
6. **Use descriptive template names** (e.g., `team_meeting_reminder`)

### ❌ DON'Ts

1. **Don't use promotional language** in UTILITY templates
2. **Don't exceed character limits**
3. **Don't use special characters** in template names
4. **Don't submit duplicate templates** (check existing first)
5. **Don't use emojis excessively** (1-2 max)
6. **Don't include URLs in body** (use URL buttons instead)

### Template Naming Rules

- ✅ Lowercase letters only
- ✅ Numbers allowed
- ✅ Underscores allowed
- ❌ No spaces
- ❌ No special characters
- ❌ No hyphens

**Examples:**
- ✅ `team_meeting_reminder`
- ✅ `task_assignment_v2`
- ✅ `daily_standup_2025`
- ❌ `Team Meeting Reminder`
- ❌ `task-assignment`
- ❌ `daily_standup!`

---

## Quick Reference

### Character Limits

| Component | Limit |
|-----------|-------|
| Header (TEXT) | 60 chars |
| Body | 1024 chars |
| Footer | 60 chars |
| Button Text | 25 chars |
| Template Name | 512 chars |

### Variable Rules

- Use `{{1}}`, `{{2}}`, `{{3}}`, etc. (sequential)
- Provide example for each variable
- Variables are replaced at send time
- Max variables: ~50 (but keep it reasonable)

### Approval Times

- **UTILITY:** Minutes to 2 hours
- **AUTHENTICATION:** Minutes to 1 hour
- **MARKETING:** 24-48 hours

---

## Next Steps

1. **Clean your database:**
   ```bash
   npm run cleanup
   ```

2. **Create your first template:**
   - Go to Templates page
   - Click "Create Template"
   - Use one of the examples above

3. **Submit for approval:**
   - Click "Submit to Meta"
   - Wait for approval
   - Start using once approved!

---

## Need Help?

- Check template status in dashboard
- Review rejection reasons if rejected
- Refer to Meta's documentation: https://developers.facebook.com/docs/whatsapp/business-management-api/message-templates

---

**Ready to create your team templates?** Start with the **Team Meeting Reminder** template - it's simple and gets approved quickly! 🚀
