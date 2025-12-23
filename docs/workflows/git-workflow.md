# Graph-Admin Git Workflow Guide

This document describes the git workflow and branching strategy for the graph-admin repository. Use this as a reference when performing git operations or helping developers work with this codebase.

## Overview

Graph-admin uses a **staging-based development workflow** with release branches for production deployments. The main branches are:
- **`staging`**: Main development branch where all features are developed and tested
- **`master`**: Production branch that only receives releases and hotfixes
- **`release/*`**: Release candidate branches created from staging
- **`hotfix/*`**: Critical production fixes that bypass staging
- **`feature/*`**: Optional feature branches (can work directly on staging)

## Branch Structure

```
staging (development)
  ├── Direct commits for features/fixes
  ├── feature/* branches (optional)
  │
  └── release/XXX (release candidate)
       ├── Version bump (package.json)
       ├── CHANGELOG.md update
       └── PR → master
            │
            master (production)
            │
            └── hotfix/* (critical fixes)
                 └── PR → master
```

## Development Workflow

### 1. Starting New Feature Development

**Option A: Work directly on staging (recommended for most features)**
```bash
git checkout staging
git pull origin staging
# Make your changes
git add .
git commit -m "feat: your feature description"
git push origin staging
```

**Option B: Create a feature branch (for larger features or when working with others)**
```bash
git checkout staging
git pull origin staging
git checkout -b feature/your-feature-name
# Make your changes
git add .
git commit -m "feat: your feature description"
git push origin feature/your-feature-name
# Later, merge to staging via PR or direct merge
```

### 2. Testing in Staging Environment

- Pushing to `staging` automatically triggers Bitbucket Pipelines
- Staging environment is auto-deployed to AWS S3 + CloudFront
- Test your changes in the staging environment before creating a release

### 3. Creating a Release

When features in staging are ready for production:

```bash
# 1. Ensure staging is up to date
git checkout staging
git pull origin staging

# 2. Create release branch from staging
git checkout -b release/your-release-name

# 3. Bump version in package.json (e.g., 1.28.0 → 1.29.0)
# Edit package.json and update the version field

# 4. Update CHANGELOG.md with release notes
# Add entries for new features, bug fixes, etc.

# 5. Commit the version bump and changelog
git add package.json package-lock.json CHANGELOG.md
git commit -m "chore(release): 1.29.0"

# 6. Push release branch
git push origin release/your-release-name

# 7. Create Pull Request: release/your-release-name → master
# Use Bitbucket UI or command line to create PR
```

### 4. Deploying to Production

1. **Create Pull Request**: `release/XXX` → `master`
2. **Review and approve** the PR
3. **Merge the PR** to master
4. **Tag the release** (if not done automatically):
   ```bash
   git checkout master
   git pull origin master
   git tag v1.29.0
   git push origin v1.29.0
   ```
5. **Automatic deployment**: Bitbucket Pipelines automatically deploys `master` to production (S3 + CloudFront)

### 5. Hotfixes (Critical Production Fixes)

For urgent production issues that can't wait for the normal release cycle:

```bash
# 1. Create hotfix branch from master
git checkout master
git pull origin master
git checkout -b hotfix/issue-description

# 2. Make the fix
# Edit files, fix the issue

# 3. Commit the fix
git add .
git commit -m "fix: description of the fix"
git push origin hotfix/issue-description

# 4. Create Pull Request: hotfix/XXX → master
# Merge immediately after review

# 5. After merging to master, also merge to staging to keep it in sync
git checkout staging
git pull origin staging
git merge master
git push origin staging
```

### 6. Syncing Staging with Master

Periodically (especially after hotfixes or releases), sync staging with master:

```bash
# 1. Ensure you're on staging and it's up to date
git checkout staging
git pull origin staging

# 2. Merge master into staging
git merge master

# 3. Resolve any conflicts if they occur
# (Usually there won't be conflicts since master only gets releases)

# 4. Push updated staging
git push origin staging
```

## Common Operations

### Checking Branch Divergence

