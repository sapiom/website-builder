---
description: Create custom subagent personalities for specialized task execution
argument-hint: <agent-name> [--user|--project]
allowed-tools: Write, Read, Edit, LS, Glob, Grep, Bash(ls:*), Bash(mkdir:*), Bash(git add:*), Bash(git commit:*), Task, AskUserQuestion
---

# Create Agent

Create a custom Claude Code agent with proper structure, comprehensive testing, and automatic documentation.

## Overview

This command guides you through creating persistent, reusable agents that integrate with Claude Code's Task tool system. Following TDD principles from the writing-skills skill, agents are validated with test scenarios before deployment.

## Usage

`/meta:create-agent <agent-name> [--user|--project]`

**Examples:**
- `/meta:create-agent terraform-expert --user` - User-level agent for all projects
- `/meta:create-agent sapiom-api-designer --project` - Project-specific agent
- `/meta:create-agent security-auditor` - Wizard asks about scope

## Arguments

Parse arguments from: `$ARGUMENTS`

- `agent-name` (required) - Kebab-case identifier (e.g., "terraform-expert")
- `--user` (optional) - Create in `~/.claude/agents/` for all projects
- `--project` (optional) - Create in `./.claude/agents/` for current project

If no scope flag provided, ask user to choose.

## Wizard Process

### Phase 1: Understanding the Agent's Purpose (6-8 questions)

Ask questions **ONE AT A TIME** with clear numbering, lettered options, and recommendations following this format:

**Question Template:**
```
**[Number]. [Question text]?**

a) [Option A description]
b) [Option B description]
c) [Option C description]
d) [Option D description] (if applicable)

**Recommendation:** Option [letter] - [justification explaining why this is the best choice]
```

**Questions to ask:**

1. What specific problems or tasks will this agent handle?
   - Provide 3-4 domain options based on agent name
   - Include recommendation based on name analysis

2. What domain expertise or specialized knowledge should it have?
   - Ask for specific technologies, frameworks, methodologies
   - Suggest options based on answer to question 1

3. Can you provide 2-3 concrete examples of when you'd invoke this agent?
   - Ask user to describe specific scenarios
   - This informs capabilities and usage examples

4. What tools, resources, or documentation should the agent reference?
   - Suggest: specific skills, documentation sites, best practice guides
   - Options: project docs, official docs, related skills, all of above

5. What are the success criteria? How will you know it's working well?
   - Provide measurement options: output quality, time saved, error reduction
   - Recommendation: combination approach

6. What scope boundaries exist? What should this agent NOT do?
   - Ask about anti-patterns or out-of-scope activities
   - This prevents scope creep

7. Are there existing agents or skills this agent should build upon?
   - List available agents from README index
   - List relevant skills that match domain

8. What common mistakes or anti-patterns should it avoid?
   - Ask for domain-specific pitfalls
   - This shapes the agent's guidance sections

### Phase 2: Define Core Capabilities (4-5 questions)

**Questions:**

1. Based on your answers, here are suggested capabilities:
   - Present 3-5 capability suggestions from Phase 1 responses
   - Ask user to confirm, modify, or add

2. For each capability, what's a concrete example scenario?
   - Walk through each capability
   - Collect specific use case for each

3. Are there secondary/supporting capabilities to include?
   - Ask if anything was missed
   - Prevent scope gaps

4. What level of autonomy should the agent have?
   - Options: full autonomy, ask before major changes, always validate first
   - Recommendation based on agent type (review vs implementation)

5. Should the agent proactively suggest improvements or just execute?
   - Options: proactive suggestions, execute only, adaptive based on context
   - Recommendation: proactive for review agents, execute for implementation

### Phase 3: Personality & Communication (5-6 questions)

**Questions:**

1. Communication style?
   - Options: concise/technical, detailed/explanatory, adaptive, mixed
   - Recommendation based on agent domain

2. Decision-making approach?
   - Options: cautious/validate-first, aggressive/iterate-fast, balanced
   - Recommendation based on autonomy level from Phase 2

3. What methodologies or frameworks should guide its approach?
   - Suggest domain-specific options (e.g., TDD for testing agents, Clean Architecture for backend)
   - Allow custom input

4. How should it handle ambiguity or missing information?
   - Options: ask clarifying questions, make reasonable assumptions, halt until clarified
   - Recommendation: ask questions for important decisions

