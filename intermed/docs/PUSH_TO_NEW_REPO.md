# Pushing INTERMED to its independent repository

Canonical destination: **`singingcloudproject/intermed` (private)**, fresh git
history, no Aurora `.git`, no fork.

## Blocker found 2026-12-24

Repo creation was attempted with the Arena GitHub connection and rejected:

- `gh repo create singingcloudproject/intermed --private` →
  `GraphQL: Resource not accessible by integration (createRepository)`
- `POST /user/repos` → `403 Resource not accessible by integration`

The connected Arena app installation
(`arena-ai-coding-agent`, all-repositories) grants `contents:write`,
`pull_requests:write`, `issues:write`, `actions:write`, `workflows:write`,
`checks:read`, `statuses:read`, `metadata:read` — but **no Administration
permission**, which repository creation requires. GitHub Apps also generally
cannot create user-owned repositories.

**To unblock (choose one — never paste a token into chat):**

1. Create an empty **private** repository named `intermed` under
   `singingcloudproject` (github.com → New repository), then ask the agent to
   push. The existing `contents:write` grant covers all repositories, so the
   push itself should work; or
2. Reconnect GitHub in Arena with an authorization that includes
   repository-creation (Administration) rights for `singingcloudproject`.

## Push procedure (run from a checkout containing `intermed/`)

Verified locally on 2026-12-24 up to the commit step; the push waits only on
the blocker above.

```bash
# 1. Confirm the destination really is the intended, empty repo (must be 404 before creation,
#    or an empty private `intermed` owned by singingcloudproject afterwards)
gh api repos/singingcloudproject/intermed --jq '{full_name, private, default_branch}'

# 2. Build a fresh-history copy whose root is the INTERMED tree (no parent .git)
rm -rf /tmp/intermed && mkdir -p /tmp/intermed
cp -R intermed/. /tmp/intermed/
cd /tmp/intermed
git init -b main
git add -A
git status            # must show NO .env, credentials, sessions, or patient data
git commit -m "INTERMED: Persian-first healthcare CRM prototype"

# 3. Verify the remote before pushing, then push the fresh history
git remote add origin https://github.com/singingcloudproject/intermed.git
git remote -v
git push -u origin main

# 4. Verify on GitHub (local commit alone is not proof)
gh api repos/singingcloudproject/intermed/commits/main --jq '.sha'
git rev-parse HEAD    # must match the API result
```

Do **not** merge the `intermed/` staging folder from the public
`singingcloudproject.github.io` branch into that site's `main` — the site repo
is public; INTERMED's canonical home is the private `intermed` repository.
