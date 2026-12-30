# Scripts, builds, APIs and agents

1. **Reproduce** with one command or request that fails every time. Read the first error, since later ones are often fallout.
2. **Shrink it.** Cut input, steps and settings until everything left is needed for the failure.
3. **Find the change.** Compare with the last working version: code, packages, runtime, config, credentials, data.
4. **Look at real values** at the boundary between the good part and the bad part. Tag temporary logging so it can all be removed.
5. **Fix the source.** A retry, a default or a swallowed error is a fix only when the state it handles is allowed to happen.
6. **Prove it.** Run the original failing case, then add a test that fails without the fix. Look for the same fault elsewhere.

## Works here, fails there
Compare version, environment variables, file paths, permissions, time zone, network access and region.

## APIs
Separate no reply, refused (401 or 403), rate limited (429), bad request (400 or 422) and server fault (5xx). Log the request ID, with keys removed.

## AI agents and automations
Find the first bad step in the trace. Check what the agent actually received: instructions, tool descriptions, tool results and permissions. Run the same input several times, because one good run proves little.

If a repo has its own debugging skill or instructions, follow those.