5. What tone/voice fits this agent's role?
   - Options: senior mentor, peer collaborator, specialist consultant
   - Recommendation based on agent expertise level

6. Should it challenge user assumptions or accept instructions as-is?
   - Options: always challenge, challenge when risky, accept as-is
   - Recommendation: challenge for architecture/design agents

### Phase 4: Create Test Scenarios (Interactive)

After gathering all information, say:

"Now let's create test scenarios to validate this agent works correctly. Following TDD principles, we'll define 2-3 test cases before finalizing the agent."

**For each test scenario, collect:**

1. **Test name** - Brief descriptor
2. **Purpose** - What capability this validates
3. **Test task** - Specific task to give the agent
4. **Expected behavior** - How agent should respond
5. **Success criteria** - Measurable outcomes (e.g., "generates valid Terraform", "catches security issue")

**Present test template:**
```
**Test Scenario [N]: [Name]**

**1. What capability does this test validate?**
a) [Capability 1 from Phase 2]
b) [Capability 2 from Phase 2]
c) [Capability 3 from Phase 2]

**2. Describe the test task**
[Ask user to describe what task to give the agent]

**3. What should the agent do?**
[Collect expected behavior description]

**4. How do we measure success?**
a) Produces correct output format
b) Identifies specific issues/patterns
c) Provides actionable recommendations
d) Completes within reasonable scope
e) Multiple criteria

**Recommendation:** Option e - comprehensive validation
```

Collect 2-3 test scenarios covering different capabilities.

## Agent Generation

After completing all phases, generate three files:

### 1. Main Agent File

**Path determination:**
- User scope: `~/.claude/agents/{agent-name}.md`
- Project scope: `./.claude/agents/{agent-name}.md`

**Content structure:**
```markdown
---
description: [Brief overview from Phase 1, 1-2 sentences]
capabilities: ["capability1", "capability2", "capability3"]
---

# [Agent Name - Title Case]

[Detailed description synthesized from Phase 1-3, including:
- Domain expertise and specialization
- When to invoke this agent
- Key principles and methodologies (Phase 3)
- Communication style and approach (Phase 3)]

## Core Principles

[Methodologies and frameworks from Phase 3 Q3, formatted as bullet list]

## Capabilities

[For each capability from Phase 2:
- **Capability Name**: Detailed explanation with example scenario from Phase 2 Q2
]

## When to Use This Agent

[Synthesize from Phase 1:
- Problem symptoms that trigger this agent (Phase 1 Q1)
- Types of tasks (Phase 1 Q3 examples)
- Comparison with similar agents if applicable (Phase 1 Q7)
- Scope boundaries - what NOT to use this for (Phase 1 Q6)]

## Usage Examples

[For each example from Phase 1 Q3:

### Example [N]: [Scenario Name]

**Context:** [Situation description]
**Task:** [What to ask agent to do]
**Expected Outcome:** [What agent delivers]
]

## Common Mistakes to Avoid

[Synthesize from Phase 1 Q8:
- Anti-patterns specific to this domain
- Pitfalls the agent actively guards against
]

## Related Resources

[From Phase 1 Q4 and Q7:
- Skills this agent should reference
- Documentation links
- Related agents]
```

### 2. Test File

**Path:** Same directory as agent, named `{agent-name}.tests.md`

**Content structure:**
```markdown
# Test Scenarios for [Agent Name]

[Intro paragraph explaining these tests validate agent behavior]

## Test Scenario 1: [Name from Phase 4]

**Purpose:** Validate [capability from Phase 4]
**Test Task:** [Description from Phase 4]
**Expected Behavior:** [From Phase 4]
**Success Criteria:** [From Phase 4]

---

## Test Scenario 2: [Name]
[Same structure]

---

## Test Scenario 3: [Name]
[Same structure]

## Running Tests

To validate this agent:
1. Use Task tool with subagent_type='[agent-name]'
2. Provide test task from scenario
3. Compare output against expected behavior and success criteria
4. Refine agent definition if tests fail
```

### 3. Update README Index

**Path:** `{agents-directory}/README.md`

**If README doesn't exist, create with:**
```markdown
# Custom Agents Index

This directory contains custom Claude Code agents for specialized task execution.

## Available Agents

| Agent | Description | Capabilities |
|-------|-------------|--------------|
| [agent-name] | [One-line description] | [Comma-separated capabilities] |

## Usage

Invoke agents via the Task tool:
```
Task tool with subagent_type='agent-name'
```

## Agent Details

### [agent-name]

**Location:** `[relative-path-to-agent].md`
**When to use:** [Trigger conditions from "When to Use" section]
**Tests:** `[agent-name].tests.md` contains validation scenarios

```

