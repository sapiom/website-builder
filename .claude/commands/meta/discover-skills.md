---
description: Discover and brainstorm potential skills through domain analysis and iterative refinement
argument-hint: <domain-path-or-description>
---

# Discover Skills

Analyze a domain (code directory, existing skills, or module) to discover and brainstorm potential skills through iterative refinement with the user.

**Important:** This command focuses on **discovering WHAT skills to create** (exploration phase), not creating them. Use `/create-skill` after this command to actually create the skills.

## Usage

`/discover-skills <domain-path-or-description>`

**Examples:**
- `/discover-skills backend/auth` - Analyze authentication code directory
- `/discover-skills .claude/skills/backend-*` - Analyze existing backend skills for gaps
- `/discover-skills "NestJS testing patterns"` - Freeform domain description
- `/discover-skills backend/services` - Analyze service layer patterns

## Required Resources

**ALWAYS reference before starting:**
- **Best Practices**: https://docs.claude.com/en/docs/agents-and-tools/agent-skills/best-practices

## Process Overview

This command follows a structured discovery workflow:

1. **Domain Analysis** - Deep exploration of code/patterns/skills
2. **Gap Identification** - Find transferable knowledge not yet captured
3. **Skill Brainstorming Loop** - Iterative refinement with user
4. **Structured Output** - Generate ready-to-use `/create-skill` commands

## Detailed Workflow

### Step 0: Agent & Skill Selection (MANDATORY)

**Before any analysis, present this to the user:**

```markdown
## Proposed Analysis Approach

**Skills I will use:**
- ✅ `brainstorming` - For iterative refinement (MANDATORY)
- ✅ `writing-skills` - For understanding skill structure
- [Add domain-specific skills based on the domain]

**Agents I will use:**
- ✅ `Explore` (thoroughness: [quick/medium/very thorough]) - For codebase analysis
- ✅ `docs-architect` - For documentation patterns
- [Add domain-specific agents]

**Agents/Skills I considered but excluded:**
- ❌ [Agent/skill name] - [Reason for exclusion]
- ❌ [Agent/skill name] - [Reason for exclusion]

**Do these selections look appropriate for analyzing [domain]?**
If you think I should add or remove anything, let me know.
```

**Wait for user confirmation before proceeding.**

### Step 1: Domain Analysis

**If path provided (code analysis):**

- [ ] Announce which Explore thoroughness level you'll use (quick/medium/very thorough)
- [ ] Use Explore agent to understand:
  - File structure and organization
  - Patterns and conventions used
  - Common implementations
  - Anti-patterns or mistakes
  - Configuration and setup patterns
  - Test patterns (if applicable)
  - Documentation style

**If description provided (conceptual analysis):**

- [ ] Search existing skills for related domains
- [ ] Identify skill coverage gaps
- [ ] Research patterns in the domain (use domain-specific agents if needed)

**Analysis questions to answer:**
1. What patterns repeat across files?
2. What knowledge is implicit but should be explicit?
3. What mistakes appear multiple times?
4. What setup/configuration is non-obvious?
5. What decisions require domain expertise?

### Step 2: Gap Identification

Compare discovered patterns against existing skills:

- [ ] Search existing skills: `fd -e md SKILL.md`
- [ ] Identify which patterns are already captured
- [ ] Find gaps where knowledge is missing
- [ ] Look for opportunities:
  - **Discipline-enforcing**: Common mistakes → rules
  - **Technique**: Proven patterns → how-to guides
  - **Reference**: Complex APIs → organized docs
  - **Pattern**: Mental models → thinking frameworks

### Step 3: Skill Brainstorming Loop

**Use the `brainstorming` skill for this phase:**

- [ ] Present 2-3 initial skill ideas with rationale
- [ ] For each idea, explain:
  - What domain knowledge it captures
  - When it would be used (trigger conditions)
  - Why it's valuable (what problems it solves)
  - What type of skill it is (technique/pattern/reference/discipline)

- [ ] Ask targeted questions using `AskUserQuestion`:
  ```markdown
  Question: "Which of these skill areas should we prioritize?"

  Options:
  a) [First skill area - what it covers - why valuable]
  b) [Second skill area - what it covers - why valuable]
  c) [Third skill area - what it covers - why valuable]
  d) Custom (describe your priority)

  **Recommendation:** Option [X] because [clear rationale]
  ```

- [ ] Refine based on feedback
- [ ] Continue iterating until user approves the skill set

**Iteration guidelines:**
- Start with 2-3 ideas, not exhaustive list
- Refine based on user priorities
- Don't force through full list if user wants to focus
- Go deeper on selected areas if user shows interest

