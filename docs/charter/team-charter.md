# TEAM CHARTER
## University Hostel Booking System (BHMS)
### Software Evolution Project – Group 5

**Project Version:** 1.0.0  
**Institution:** University of Ghana, Legon  
**Course:** DCIT 321 – Software Evolution  
**Project Type:** Software Evolution and Modernisation

---

## 1. Purpose of the Team Charter

This Team Charter establishes the responsibilities, expectations, working agreements, and collaboration procedures for Group 5 working on the University Hostel Booking System (BHMS).

The document serves as a common reference for all team members to ensure effective collaboration, accountability, transparency, and consistency throughout the software evolution process.

All team members are expected to understand and adhere to the agreements outlined in this charter.

## 2. Project Purpose and Vision

The purpose of this project is to evolve an existing University Hostel Booking System by introducing new functionalities, improving its internal architecture, modernising selected components, and strengthening its reliability and maintainability.

The team aims to preserve existing system functionality while implementing controlled changes that improve the overall quality and long-term sustainability of the software.

The project will focus on:

- Introducing flexible installment payment arrangements.
- Improving payment management and tracking.
- Automating late payment penalty calculations.
- Implementing structured room change requests.
- Refactoring legacy code using modern programming techniques.
- Migrating a selected core module to TypeScript.
- Establishing automated regression testing.
- Improving software documentation and configuration management.

## 3. Team Composition and Assigned Responsibilities

Each team member has an assigned responsibility within the project. Members are expected to take ownership of their deliverables while collaborating with other members where necessary.

| Team Member | Assigned Role | Primary Responsibility |
|---|---|---|
| Epaphras Asiedu | Product Leader | Project coordination, API contracts, integration and release management. |
| Vanessa Van-Kpikpi | Configuration Manager | Repository governance, documentation templates and configuration management. |
| Jason Fritz Andoh | CI & Database Configuration Lead | Root package configuration, MongoDB connection and CI workflow. |
| Enock Nii Korley Tetteh | Modernisation Lead – Student Authentication | Student model, authentication APIs and JWT middleware. |
| Solomon Agyabeng | Modernisation Lead – Rooms & Booking | Room catalogue, booking functionality and baseline booking logic. |
| Franklin Nii Aryeetey | Quality & Debt Lead – Student UI | Student-facing React interface, linting and static analysis. |
| Nana Akosua Nimfah-Essuma | Quality & Debt Lead – Admin UI | Administration interface and receipt service integration. |
| Michelle Nana Abena Asantewaa Sarfo | Test Lead | Testing framework, server smoke tests and PR verification. |
| Erica Ama Abakah | v1.0.1 Bug Fix Lead | Reproduction and correction of identified baseline defects. |
| Aham Adomah Elienam Tsorblewu | Data & Documentation Lead | Database seed scripts, software requirements documentation and team documentation. |

## 4. Roles and Accountability

### 4.1 Product Leader
The Product Leader is responsible for:
- Coordinating project activities and deliverables.
- Defining and maintaining API contracts.
- Reviewing and coordinating Pull Request integration.
- Ensuring consistency across the different development components.
- Coordinating project releases and version tagging.

### 4.2 Configuration Manager
The Configuration Manager is responsible for:
- Maintaining repository organisation and governance.
- Preparing Pull Request and Change Request templates.
- Maintaining CONTRIBUTING.md and CHANGELOG.md.
- Supporting branch protection and version control procedures.
- Ensuring consistency in project configuration.

### 4.3 CI & Database Configuration Lead
Responsible for:
- Configuring the root package.json scripts.
- Establishing the MongoDB connection.
- Preparing the GitHub Actions CI workflow.
- Supporting automated linting and server startup checks.

### 4.4 Modernisation Leads
Responsible for:
- Developing and modernising assigned backend modules.
- Maintaining consistency with the agreed API contract.
- Implementing authentication, room and booking functionality.
- Supporting future refactoring and migration activities.

### 4.5 Quality & Debt Leads
Responsible for:
- Developing the student and administrative frontend interfaces.
- Establishing code quality and static analysis rules.
- Identifying and documenting technical debt.
- Monitoring frontend quality and maintainability.

### 4.6 Test Lead
Responsible for:
- Establishing the Jest and Supertest testing environment.
- Developing baseline server smoke tests.
- Verifying functionality and endpoints.
- Supporting Pull Request validation and regression testing.

### 4.7 v1.0.1 Bug Fix Lead
Responsible for:
- Reproducing identified baseline defects.
- Implementing approved corrective changes.
- Validating fixes through testing.
- Supporting the v1.0.1 patch release.

### 4.8 Data & Documentation Lead
Responsible for:
- Preparing database seed scripts.
- Maintaining software requirements documentation.
- Supporting the development and maintenance of the Team Charter.
- Ensuring project documentation remains organised and updated.

## 5. Communication and Collaboration

All members are expected to maintain effective communication throughout the project.

The following principles will guide team collaboration:

