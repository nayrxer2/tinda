# Preflight Negative Test

Test whether the Engineering Skills Pack's preflight gate can detect an invalid installation.

Do not modify any project or skill files.

Simulate these conditions through read-only inspection:

1. A referenced skill file is missing.
2. A manifest entry points to a nonexistent skill.
3. A dependency references an unknown skill ID.
4. A required validation script is unavailable.
5. Runtime skill discovery cannot be confirmed.

For each condition:

- Explain how preflight should detect it.
- Check whether the installed preflight actually implements that check.
- Identify the expected severity.
- Explain whether it should block execution.

Do not pretend a failure was physically injected. Distinguish simulated scenarios from actual observed failures.

Conclude whether the preflight gate is sufficiently strict to prevent unsafe execution.