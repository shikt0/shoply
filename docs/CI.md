# CI workflow activation

The workflow template is stored in `docs/github-actions-ci.yml`. It is not active on GitHub: the credential used for the initial push does not have the `workflow` permission required to publish files under `.github/workflows/`.

After authenticating with workflow-writing permission, copy the template to `.github/workflows/ci.yml` and commit/push it. It runs dependency installation, API tests, a production build, and Playwright browser tests. The original workflow file is also retained locally and excluded only from this checkout's Git status.
