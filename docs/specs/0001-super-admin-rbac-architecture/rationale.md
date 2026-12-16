# 0001. Rationale: Super Admin Enterprise Authorization and RBAC Architecture

## Context

RealBiz Pro serves multiple business organizations (tenants), each running modules like CRM, Inventory, Accounts, and Projects. Currently, the Super Admin dashboard has separate pages for organizations, users, roles, features, and permissions, but the operational relationships between them require tighter governance. When an enterprise creates a custom role or assigns permissions, the relationship must be clear: does a permission belong to a feature, does a role belong to a single organization or across all organizations, and what happens when an organization is not subscribed to a specific module?

The reference system demonstrated that permissions must always bind to a specific feature, features must bind to a module, roles aggregate permissions, and users receive roles. However, copying legacy patterns directly would introduce redundant legacy tables and disjointed interfaces. The challenge is to unify these relationships into an enterprise grade data flow where the Super Admin can govern everything centrally while the Organization Admin interface remains stable and untouched.

## Options considered

### Option 1: Direct replication of legacy reference tables
Create separate tables mirroring the legacy system with duplicate POS and HRM permission endpoints.

**Pros**:
- Exactly matches the legacy system screens.

**Cons**:
- Duplicates existing models in RealBiz Pro.
- Introduces technical debt, inconsistent naming, and high maintenance overhead.
- Violates single source of truth principles for multi tenant organizations.

### Option 2: Unified relational enterprise governance (Recommended)
Consolidate relationships around the existing `sys_modules`, `sys_features`, `sys_permissions`, `sys_roles`, `sys_organizations`, and `sys_users` tables. Add an interactive matrix component in the Super Admin dashboard to manage feature permission bindings, organization entitlements, and user assignments, while keeping the Organization Admin dashboard decoupled.

**Pros**:
- Clean relational design using existing Sequelize models without schema bloat.
- Guarantees strict multi tenant data isolation.
- Organization Admin dashboard experiences zero downtime or breaking changes.
- Enterprise scale performance with indexed foreign keys and cached permission trees.

**Cons**:
- Requires updating the Super Admin role editor modal to present the grouped module and feature matrix.

## Consequences

**Positive**:
- Centralized, enterprise grade governance for multi tenant organizations.
- Zero breaking changes or risks to existing Organization Admin daily operations.
- Clean relational design eliminating redundant database tables.
- Fast permission resolution with high performance caching.
- Distinctive, premium user interface matching the Hermes design language.

**Negative & Tradeoffs**:
- Initial migration requires ensuring all legacy permission records are correctly linked to a parent feature ID.

**Risks & Mitigations**:
- *Risk*: A permission record with null `feature_id` could be omitted from the UI matrix.
- *Mitigation*: Create a database sanity migration script that assigns any orphaned permissions to a general system feature.
