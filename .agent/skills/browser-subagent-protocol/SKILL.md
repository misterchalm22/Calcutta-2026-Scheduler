---
name: browser-subagent-protocol
description: Protocol for invoking browser subagents to prevent wasted effort when pages fail to load
---

# Browser Subagent Invocation Protocol

When invoking the `browser_subagent` tool, always structure tasks to fail fast when pages don't load properly. This prevents the subagent from wasting time examining the DOM or looking for interactive elements on broken pages.

## Task Structure Template

Always include these steps in order when writing browser subagent tasks:

### Step 1: Screenshot First (Required)

```
1. Take a screenshot of the current page immediately after navigating
2. Examine the screenshot to verify:
   - The page has rendered content (not blank/white)
   - No browser error pages (404, 500, connection refused)
   - No React/framework error overlays
   - No loading spinners stuck indefinitely
```

### Step 2: Check Console Errors (If Page Looks Broken)

```
If the page appears broken or shows errors:
3. Check the browser console for JavaScript errors
4. Capture the specific error messages
5. STOP and return immediately with:
   - Screenshot of the error state
   - Console error messages
   - Brief description of what went wrong
```

### Step 3: Proceed With Tests (Only If Page Loaded)

```
If the page loaded successfully:
6. Proceed with the actual test steps
7. [Your specific test instructions here]
```

## Example Task Template

When writing a browser_subagent task, use this structure:

```
CRITICAL: Before any interactions, you MUST verify the page loaded correctly.

STEP 1 - PAGE LOAD VERIFICATION:
Navigate to [URL] and immediately take a screenshot.

Examine the screenshot:
- If the page shows content with [expected elements], proceed to Step 2
- If the page is blank, shows errors, or seems broken:
  - Check the browser console for errors
  - Return immediately with the screenshot and any console errors
  - Do NOT attempt to interact with the page

STEP 2 - ACTUAL TESTS (only if Step 1 passed):
[Your actual test steps here]

Return a report of:
- Whether the page loaded successfully
- [Any specific information you need from the tests]
- Any errors encountered
```

## Common Page Load Failures to Watch For

The subagent should recognize and immediately report these conditions:

1. **Blank/White Page**: No content rendered at all
2. **Connection Refused**: Browser couldn't reach the server
3. **JavaScript Errors**: React error boundary, uncaught exceptions
4. **Build Errors**: Vite/Webpack overlay showing compilation failures
5. **404/500 Pages**: Server responding with error status codes
6. **Infinite Loading**: Spinners that never resolve
7. **Hydration Errors**: React SSR mismatch warnings

## Rationale

Browser subagents have limited resources and time. Spending cycles trying to:

- Find elements on a page that didn't render
- Click buttons that don't exist
- Read DOM content from a blank page

...is wasteful and produces confusing error reports. The "screenshot first" approach:

1. Quickly identifies page load failures
2. Provides visual evidence of the problem
3. Captures console errors for debugging
4. Allows the main agent to address the root cause
5. Saves browser subagent capacity for actual testing
