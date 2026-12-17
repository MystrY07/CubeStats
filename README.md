# CubeStats

CubeStats is a 3×3 speedcubing timer and performance tracker built for my cloud application development CA.

[Continuous integration](https://github.com/MystrY07/CubeStats/actions/workflows/ci.yml) · [AWS deployment](https://github.com/MystrY07/CubeStats/actions/workflows/deploy.yml) · [Cleanup](https://github.com/MystrY07/CubeStats/actions/workflows/destroy.yml)

## Record a solve

1. Follow the generated 20-move practice scramble. Hold Space or press the timer until it turns green.
2. Release to start. Press Space or tap the timer to stop and save. Escape cancels a running attempt.
3. Use **Add solve** to enter a time manually or **Edit** to change the original time, penalty, scramble or notes. Deletion requires confirmation.

The timer uses a random-move practice scramble. It does not generate official competition scrambles.

## How statistics work

The dashboard displays the personal best and rolling averages over 5, 12 and 100 attempts. The chart plots the latest 50 attempts in chronological order. A +2 adds two seconds to the original time. A DNF (did not finish) leaves a gap in the chart.

The Python analytics module removes the fastest and slowest 5% of each rolling window, rounding the number removed from each end up. An Ao5 of 10, 12, 14, 16 and 18 seconds is 14.00 seconds. DNFs count among the slowest attempts. If they exceed the number discarded from that end, the average is DNF. An incomplete window returns null.

The API also returns the mean and population standard deviation of successful solves. Lower standard deviation indicates more consistent times.

## Run locally

Use Python 3.12, Node.js 24 and npm to match CI. Run the following in two Windows Command Prompt terminals, both starting in the repository root.

### FastAPI backend

```cmd
cd backend
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Open [API documentation](http://127.0.0.1:8000/docs). SQLAlchemy creates the SQLite tables on startup. The default database is `backend/cubestats.db` when launched from the backend folder. Set `DATABASE_URL` to override it.

### React frontend

```cmd
cd frontend
npm ci
npm run dev
```

Open [CubeStats](http://localhost:5173). The backend allows this origin for local development. The frontend defaults to `http://127.0.0.1:8000`. Set `VITE_API_URL` before building to change it.

## REST API

| Method | Local path | Behaviour |
| --- | --- | --- |
| POST | /solves | Create a solve and return its ID |
| GET | /solves | List solves, newest first |
| GET | /solves/{id} | Retrieve one solve |
| PUT | /solves/{id} | Replace editable fields |
| DELETE | /solves/{id} | Delete a solve and return HTTP 204 |
| GET | /stats | Calculate performance statistics |

Example POST or PUT body

```json
{
  "time": 14.32,
  "penalty": "+2",
  "scramble": "R U2 F' D L2",
  "notes": "Slow transition into F2L"
}
```

Enter the original time in seconds. The example displays as 16.32. Supported penalties are `None`, `+2` and `DNF`. Invalid inputs return 422 and missing records return 404. Include existing notes and scramble when updating to preserve them.

## Tests and builds

Run these commands from the respective folders after installing dependencies.

| Folder | Command | Coverage |
| --- | --- | --- |
| backend | `python -m pytest -v` | 22 analytics tests and 16 API integration tests |
| frontend | `npm test` | 5 scramble tests and 5 React dialog tests |
| frontend | `npm run lint` | ESLint checks |
| frontend | `npm run build` | Vite production build |

The API tests use isolated in-memory SQLite databases. React Testing Library and Vitest exercise the form with mocked API calls. The deployment smoke test checks the frontend root and the statistics response.

## AWS deployment

GitHub Actions runs backend tests and frontend checks on pushes and pull requests targeting main. CI can also be started manually. Provisioning is a separate manual workflow. A successful push does not update the running EC2 instance.

Terraform provisions one Ubuntu EC2 instance and security group in us-east-1. The startup script clones the public repository, installs dependencies and builds React using `VITE_API_URL=/api`. Nginx serves the frontend on port 80 and forwards requests under `/api/` to Uvicorn on localhost port 8000. The backend runs as the `cubestats` systemd service. SQLite data lives at `/var/lib/cubestats/cubestats.db`.

1. Start AWS Academy Learner Lab. Configure repository Actions secrets `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN` and a strong `TF_STATE_PASSWORD`. Refresh expired lab credentials. Keep the original state password securely.
2. For a fresh deployment, run **CubeStats Deployment** from main after CI passes. The workflow checks for an existing security group and stops if it finds one.
3. Check Terraform Apply and the smoke test. Open the public URL in the run summary. If startup fails after provisioning, inspect the existing instance before retrying.
4. Save the deployment run ID and download the encrypted `cubestats-terraform-state` artifact. The workflow requests 30 days of retention. Keep the backup outside Git. It contains infrastructure state, not solve records.

## Cleanup

**Terminating the instance can permanently erase its SQLite database.** Finish the demo and back up any data you want to keep first.

1. The cleanup workflow automatically retrieves the latest unexpired encrypted Terraform state artifact from the main branch. Users can preview infrastructure destruction before providing explicit confirmation to remove the deployed resources.
2. Verify the AWS account, instance ID and planned removal of exactly the CubeStats instance and its security group.
3. Only when ready to delete, run the workflow again with the same run ID and enter `DESTROY ` followed by the exact instance ID. Verify the result in EC2.

The workflow requires the original encrypted artifact to still be available in GitHub Actions. If it has expired or cleanup fails partway, inspect AWS and recover from the local encrypted backup before making further changes.

## Limitations and credits

The deployment is a shared demonstration over HTTP. Anyone with access can view, edit or delete all solves. Use sample data only. Production use would require HTTPS, authentication, per-user authorisation and durable database backups.

Terraform provisioning, EC2 startup and GitHub Actions workflows were adapted from the Cloud Application Development lab examples.

