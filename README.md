# GrievanceLens AI
**"From repeated complaints to systemic solutions."**

GrievanceLens AI is a municipal grievance analytics, recurring complaint clustering, root-cause reasoning, and preventive intervention tracking platform. Instead of treating complaints as isolated tickets, it helps administrators identify systemic issues, separate observed evidence from hypotheses, prioritize preventive actions, and track before-and-after complaint trends.

---

## Key Features

### 1. Executive Intelligence Dashboard (`Overview`)
- **Dynamic KPI Cards:** Total complaints received, resolved complaints, recurring complaint clusters, open high/critical issues, and average resolution time (in hours).
- **Interactive Visualizations:**
  - Complaint volume over time vs. clustered recurring complaints.
  - Complaint distribution by category.
  - Department-wise complaint distribution and resolution counts.
  - Priority distribution.
- **Interactive Filters:** Filter KPIs and visualizations by date range, department, category, priority, and search query.
- **Critical Systemic Issues & Recommended Interventions:** Quick cards highlighting top recurring clusters and linked preventive actions.

### 2. Complaint Management & AI Intake (`Complaints`)
- **Full CRUD & Triage:** Search, filter, sort, inspect details, edit records, update workflow status inline, and delete complaints with confirmation.
- **Related Complaints & Cluster Links:** View related complaints and jump directly to the associated root-cause cluster.
- **Submit & Analyze Complaint Modal:** Validates input, saves to state/storage, finds similar existing complaints, infers category/priority/department, and generates a root-cause hypothesis.

### 3. Root-Cause Intelligence (`Root Cause Intelligence`)
- **Semantic & Operational Grouping:** Groups differently worded complaints describing the same underlying issue (for example, intermittent supply, short morning delivery windows, and low water pressure in Northcrest Zone 4).
- **Explainable Analysis:**
  - Clearly distinguishes **observed empirical evidence** from **root-cause hypotheses** and alternative possibilities.
  - Explains why unrelated tickets (such as storm drainage or separate service issues) are not merged.
  - Highlights evidence gaps and suggested field investigation steps.
- **Causal Chain View:** Visualizes `Complaint Records -> Recurring Pattern -> Likely Root Cause -> Preventive Action`.

### 4. Prevention Center (`Prevention Center`)
- **Intervention Lifecycle:** Manage preventive actions across `Proposed`, `Approved`, `In Progress`, and `Completed` statuses, or propose new actions from a cluster.
- **Before vs. After Comparison:** Visualizes weekly complaint averages before and after an intervention and lets teams save field outcome notes.
- **Causation Note:** Explicitly notes that before/after comparisons are descriptive and do not alone prove causation.

### 5. Reports, Export & Guided Walkthrough (`Reports`)
- **CSV Export:** Download the complaint dataset as a `.csv` file.
- **Print / Save PDF:** Format the executive summary for printing or saving as PDF.
- **5-Step Guided Walkthrough:** Step-by-step product tour accessible from the top bar.

---

## How to Run

### Single-File HTML Version (`index.html`)
1. Save the HTML code as `index.html`.
2. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, Safari). No build step or backend server is required.

### React + Vite Version (if using a React project)
1. Install dependencies:
   ```bash
   npm install

   
