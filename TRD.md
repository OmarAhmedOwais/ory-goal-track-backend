# Technical Requirements Document (TRD)

## 1. System Architecture

### 1.1 Technology Stack
- **Backend Framework**: NestJS
- **Frontend Framework**: Angular
- **Database**: PostgreSQL or MongoDB (with justification)
- **Authentication**: JWT-based authentication
- **Containerization**: Docker
- **Testing Framework**: Jest

### 1.2 System Components
- RESTful API
- Database Layer
- Authentication Service
- Goal Management Service
- User Management Service

## 2. Technical Specifications

### 2.1 API Endpoints

#### Authentication Endpoints
- `POST /auth/register`
  - Register new user
  - Request body: { email, password, name }
  - Response: { user, token }

- `POST /auth/login`
  - User login
  - Request body: { email, password }
  - Response: { user, token }

#### Goal Management Endpoints
- `GET /goals`
  - Get all goals for authenticated user
  - Response: Array of goal objects with hierarchical structure

- `POST /goals`
  - Create new goal
  - Request body: { title, description, deadline, isPublic, parentId, order }
  - Response: { goal }

- `PUT /goals/:id`
  - Update goal
  - Request body: { title, description, deadline, isPublic, parentId, order }
  - Response: { goal }

- `DELETE /goals/:id`
  - Delete goal
  - Response: { success: true }

#### Public Goals Endpoints
- `GET /public-goals`
  - Get all public goals
  - Response: Array of public goal objects

- `GET /public-goals/:publicId`
  - Get specific public goal by publicId
  - Response: { goal } with its child goals

### 2.2 Database Schema

#### Users Collection/Table
- id: string/uuid (primary key)
- email: string (unique)
- password: string (hashed)
- name: string
- createdAt: Date
- updatedAt: Date

#### Goals Collection/Table
- id: string/uuid (primary key)
- title: string
- description: string
- deadline: Date (ISO format)
- isPublic: boolean
- parentId: string/uuid (foreign key, nullable)
- order: number
- publicId: string (unique, for public sharing)
- ownerId: string/uuid (foreign key to Users)
- completed: boolean (bonus feature)
- createdAt: Date
- updatedAt: Date

### 2.3 Security Requirements
- JWT token-based authentication
- Password hashing using bcrypt
- Input validation and sanitization
- CORS configuration
- Route protection with JWT guards

### 2.4 Performance Requirements
- API response time < 200ms
- Support for concurrent users
- Database query optimization

### 2.5 Testing Requirements
- Unit tests for services
- Integration tests for API endpoints
- Test coverage > 80%

## 3. Development Standards

### 3.1 Code Quality
- ESLint configuration
- Prettier formatting
- TypeScript strict mode
- Husky pre-commit hooks

### 3.2 Documentation
- API documentation using Swagger
- Code documentation using JSDoc
- README with setup instructions and database choice justification

### 3.3 Version Control
- Git flow branching strategy
- Conventional commits
- Pull request reviews

## 4. Deployment Requirements

### 4.1 Infrastructure
- Docker containerization
- Docker Compose for local development
- Environment variable management

### 4.2 Monitoring
- Error logging
- Performance monitoring

## 5. Frontend Requirements

### 5.1 Pages
- Login/Register page
- Dashboard (Private Goals)
- Public Goals browsing page
- Single Public Goal view page

### 5.2 Features
- Nested, ordered list/tree view for goals
- Drag-and-drop reordering within same level
- Nesting/unnesting goals (max 2 levels)
- Toggle public/private visibility
- Deadline setting and display
- Basic modals/forms for goal management

### 5.3 Technical Constraints
- Angular framework
- JWT stored in localStorage
- Enforcement of 2-level nesting limit
- Minimal UI with focus on functionality