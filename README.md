# GoalTracker – Smart Personal & Public Goal Management Tool

A full-stack application using NestJS, Angular, and PostgreSQL to allow users to create, manage, and share hierarchical goals with deadlines and visibility controls.

## Project Description

GoalTracker is a goal management application that enables users to:
- Create and manage hierarchical goals (up to 2 levels of nesting)
- Set deadlines for goals
- Control visibility (public/private) of goals
- Share public goals via unique links
- Organize goals with custom ordering

## Technology Stack

### Backend
- **Framework**: NestJS
- **Database**: PostgreSQL
- **Authentication**: JWT
- **ORM**: TypeORM
- **API Documentation**: Swagger
- **Testing**: Jest

### Frontend
- **Framework**: Angular
- **State Management**: NgRx (optional)
- **UI Components**: Angular Material

## Database Choice Justification

### PostgreSQL

**Pros:**
- Strong relational data model support for parent-child relationships in goals with referential integrity constraints
- ACID compliance ensures data integrity for goal hierarchies and prevents data corruption during concurrent operations
- Rich query capabilities for complex goal filtering, ordering, and hierarchical data retrieval with powerful JOIN operations
- Excellent support for TypeORM in NestJS applications with robust migration tools
- Built-in UUID generation for secure public goal IDs
- Transaction support critical for maintaining consistency in hierarchical goal operations
- Mature ecosystem with extensive tooling for data analysis and reporting

**Cons:**
- Less flexibility for schema changes compared to NoSQL options
- Potentially more complex setup than MongoDB
- Vertical scaling can be more challenging

### MongoDB (Alternative)

**Pros:**
- Schema flexibility for evolving goal properties
- Document model could simplify nested goal structures
- Potentially simpler setup for development
- Horizontal scaling capabilities

**Cons:**
- Lacks robust referential integrity for enforcing parent-child goal relationships, which is critical for hierarchical goal structures
- Limited ACID transaction support makes it difficult to maintain data consistency when updating complex goal hierarchies
- Requires extensive custom validation logic for maintaining goal hierarchies that PostgreSQL handles natively
- Query performance can degrade when retrieving complex hierarchical goal structures
- Less efficient for reporting and analytics across goal relationships compared to SQL JOIN operations
- Potential data integrity issues when multiple users concurrently modify related goals

## Installation

### Prerequisites
- Node.js (v14 or later)
- npm or yarn
- PostgreSQL
- Docker and Docker Compose (optional)

### Standard Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/OmarAhmedOwais/goal-track-backend.git
   cd goal-track-backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your environment variables:
   - Create a `.env` file in the root directory based on `.env.example`
   - Configure database connection details and JWT secret

4. Run database migrations:
   ```bash
   npm run migration:run
   ```

5. Start the application:
   ```bash
   npm run start:dev
   ```

### Docker Setup

1. Ensure you have Docker and Docker Compose installed.

2. Build and start the containers:
   ```bash
   docker-compose up --build
   ```

3. The application will be available at `http://localhost:3000`.

## API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and receive JWT

### Goals
- `GET /goals` - List authenticated user's goals
- `POST /goals` - Create a goal
- `PUT /goals/:id` - Update a goal
- `DELETE /goals/:id` - Delete a goal

### Public Goals
- `GET /public-goals` - List all public goals
- `GET /public-goals/:publicId` - View a shared public goal by URL

## Key Decisions and Trade-offs

### Hierarchical Structure
- Limited nesting to 2 levels (root > child > sub-child) for simplicity and performance
- Used a self-referential relationship with parentId for flexible goal hierarchy
- Implemented order field for custom sorting within the same level

### Authentication
- Used JWT stored in localStorage for simplicity (in a production app, would consider more secure options)
- Protected all user-specific endpoints with JWT guards

### Public Sharing
- Generated unique publicId for shareable links to public goals
- Public goals are ordered by creation date, while private goals maintain custom ordering

## Known Limitations

- Maximum 2 levels of nesting for goals
- Basic UI focused on functionality rather than design polish
- JWT stored in localStorage (security consideration)
- No email verification for user registration
- Limited error handling and validation messages

## Future Enhancements

- Goal completion status and progress tracking
- Enhanced validation and error messages
- Comprehensive unit and integration tests
- User profile management
- Mobile-responsive design improvements

## License

This project is licensed under the MIT License.
