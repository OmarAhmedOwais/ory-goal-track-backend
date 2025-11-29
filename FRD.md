# Functional Requirements Document (FRD)

## 1. User Management

### 1.1 User Registration
- Users can create an account using email and password
- Password strength requirements
- Terms of service acceptance

### 1.2 User Authentication
- Login with email and password
- JWT token-based session management
- Password reset functionality
- Session timeout handling

### 1.3 User Profile
- View and edit personal information
- Account deletion option

## 2. Goal Management

### 2.1 Goal Structure
- Goals have the following properties:
  - Title and description
  - Deadline (ISO date format)
  - Public/private visibility status
  - Parent goal reference (optional, for hierarchical structure)
  - Order number (for custom ordering)
  - Public ID (for shareable links)
  - Owner ID (reference to user)

### 2.2 Goal Organization
- Hierarchical goal structure with maximum 2 levels of nesting (root > child > sub-child)
- Custom ordering within the same level
- Ability to nest/unnest goals while respecting the maximum depth constraint
- Parent-child relationship validation to prevent excessive depth

### 2.3 Goal Visibility
- Toggle between public and private goals
- Public goals accessible via shareable links
- Public goals browsable in a dedicated section
- Child goals visible only when viewing a specific parent goal

## 3. Goal Interaction

### 3.1 Goal Creation and Management
- Create new goals with required properties
- Update existing goals
- Delete goals
- Set and update deadlines

### 3.2 Goal Viewing
- View personal goals in a nested, ordered structure
- Browse all public goals
- View specific public goals via shareable links

## 4. User Interface

### 4.1 Dashboard
- Display user's personal goals in a visually nested, ordered list/tree
- Expandable/collapsible goal hierarchy
- Visual indication of goal deadlines

### 4.2 Public Goals Interface
- Browse all public goals ordered by creation date
- View individual public goals with their nested structure

## 5. Bonus Features

### 5.1 Goal Completion
- Mark goals as complete/incomplete
- Visual indication of completion status

### 5.2 User Experience
- Validation messages for user inputs
- Loading states for asynchronous operations