# GitHub Setup Guide

## Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `WhatsApp-Injaaz` (or your preferred name)
   - **Description**: "WhatsApp Business Dashboard for managing broadcasts, contacts, and messages"
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

## Step 2: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

### Option A: If you haven't pushed anything yet (Recommended)

```bash
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/WhatsApp-Injaaz.git

# Rename the default branch to main (if needed)
git branch -M main

# Push your code
git push -u origin main
```

### Option B: If you want to use SSH

```bash
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin git@github.com:YOUR_USERNAME/WhatsApp-Injaaz.git

# Push your code
git push -u origin main
```

## Step 3: Verify

1. Go to your GitHub repository page
2. You should see all your files there
3. Check that `.env` and `node_modules/` are NOT visible (they're in .gitignore)

## Future Updates

After making changes, use these commands:

```bash
# Check what files changed
git status

# Add all changes
git add .

# Commit with a message
git commit -m "Description of your changes"

# Push to GitHub
git push
```

## Important Notes

- **Never commit `.env` file** - It contains sensitive information
- **Never commit `node_modules/`** - It's too large and can be reinstalled
- Always write meaningful commit messages
- Push regularly to backup your work

## Troubleshooting

### If you get "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/WhatsApp-Injaaz.git
```

### If you get authentication errors
- Use GitHub Personal Access Token instead of password
- Or set up SSH keys for easier authentication

### If you want to change the remote URL
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/WhatsApp-Injaaz.git
```
