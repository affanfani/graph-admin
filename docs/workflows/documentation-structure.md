# Documentation Structure Plan

## Overview
This document outlines the recommended structure and organization for documentation in the codebase, following enterprise best practices.

## Research Findings

Based on industry best practices and common patterns from major open-source projects:

1. **Centralized `docs/` folder**: Most projects use a dedicated `docs/` directory at the root
2. **Categorized subdirectories**: Organize by documentation type (features, architecture, guides, etc.)
3. **Version control integration**: All documentation lives in the repository alongside code
4. **Living documentation**: Documentation evolves with the codebase
5. **Clear naming conventions**: Consistent file naming for easy discovery

## Proposed Structure

```
graph-admin/
├── README.md                    # Project overview and quick start (keep at root)
├── CHANGELOG.md                 # Version history (keep at root)
├── docs/                        # All project documentation
│   ├── README.md               # Documentation index/navigation
│   ├── features/                # Feature documentation
│   │   ├── pending-orders-column/
│   │   │   └── IMPLEMENTATION_PLAN.md
│   │   └── README.md           # Feature documentation index
│   ├── architecture/            # Architecture decisions and designs
│   │   ├── adr/                 # Architecture Decision Records (ADRs)
│   │   │   ├── 0001-template.md
│   │   │   └── 0002-pending-orders-backend-approach.md
│   │   └── README.md
│   ├── guides/                 # How-to guides and tutorials
│   │   ├── development/
│   │   ├── deployment/
│   │   └── README.md
│   ├── api/                    # API documentation (if applicable)
│   │   └── README.md
│   └── workflows/              # Process documentation
│       ├── git-workflow.md
│       └── README.md
```

## Documentation Categories

### 1. Features (`docs/features/`)
**Purpose**: Document feature implementations, plans, and specifications

**Structure**: One folder per feature
```
docs/features/
├── feature-name/
│   ├── IMPLEMENTATION_PLAN.md    # Detailed implementation plan
│   ├── DESIGN.md                  # Design decisions (if complex)
│   └── TESTING.md                # Testing strategy (if needed)
└── README.md                      # Index of all features
```

**Naming Convention**: 
- Folder: kebab-case (e.g., `pending-orders-column`)
- Files: UPPER_SNAKE_CASE for plans (e.g., `IMPLEMENTATION_PLAN.md`)

**When to create**:
- New features requiring planning
- Major feature changes
- Complex implementations needing documentation

### 2. Architecture (`docs/architecture/`)
**Purpose**: Document architectural decisions, system design, and technical choices

**ADRs (Architecture Decision Records)**:
- Numbered format: `0001-decision-title.md`
- Template-based for consistency
- Record why decisions were made, not just what

**Structure**:
```
docs/architecture/
├── adr/
│   ├── 0001-template.md
│   ├── 0002-pending-orders-backend-approach.md
│   └── README.md
└── README.md
```

### 3. Guides (`docs/guides/`)
**Purpose**: How-to guides, tutorials, and operational documentation

**Structure**:
```
docs/guides/
├── development/
│   ├── setup.md
│   ├── coding-standards.md
│   └── testing.md
├── deployment/
│   ├── staging.md
│   └── production.md
└── README.md
```

### 4. Workflows (`docs/workflows/`)
**Purpose**: Process documentation, git workflows, code review processes

**Examples**:
- `git-workflow.md` (move from root)
- `code-review-process.md`
- `release-process.md`

## Migration Plan

### Phase 1: Create Structure
1. Create `docs/` folder structure
2. Create `docs/README.md` as navigation/index
3. Move existing documentation:
   - `GIT_WORKFLOW.md` → `docs/workflows/git-workflow.md`
   - `PENDING_ORDERS_COLUMN_PLAN.md` → `docs/features/pending-orders-column/IMPLEMENTATION_PLAN.md`

### Phase 2: Organize Existing Docs
Review root-level markdown files and categorize:
- Feature plans → `docs/features/`
- Architecture docs → `docs/architecture/`
- Setup/guides → `docs/guides/`
- Process docs → `docs/workflows/`

### Phase 3: Establish Templates
Create templates for:
- Feature implementation plans
- ADRs
- Guide documents

### Phase 4: Update References
- Update README.md to link to docs/
- Update any internal links
- Update CI/CD if documentation paths are referenced

## File Naming Conventions

### Feature Documentation
- **Folders**: kebab-case (`pending-orders-column`)
- **Plans**: `IMPLEMENTATION_PLAN.md`, `DESIGN.md`, `TESTING.md`
- **Descriptive**: Use clear, searchable names

### Architecture Documentation
- **ADRs**: `0001-short-description.md` (numbered, descriptive)
- **Design docs**: `DESIGN.md` or `SYSTEM_DESIGN.md`

### Guides
- **kebab-case**: `setup.md`, `deployment.md`, `coding-standards.md`

## Documentation Standards

### Required Sections for Feature Plans
1. **Overview**: What is being built
2. **Current State Analysis**: Existing implementation
3. **Requirements**: What needs to be done
4. **Implementation Plan**: Step-by-step approach
5. **Testing Considerations**: How to verify
6. **Files to Modify**: List of affected files

### ADR Template
1. **Status**: Proposed, Accepted, Deprecated
2. **Context**: What is the issue?
3. **Decision**: What decision was made?
4. **Consequences**: What are the implications?

## Benefits

1. **Organization**: Clear structure makes finding docs easier
2. **Scalability**: Easy to add new documentation as project grows
3. **Discoverability**: README files act as navigation
4. **Maintainability**: Related docs grouped together
5. **Professional**: Follows industry standards
6. **Version Control**: All docs tracked with code changes

## Anti-Patterns to Avoid

❌ **Don't**:
- Put documentation in root (except README.md, CHANGELOG.md)
- Mix documentation types in one folder
- Use inconsistent naming
- Create deep folder hierarchies (>3 levels)
- Duplicate documentation across locations

✅ **Do**:
- Keep docs/ organized by type
- Use consistent naming conventions
- Link from README.md to docs/
- Keep documentation close to code (in same repo)
- Update docs when code changes

## Next Steps

1. **Review and approve** this structure
2. **Create the folder structure** in graph-admin
3. **Migrate existing documentation** to new structure
4. **Create templates** for common document types
5. **Update README.md** with links to docs/
6. **Apply same structure** to other repos (graph-api, etc.) for consistency

## References

- [Documentation-Driven Development](https://www.atlassian.com/blog/it-teams/software-documentation-best-practices)
- [Architecture Decision Records](https://adr.github.io/)
- [GitHub Documentation Best Practices](https://docs.github.com/en/communities/documenting-your-project-with-wikis/about-wikis)
- Common patterns from: React, Angular, Vue, Kubernetes, and other major open-source projects