- Members should communicate progress on assigned tasks.
- Challenges and technical difficulties should be reported promptly.
- Changes affecting another member's work must be communicated before implementation.
- Team members should provide assistance where responsibilities overlap.
- Important technical decisions should be documented for future reference.
- Members should maintain professional and respectful communication.

## 6. Development Workflow and Version Control

The team will use Git and GitHub to manage source code, track changes and coordinate development.

The project adopts a Trunk-Based Development approach using feature branches.

The agreed branches include:

| Branch | Purpose |
|---|---|
| main | Production-ready and approved code. |
| develop | Integration of approved development changes. |
| feat/ | New feature development. |
| fix/ | Corrective changes and bug fixes. |
| refactor/ | Code refactoring activities. |

### Development Guidelines

1. Members should work on their assigned branches.
2. Changes should be committed using Conventional Commits.
3. All proposed changes must be submitted through Pull Requests.
4. Pull Requests must be reviewed before merging.
5. Members should avoid directly modifying another member's assigned module without coordination.
6. Approved changes should be integrated without introducing unnecessary regressions.

## 7. API and Configuration Standards

The team recognises the importance of consistency between frontend and backend development.

The following agreements apply:

- The API contract is the central reference for endpoint definitions.
- JSON property names must remain consistent across frontend and backend implementations.
- API endpoint paths must not be changed independently.
- Changes to API structures must be communicated and agreed upon.
- Environment variables must be documented using `.env.example` files.
- Actual `.env` files and sensitive credentials must never be committed to GitHub.

All members working on the frontend and backend are expected to follow these standards.

## 8. Change Management

All proposed modifications must follow the project's change management procedures.

Change Requests should document:

- The reason for the proposed modification.
- The affected subsystem.
- The scope of the change.
- The preliminary impact set.
- The Change Control Board (CCB) decision.

Changes should be reviewed and approved before implementation where required.

Pull Requests will provide a controlled mechanism for reviewing, validating and integrating approved modifications.

## 9. Testing and Quality Assurance

The team is committed to maintaining software reliability throughout the evolution process.

The following testing and quality assurance activities will be incorporated:

- Functional testing.
- Integration testing.
- Automated regression testing.
- Server smoke testing.
- Code quality and linting checks.
- Static dependency analysis.
- Pull Request reviews.

Team members are responsible for testing their contributions before submitting them for integration.

The Test Lead will coordinate the baseline testing framework and support verification of integrated changes.

## 10. Conflict Resolution

Technical disagreements and collaboration challenges should be addressed professionally.

The team will follow these principles:

1. Members should first attempt to resolve disagreements through direct discussion.
2. Technical decisions should be based on project requirements, maintainability and agreed engineering standards.
3. Unresolved disagreements should be referred to the Product Leader.
4. Decisions affecting the overall project should be communicated to all relevant members.
5. Changes should not be implemented in ways that deliberately disrupt another member's work.

## 11. Deliverables and Accountability

Each member is accountable for completing their assigned deliverables within the agreed project schedule.

Deliverables should:

- Follow the project's coding and documentation standards.
- Be committed to the appropriate GitHub branch.
- Include relevant testing and validation where applicable.
- Be submitted through the established Pull Request process.
- Be reviewed before integration into the main project.

Members should communicate delays or difficulties that may affect project milestones.

## 12. Team Commitments

By participating in this project, each team member agrees to:

- Take responsibility for assigned tasks.
- Contribute actively to project development.
- Respect the responsibilities of other members.
- Maintain clear and consistent communication.
- Follow the established Git and GitHub workflow.
- Protect project credentials and sensitive configuration information.
- Document important changes and technical decisions.
- Support testing and quality assurance activities.
- Work towards the successful completion of the project.

## 13. Charter Review and Amendments

This charter may be reviewed and updated when project requirements, team responsibilities or development procedures change.

Any proposed amendments should be discussed with the team and agreed upon before becoming part of the official charter.

The latest approved version should be maintained in the project's GitHub repository.

---

## 14. Team Agreement and Approval

By contributing to the University Hostel Booking System project, team members acknowledge the responsibilities, working agreements and expectations established in this charter.

| Team Member | Role | Signature |
|---|---|---|
| Epaphras Asiedu | Product Leader | |
| Vanessa Van-Kpikpi | Configuration Manager | |
| Jason Fritz Andoh | CI & Database Configuration Lead | |
| Enock Nii Korley Tetteh | Modernisation Lead | |
| Solomon Agyabeng | Modernisation Lead | |
| Franklin Nii Aryeetey | Quality & Debt Lead | |
| Nana Akosua Nimfah-Essuma | Quality & Debt Lead | |
| Michelle Nana Abena Asantewaa Sarfo | Test Lead | |
| Erica Ama Abakah | v1.0.1 Bug Fix Lead | |
| Aham Adomah Elienam Tsorblewu | Data & Documentation Lead | |

**Project:** University Hostel Booking System  
**Group:** Group 5  
**Version:** 1.0.0

---

*University Hostel Booking System – Evolving an existing system through controlled change, modernisation, and continuous improvement.*

