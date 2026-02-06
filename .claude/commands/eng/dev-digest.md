# Dev Digest

Generate and post a dev digest summarizing merged PRs to #dev channel.

## Context Refresh

Before starting, read these files to understand current state:
1. Most recent file in `eng/operations/digest-logs/` - Last digest date and PRs included
2. This tells you:
   - When the last digest was posted
   - Which PR numbers were already included (to avoid duplicates)

## Instructions

### 1. Determine Date Range

- Check the most recent digest log to find when the last digest was posted
- Calculate days since last digest (default to 2 days if no prior log, max 3 days)
- The date range should cover from the day after the last digest to today

### 2. Fetch Merged PRs

Use `gh` CLI to fetch merged PRs in the date range:

```bash
gh pr list --repo sapiom/Sapiom --state merged --search "merged:>=YYYY-MM-DD" --json number,title,author,mergedAt,body,url --limit 100
```

- Filter to only PRs merged within the date range
- Cross-reference against the last digest log to exclude already-covered PRs
- For each PR, read its body to understand the actual changes (not just title)

### 3. Consolidate by Topic

Group PRs by theme/topic rather than by author. Common categories:
- Infrastructure / DevOps
- Backend features
- Frontend features / UX
- API changes
- Bug fixes
- Observability / Monitoring
- Auth / Security

Aim for **~5 bullets maximum**. Combine related PRs into single bullets.

### 4. Write the Digest

Format:
```
*🚀 Dev Digest (Date Range)*

• *Topic 1:* Description of changes

• *Topic 2:* Description of changes

• *Topic 3:* Description of changes
```

Guidelines:
- Use Slack mrkdwn formatting (`*bold*` not **bold**)
- Be concise but specific - mention what shipped, not just that something changed
- Focus on impact/outcome, not implementation details
- Consolidate by topic, not by person (avoid "David shipped X")
- Skip release PRs unless they contain unique content

### 5. Post to #dev

Post the digest to #dev channel:
- Channel ID: `C09J3GAJADA`
- Use `mcp__slack__slack_post_message`

### 6. Create Digest Log

Write to `eng/operations/digest-logs/YYYY-MM-DD.md`:

```markdown
# Dev Digest Log - YYYY-MM-DD

## Summary
- **Date range:** {start} to {end}
- **PRs included:** {count}
- **Channel:** #dev (C09J3GAJADA)
- **Posted at:** {date}

## PRs Included

| PR | Title | Author |
|----|-------|--------|
| #{number} | {title} | {author} |

## Digest Posted

```
{exact text posted to Slack}
```

## Topics Covered

1. **Topic 1** - #{pr1}, #{pr2}
2. **Topic 2** - #{pr3}
...
```

### 7. Report Summary

Output a brief summary of what was posted.

## Notes

- If there are no new PRs since the last digest, report that and skip posting
- Release PRs (titled "Release ...") often duplicate other PRs - check their content
- PR bodies often have good summaries - use them to understand changes
- When in doubt about grouping, prefer fewer bullets with more content
