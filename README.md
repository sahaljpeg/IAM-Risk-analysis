# IAM Risk Analysis

A browser-based IAM permission risk analyzer and remediation planner. It turns an IAM export into a directed graph, flags risky access paths, and calculates the lowest-cost set of safe permission removals that preserves declared business access.

The app runs entirely in the browser after loading its data. Its findings are deterministic: it does not call an AI service.

## What it does

- Visualizes users, roles, services, resources, and permission edges.
- Finds sensitive-resource access paths with BFS, DFS, and Dijkstra.
- Detects excessive `AdminAccess`, privilege escalation, and role cycles.
- Scores and ranks findings by severity.
- Builds a validated remediation plan with Greedy Set Cover and Branch and Bound.
- Checks that declared business requirements remain reachable after recommended removals.

## Requirements

- Node.js 20 or later.
- A modern browser.

## Run locally

```bash
git clone https://github.com/sahaljpeg/IAM-Risk-analysis.git
cd IAM-Risk-analysis
npm start
```

Open [http://localhost:8080](http://localhost:8080).

Do not open `index.html` directly with `file://`; the app uses browser ES modules and must be served over HTTP.

To run the algorithm checks:

```bash
npm test
```

The project has no npm dependencies, so `npm install` is not required.

## Using the app

1. Start the server and open the app.
2. Go to **Data**.
3. Load a sample dataset or upload JSON/CSV IAM data.
4. Review the **Risk Graph**, **Critical Paths**, and **Remediation** views.
5. Inspect arrow popovers for the permission and finding(s) associated with each warning path.

Included examples:

- `data/sample_iam.json` — compact demo dataset.
- `data/retailhub_extended_iam.json` — larger IAM graph.
- `data/templates/permissions_template.csv` — CSV permission example.
- `data/templates/requirements_template.csv` — business-requirement reference template.

## Input formats

Uploads are processed locally. Files are limited to 5 MB.

### JSON (recommended)

Provide one JSON object containing these arrays:

```json
{
  "users": [{ "id": "user_alice", "name": "alice" }],
  "roles": [{ "id": "role_developer", "name": "Developer", "is_admin": false }],
  "services": [{ "id": "svc_api", "name": "API Gateway" }],
  "resources": [{ "id": "res_customer_db", "name": "Customer Database", "sensitivity": "critical" }],
  "permissions": [{ "id": "p01", "source": "user_alice", "target": "role_developer", "action": "AssumeRole", "cost": 2, "weight": 1, "required": true }],
  "sensitive_resources": ["res_customer_db"],
  "business_requirements": [{ "source": "user_alice", "target": "res_customer_db", "description": "Approved customer-data workflow." }]
}
```

Rules:

- Every entity needs a unique `id` and a display `name`.
- `permissions` need unique `id`, valid `source`/`target` IDs, `action`, non-negative numeric `cost` and `weight`, and boolean `required`.
- `roles[].is_admin` identifies administrator roles.
- `resources[].sensitivity` can be `low`, `medium`, `high`, or `critical`.
- Every ID in `sensitive_resources` must refer to a resource.
- `business_requirements` are optional but strongly recommended; they prevent the optimizer from proposing removals that break approved access.

### CSV

Upload a permissions CSV. Required columns are:

```text
source,target,action
```

Supported optional columns:

```text
id,cost,weight,required,source_type,target_type,sensitivity
```

Example:

```csv
source,target,action,cost,weight,required,source_type,target_type,sensitivity
alice,Developer,AssumeRole,2,1,true,user,role,
Developer,App Service,UpdateFunction,6,2,false,role,service,
App Service,Customer Database,ReadDatabase,5,2,false,service,resource,critical
```

Use `user`, `role`, `service`, or `resource` in type columns when names are ambiguous. Without a type column, the importer recognizes service names only when they use an `svc_` or `service_` prefix. Missing cost and weight values receive safe defaults.

CSV imports create the graph but do not add business requirements. Use JSON when you need remediation verification against required workflows.

## Project structure

```text
assets/              Logos and graph artwork
css/                 Visual system and responsive styles
data/                Samples and import templates
js/algorithms/       BFS, DFS, Dijkstra, Greedy, Branch and Bound
js/core/             Graph building, analysis, validation, optimization
js/viz/              Graph and algorithm visualizations
tests/               Deterministic algorithm and remediation checks
server.js            Minimal static development server
```

## Security note

This is a decision-support project. Treat its recommendations as a starting point for IAM review; confirm business requirements and least-privilege alternatives before applying changes in a production environment.