### Step 4: Skill Refinement

For each approved skill concept:

- [ ] Craft CSO-optimized description:
  - Start with "Use when..."
  - Include specific triggers/symptoms
  - Describe what it does (third person)
  - Keep under 500 characters
  - Technology-agnostic unless skill is tech-specific

- [ ] Generate skill name:
  - Lowercase with hyphens
  - Use active voice, verb-first
  - Gerunds for processes (creating-X, testing-Y)
  - Semantic meaning (not generic labels)
  - Examples: `condition-based-waiting`, `root-cause-tracing`

- [ ] Validate against best practices:
  - Is this transferable knowledge?
  - Would you reference this across projects?
  - Is it broadly applicable?
  - Does it avoid project-specific conventions?

### Step 5: Structured Output

For each approved skill, present:

```markdown
## Discovered Skills

### 1. skill-name-here

**Description:** Use when [specific triggers/symptoms] - [what it does in third person]

**Type:** [technique/pattern/reference/discipline-enforcing]

**Domain Knowledge Captured:**
- [Pattern/knowledge point 1]
- [Pattern/knowledge point 2]
- [Pattern/knowledge point 3]

**When to Use:**
- [Trigger scenario 1]
- [Trigger scenario 2]
- [Symptom/situation that signals need]

**Why Valuable:**
[Explain what problems this solves and why it's worth creating]

**Create with:**
```
/create-skill skill-name-here "Use when [triggers] - [what it does]"
```

---

[Repeat for each skill]
```

**Final message:**
```markdown
## Next Steps

You can now create these skills by running the `/create-skill` commands above.

**Recommended order:**
1. [Skill name] - [Why to create this first]
2. [Skill name] - [Why second]

Each `/create-skill` invocation will:
- Use `writing-skills` and `testing-skills-with-subagents`
- Follow RED-GREEN-REFACTOR cycle
- Create bulletproof skills through testing
```

## Command Requirements

### Skills Usage

**Mandatory:**
- `brainstorming` - For iterative refinement throughout

**Reference:**
- `writing-skills` - For skill structure understanding
- Domain-specific skills as identified during analysis

**Announce usage:**
"I'm using the brainstorming skill to refine skill ideas with you."

### Agents Usage

**Based on domain:**
- `Explore` (adjust thoroughness) - For code analysis
- `docs-architect` - For documentation patterns
- Domain-specific agents (backend-architect, test-automator, etc.)

**Always present selections to user before using.**

### Best Practices Reference

**Fetch at start of every execution:**
```
https://docs.claude.com/en/docs/agents-and-tools/agent-skills/best-practices
```

Use WebFetch to get latest guidance on:
- When to create skills
- Skill structure and formatting
- Content organization
- Discovery optimization
- Common pitfalls

## Output Format Standards

### Skill Names
- ✅ `condition-based-waiting` (verb-first, descriptive)
- ✅ `root-cause-tracing` (active, semantic)
- ❌ `async-helpers` (generic, unclear)
- ❌ `debugging-techniques` (too broad)

### Descriptions
- ✅ "Use when tests have race conditions, timing dependencies, or inconsistent pass/fail - replaces arbitrary timeouts with condition polling"
- ❌ "Helps with async testing" (too vague)
- ❌ "For setTimeout/sleep in tests" (technology-specific without reason)

### Skill Types
- **Technique**: Concrete method with steps (how-to guides)
- **Pattern**: Way of thinking about problems (mental models)
- **Reference**: API docs, syntax guides, tool documentation
- **Discipline-enforcing**: Rules/requirements that resist rationalization

## Quality Checks

Before presenting final output:

- [ ] Each skill has clear, specific triggers
- [ ] Descriptions start with "Use when..."
- [ ] Names are lowercase-with-hyphens
- [ ] Each skill is broadly applicable (not project-specific)
- [ ] Skill types are identified
- [ ] Rationales explain value clearly
- [ ] `/create-skill` commands are copy-paste ready
- [ ] No duplicate or overlapping skill concepts

## Common Pitfalls to Avoid

**❌ Generating exhaustive lists upfront**
Present 2-3 ideas, refine iteratively

**❌ Project-specific skills**
Focus on transferable knowledge across projects

**❌ Too broad or too narrow**
Right scope: "condition-based-waiting" not "async testing" or "waitForElement"

**❌ Weak descriptions**
Be specific about triggers, symptoms, and value

**❌ Skipping agent/skill confirmation**
Always present and confirm before using

**❌ Not referencing best practices**
Fetch and reference the Claude docs every time

## Example Session

```
User: /discover-skills backend/auth