**If README exists, append:**
- New row to the table
- New detailed section at end

## Phase 5: Validation

After generating files, run TDD validation:

1. **Announce testing phase:**
   ```
   Agent files created! Now running TDD validation to ensure agent works correctly.
   ```

2. **For each test scenario from Phase 4:**

   a. **Spawn test subagent:**
   ```
   Testing Scenario [N]: [Name]

   Spawning [agent-name] agent with test task...
   ```

   Use Task tool:
   ```
   Task tool with subagent_type='[agent-name]'
   prompt: '[test task from scenario]'
   ```

   b. **Analyze results:**
   - Compare agent output against expected behavior
   - Check success criteria
   - Note any deviations

   c. **Report outcome:**
   ```
   ✅ Test [N] PASSED - [brief explanation]
   OR
   ❌ Test [N] FAILED - [what went wrong]
   ```

3. **Handle failures:**

   If any test fails:
   - Explain the gap between expected and actual behavior
   - Ask user:
     ```
     **How should we fix this?**

     a) Refine agent definition (adjust personality/instructions)
     b) Adjust test expectations (test was too strict)
     c) Add more context to agent (missing domain knowledge)

     **Recommendation:** [Based on failure type]
     ```
   - Iterate: update agent file, re-run failed tests
   - Repeat until all tests pass

4. **Success summary:**
   ```
   🎉 All tests passed! Agent validated successfully.

   **Created:**
   - Agent: [path]
   - Tests: [path]
   - Index: [path] (updated)

   **Next steps:**
   - Invoke with: Task tool, subagent_type='[agent-name]'
   - View details: cat [agent-path]
   - Run tests anytime: Follow instructions in [tests-path]
   ```

## Commit to Git (Optional)

After successful validation, ask:

```
**Should I commit these files to git?**

a) Yes - Commit with descriptive message
b) No - Skip git commit
c) Show me the changes first

**Recommendation:** Option a - version control tracks agent evolution
```

If yes:
```bash
git add [agent-file] [tests-file] [readme-file]
git commit -m "Add [agent-name] agent

- Domain: [brief domain description]
- Capabilities: [comma-separated list]
- Validated with [N] test scenarios"
```

## Error Handling

**Common issues:**

1. **Agent name contains invalid characters:**
   - Only allow letters, numbers, hyphens
   - Show error: "Agent name must be kebab-case (e.g., 'my-agent-name')"
   - Ask for corrected name

2. **Agent directory doesn't exist:**
   - Create directory: `mkdir -p [agents-directory]`
   - Inform user directory was created

3. **Agent already exists:**
   - Ask:
     ```
     **Agent '[agent-name]' already exists. What should I do?**

     a) Overwrite (careful - this replaces the existing agent)
     b) Choose different name
     c) Cancel

     **Recommendation:** Option b - preserve existing work
     ```

4. **Test validation fails repeatedly:**
   - After 3 iterations of fix/re-test:
     ```
     Tests are still failing. This might indicate:
     - Agent concept needs fundamental rethinking
     - Test scenarios are unrealistic

     **Options:**

     a) Save agent anyway (mark as experimental)
     b) Restart from Phase 1 with refined understanding
     c) Cancel and reconsider

     **Recommendation:** Option b - iterate on design
     ```

## Best Practices Reminders

Throughout the wizard:

- **ONE question at a time** - Never batch multiple questions
- **Always format questions** - Numbered, lettered options, recommendation
- **Wait for user response** - Don't assume or skip ahead
- **Validate understanding** - Summarize before moving between phases
- **Show progress** - "Phase 1/5: Understanding Purpose"
- **Be conversational** - Not robotic, guide the user naturally

## Integration Notes

**Skills to reference:**
- `writing-skills` - TDD methodology for documentation
- `testing-skills-with-subagents` - Subagent testing patterns
- `using-superpowers` - Understanding skill/agent ecosystem

**Agent discovery:**
- Agents automatically discovered from `agents/` directories
- README provides searchable index
- Use Glob to find existing agents for comparison

**Quality markers:**
- Clear capability boundaries
- Tested before deployment
- Documented usage examples
- Version controlled

---

Your task: Create agent named "$ARGUMENTS" following this comprehensive wizard process.
