# Engineering Skills Pack — Preflight Acceptance Test

You are testing the installed Engineering Skills Pack.

## Mandatory rules

1. Do not modify project files.
2. Do not start implementation.
3. Do not select specialist skills or delegate work until preflight is complete.
4. Run the `skillset-preflight` skill first.
5. Inspect the actual installed skill files and supporting materials. Do not assume the pack is valid merely because the skill exists.
6. Run available validation scripts where the environment supports them.
7. Distinguish verified results from assumptions and unavailable checks.
8. Do not claim that a platform successfully loaded a skill unless you have observable evidence.

## Test objectives

Verify:

- Whether `skillset-preflight` is discoverable and activated.
- Whether the orchestrator enforces preflight before routing.
- Whether all expected skills are present.
- Whether manifests and references are consistent.
- Whether dependency rules and routing evaluations are valid.
- Whether the installation matches the expected pack version.
- Whether platform-specific runtime discovery can actually be verified.

## Required output

Produce a report with:

### 1. Preflight activation
- PASS / FAIL
- Evidence that preflight ran first.

### 2. Pack integrity
- PASS / FAIL / NOT VERIFIED
- Missing files, duplicate skills, broken references, or inconsistencies.

### 3. Runtime compatibility
- PASS / FAIL / NOT VERIFIED
- Platform and evidence.

### 4. Routing readiness
- PASS / FAIL / NOT VERIFIED
- Whether the orchestrator can proceed safely.

### 5. Final decision

Choose exactly one:

- PASS — safe to proceed.
- PASS WITH LIMITATIONS — safe to proceed with explicit limitations.
- BLOCKED — do not proceed until critical issues are fixed.

List all findings with file paths or observable evidence.

Do not fix any problems during this test. Report them only.