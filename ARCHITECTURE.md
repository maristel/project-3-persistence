# Engineering Manifesto: Module 3 — State Persistence Layer

## 🏗️ Architectural Overview
This architecture transitions the DecodeLabs microservice backend from volatile, transient in-memory storage arrays into a permanent, highly scalable relational persistence engine utilizing **PostgreSQL**. The application layers are split cleanly into decoupled modules enforcing single-responsibility principles.

```text
decodelabs-backend-api / project-3-persistence
├── config/
│   └── db.js          <-- PostgreSQL connection pooling bridge
├── database/
│   └── schema.sql     <-- Declarative database blueprints & relational keys
├── routes.js          <-- Asynchronous REST API endpoint business logic 
└── server.js          <-- Node.js native HTTP server lifecycle engine
```

---

## 🔒 The Four Pillars of Persistence

### 1. Pillar 1: The Blueprint (Data Modeling)
Data longevity is structurally defined inside `database/schema.sql` utilizing strict schemas. We enforce relational geometry and state integrity directly at the database engine level before application processing.
* **Primary Keys**: Autoincrementing `SERIAL PRIMARY KEY` constraints to ensure absolute row distinctness.
* **Relational Cardinality**: One-to-Many (`1:Many`) mapping bound between the `users` parent table and `orders` child table.
* **Referential Integrity**: Implemented using a foreign key constraint linking `orders.user_id` to `users.user_id` running an structural `ON DELETE CASCADE` rule.

### 2. Pillar 2: The Bridge (Connection Pooling)
Rather than spawning heavy, performance-degrading single connections for every HTTP transaction, `config/db.js` leverages a production-optimized reusable **Connection Pool** through the native `pg` driver wrapper.
* **Connection Lifecycle**: Max 20 concurrent connections allocation thresholds.
* **Idle Reclamation**: Automatic closing of stale connection sockets after a `30000ms` idle timeout threshold to prevent system memory leaks.

### 3. Pillar 3: The Action (CRUD Matrix)
Every inbound application state modification translates explicitly into isolated structural database requests:
* `POST /api/users` ➡️ `SQL INSERT INTO`
* `GET /api/users` ➡️ `SQL SELECT * FROM`
* `PUT /api/users/:id` ➡️ `SQL UPDATE`
* `DELETE /api/users/:id` ➡️ `SQL DELETE FROM`

### 4. Pillar 4: The Shield (Security & Constraints Verification)
The persistence layer operates on a zero-trust model, ensuring defensive verification across two primary threat surfaces:
* **SQL Injection Neutralization**: String-concatenation query models are entirely eliminated. All data interaction vectors leverage strict **parameterized arrays (`$1`, `$2`, `$3`)**, isolating untrusted user input payloads from the database engine runtime execution path.
* **Domain Checks**: Custom relational level constraints (`CHECK (age >= 18)`) successfully block out invalid, un-validated schema violations before entry.