To see how much branches have diverged:

```bash
# Compare staging and master
git fetch origin
git rev-list --left-right --count origin/master...origin/staging

# See commits in staging but not in master
git log --oneline origin/master..origin/staging

# See commits in master but not in staging
git log --oneline origin/staging..origin/master

# See file differences
git diff --stat origin/master...origin/staging
```

### Checking Current State

```bash
# See all branches and their tracking status
git branch -vv

# See current branch status
git status

# See recent commits across branches
git log --oneline --graph --all --decorate -20
```

### Viewing Release History

```bash
# List all version tags
git tag --sort=-creatordate

# See release commits
git log --oneline --grep="chore(release)"

# See merge commits (releases and hotfixes)
git log --oneline --merges --grep="pull request"
```

## Important Rules

1. **Never commit directly to master** - Master only receives merges via PRs
2. **Always test in staging first** - Staging is auto-deployed for testing
3. **Version bumps happen in release branches** - Not in staging or master directly
4. **Hotfixes go directly to master** - But should be merged back to staging afterward
5. **Keep staging and master aligned** - Periodically merge master → staging
6. **Use conventional commit messages** - `feat:`, `fix:`, `chore:`, etc.

## Deployment Configuration

- **Staging**: Auto-deploys on push to `staging` branch (Bitbucket Pipelines)
- **Production**: Auto-deploys on push to `master` branch (Bitbucket Pipelines)
- **Configuration**: See `bitbucket-pipelines.yml` for deployment details
- **Environments**: 
  - Staging: Uses staging AWS configuration
  - Production: Uses production AWS configuration (ACL: private)

## Troubleshooting

### Staging and Master Have Diverged

If staging and master have diverged significantly:

```bash
# 1. Check the divergence
git fetch origin
git log --oneline --graph origin/master origin/staging

# 2. Merge master into staging to align them
git checkout staging
git pull origin staging
git merge origin/master
# Resolve conflicts if any
git push origin staging
```

### Need to Update Staging with Latest Master

```bash
git checkout staging
git pull origin staging
git merge origin/master
git push origin staging
```

### Accidentally Committed to Master

```bash
# Create a branch from the commit
git checkout master
git checkout -b fix/backup-commit

# Reset master to previous state
git checkout master
git reset --hard origin/master

# Cherry-pick your commit to staging
git checkout staging
git cherry-pick <commit-hash>
```

## Version Numbering

- Follow semantic versioning: `MAJOR.MINOR.PATCH` (e.g., 1.29.0)
- Version is updated in `package.json` and `package-lock.json`
- Version tags are created as `v1.29.0` format
- CHANGELOG.md documents all changes per version

## Commit Message Conventions

Use conventional commit format:
- `feat: add new feature`
- `fix: fix bug description`
- `chore: maintenance task`
- `docs: documentation update`
- `refactor: code refactoring`
- `test: add or update tests`

## Agent Instructions

When helping with git operations for graph-admin:

1. **Always check current branch state** before making changes
2. **Verify branch divergence** if merging branches
3. **Confirm deployment targets** - staging vs production
4. **Follow the workflow** - don't skip steps or merge directly to master
5. **Check for conflicts** before pushing merges
6. **Verify auto-deployment** will trigger correctly (staging/master branches)
7. **Update version numbers** only in release branches
8. **Sync staging after hotfixes** to keep branches aligned

## Quick Reference

| Task | Command |
|------|---------|
| Start new feature | `git checkout staging && git pull origin staging` |
| Create release branch | `git checkout -b release/name` |
| Create hotfix | `git checkout master && git checkout -b hotfix/name` |
| Sync staging with master | `git checkout staging && git merge master` |
| Check divergence | `git rev-list --left-right --count origin/master...origin/staging` |
| View recent releases | `git log --oneline --grep="chore(release)"` |
| List all tags | `git tag --sort=-creatordate` |

---

**Last Updated**: Based on analysis of repository history as of 2025
**Repository**: graph-admin (Bitbucket: neonmango/graph-admin)

