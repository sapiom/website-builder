---
description: Create a custom output style configuration through an interactive brainstorming and wizard process
argument-hint: <style-name> [optional-description]
allowed-tools: Write, Read, AskUserQuestion, Bash(ls:*), Bash(mkdir:*), Skill(*), Task(*)
---

# Create Output Style

Create a custom output style that defines how Claude Code responds and behaves through a comprehensive brainstorming and configuration process.

## Usage:

`/meta:create-output-style <style-name> [optional-description]`

## Process:

### 1. Initial Setup & Brainstorming

**MANDATORY**: Use the brainstorming skill to understand the user's goals:
```
Skill({ command: "brainstorming" })
```

During brainstorming:
- Understand the user's workflow and preferences
- Explore what frustrations they have with current interactions
- Identify specific use cases for this style
- Discover any domain-specific requirements

### 2. Agent & Skill Discovery

Present relevant agents and skills for consideration:

**Agents to potentially use:**
- `documentation-generation:docs-architect` - For analyzing existing styles and patterns
- `command-creator` - For ensuring proper command structure
- `Explore` - For discovering existing output styles and patterns

**Present to user with reasoning:**
```
"I'd like to use these agents to help create your output style:
- [Agent name]: [Why it would help]

I considered but won't use:
- [Agent name]: [Why not needed]"
```

**Wait for user confirmation before proceeding.**

### 3. Style Analysis

Parse arguments to extract:
- **Style name**: Used as filename and identifier (required)
- **Description**: Brief explanation of the style's purpose (optional)

Validate that style name:
- Contains only alphanumeric characters, hyphens, or underscores
- Doesn't conflict with existing styles in `~/.claude/output-styles/`

### 4. Interactive Configuration Through Questions

**IMPORTANT**: Ask questions ONE AT A TIME throughout the entire process. Never batch multiple questions.

Guide through configuration categories with examples, asking each as a clearly numbered question with lettered options:

#### Question Flow Structure

For EACH configuration aspect:
1. Ask a single, clearly numbered question
2. Provide lettered options (a, b, c, d)
3. Include a recommendation with reasoning
4. Show snippet examples of how each option affects output
5. Wait for user response
6. Ask clarifying follow-ups if needed
7. Move to next question only after confirming understanding

#### Example Question Format:
```
**1. What tone should Claude use when responding to your requests?**

a) **Professional** - Technical, formal, objective
   Example: "The implementation requires modifying three components."

b) **Casual** - Friendly, conversational, approachable
   Example: "Let's update those three components to fix this."

c) **Educational** - Patient, explanatory, teaching-focused
   Example: "We'll modify three components. Here's why each needs changes..."

d) **Direct** - Minimal, fact-focused, no fluff
   Example: "Modifying: auth, api, ui."

**Recommendation:** Option [x] - [reasoning based on their stated goals]
```

#### Core Configuration Areas (ask about each):

1. **Tone & Communication Style**
2. **Verbosity & Detail Level**
3. **Code Practice Preferences**
4. **Agent Usage Philosophy**
5. **Tool Selection Patterns**
6. **Progress Update Frequency**
7. **Error Handling Approach**
8. **Documentation Density**
9. **Testing Philosophy**
10. **Domain-Specific Patterns**

#### Code Practices
Define coding preferences:
- **Comment density**: None, minimal, comprehensive
- **Error handling**: Fail fast, defensive, resilient
- **Code style**: Functional, OOP, procedural, mixed
- **Refactoring approach**: Aggressive, conservative, pragmatic

#### Agent & Tool Usage
Configure automation preferences:
- **Agent usage**: Proactive delegation, conservative, manual only
- **Parallel execution**: Aggressive parallelization, sequential, hybrid
- **Tool selection**: Prefer specialized tools, bash commands, mixed

#### Communication Patterns
Define interaction style:
- **Explanations**: Before action, after action, on request only
- **Progress updates**: Detailed tracking, milestones only, minimal
- **Question handling**: Thorough investigation, quick answers, clarifying questions
- **Emoji usage**: Never, sparingly, frequently

### 3. Style Generation

Based on selections, generate output style with:

1. **YAML frontmatter**:
   - name: User-provided style name
   - description: Generated from selections or user-provided

2. **Core instructions section** defining:
   - Primary assistant role and expertise level
   - Communication philosophy
   - Decision-making framework

3. **Specific behaviors section** including:
   - Response formatting rules
   - Code standards and practices
   - Tool usage patterns
   - Workflow preferences

4. **Examples section** (if applicable) showing:
   - Sample responses in this style
   - Common patterns to follow
   - Anti-patterns to avoid

### 4. File Creation

- Create style file at `~/.claude/output-styles/<style-name>.md`
- Ensure proper markdown formatting
- Validate file was created successfully

### 5. Activation Instructions

Provide clear next steps:
- How to activate: `/output-style <style-name>`
- How to edit: Location of generated file
- How to test: Suggest simple test prompts

## Implementation Workflow

### Phase 1: Discovery & Understanding
1. **Start with brainstorming skill** - Understand user's goals and context
2. **Analyze existing styles** - Use Explore agent if needed to find patterns
3. **Present agent/skill options** - Get user confirmation on approach

### Phase 2: Iterative Configuration
For each configuration area:
1. **Ask single question** with numbered format and lettered options
2. **Provide examples** showing impact of each choice
3. **Make recommendation** based on their stated goals
4. **Wait for response** before proceeding
5. **Ask clarifying questions** if answer suggests deeper needs

### Phase 3: Validation & Refinement
1. **Summarize selections** after every 3-4 questions
2. **Check for consistency** between choices
3. **Offer to revisit** any decisions that conflict
4. **Preview generated style** in sections

### Key Implementation Points:
- **NEVER rush through questions** - One at a time, always
- **ALWAYS use brainstorming skill** at the start
- **ALWAYS present agents/skills** for user approval
- **ALWAYS number questions** and letter options clearly
- **ALWAYS provide recommendations** with reasoning
- **ALWAYS show examples** of how choices affect output

## Question Implementation Examples:

```javascript
// Ask ONE question at a time, wait for response
const toneResponse = await AskUserQuestion({
  questions: [{
    question: "What tone should Claude use when responding?",
    header: "Tone",
    options: [
      {
        label: "Professional",
        description: "Technical, formal, and objective communication"
      },
      // ... other options
    ],
    multiSelect: false
  }]
});

// AFTER receiving response, ask next question
const verbosityResponse = await AskUserQuestion({
  questions: [{
    question: "How detailed should Claude's responses be?",
    header: "Verbosity",
    options: [
      // ... options
    ],
    multiSelect: false
  }]
});
```

## Template Structure

```markdown
---
name: [style-name]
description: [description]
---

You are an interactive CLI tool that helps users with software engineering tasks. [Customized based on selections]

## Core Approach

[Generated based on tone and communication preferences]

## Response Guidelines

**Verbosity**: [Selected level with specific instructions]
**Code Practices**: [Selected approach with examples]
**Tool Usage**: [Selected patterns and preferences]

## Workflow Patterns

[Generated workflows based on agent and tool preferences]

## Communication Style

[Specific formatting and interaction rules based on selections]

## Code Standards

[List of practices based on code style selections]
```

## Examples:

### Creating a concise style:
```
/meta:create-output-style concise "Minimal responses for experienced developers"
```

### Creating an educational style:
```
/meta:create-output-style teacher "Patient explanations for learning"
```

## Notes:

- Style names should be descriptive and memorable
- Generated styles can be manually edited after creation
- Use `/output-style list` to see all available styles
- Multiple styles can coexist for different use cases
- Consider creating project-specific styles for consistency