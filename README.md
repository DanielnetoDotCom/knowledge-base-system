# Knowledge Base System

A comprehensive Node.js TypeScript application implementing a dynamic Knowledge Base system with hierarchical topics, versioning, and role-based access control.

## 🚀 Features

### Core Functionality
- **Topic Management**: Full CRUD operations with hierarchical organization
- **Version Control**: Complete topic versioning using the Factory pattern
- **Resource Management**: Associate various resource types (video, article, PDF) with topics
- **User Management**: Role-based authentication and authorization (Admin, Editor, Viewer)

### Advanced Features
- **Hierarchical Navigation**: Recursive topic retrieval and tree representation using Composite pattern
- **Path Finding**: Custom algorithm to find shortest path between topics (no external graph libraries)
- **Search**: Full-text search across topics and resources
- **Statistics**: Analytics for topics and resources

### Design Patterns Implemented
- **Strategy Pattern**: Authentication and authorization strategies
- **Factory Pattern**: Topic versioning
- **Composite Pattern**: Topic hierarchy representation
- **Repository Pattern**: Data access layer abstraction

### Architecture
- **Clean Architecture**: Organized into controllers, services, models, routes, and middleware
- **SOLID Principles**: Follows all five SOLID design principles
- **Object-Oriented Design**: Uses abstract classes and interfaces throughout

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Authentication**: JWT with bcryptjs
- **Testing**: Jest with Supertest
- **Data Storage**: In-memory (no external database required)
- **Security**: Helmet, CORS
- **Logging**: Morgan

## 📁 Project Structure

```
src/
├── controllers/          # Request handlers
│   ├── UserController.ts
│   ├── TopicController.ts
│   └── ResourceController.ts
├── services/            # Business logic
│   ├── UserService.ts
│   ├── TopicService.ts
│   └── ResourceService.ts
├── models/              # Data models and abstract classes
│   ├── abstract.ts
│   ├── User.ts
│   ├── Topic.ts
│   └── Resource.ts
├── repositories/        # Data access layer
│   ├── UserRepository.ts
│   ├── TopicRepository.ts
│   └── ResourceRepository.ts
├── routes/             # API route definitions
│   ├── userRoutes.ts
│   ├── topicRoutes.ts
│   └── resourceRoutes.ts
├── middleware/         # Custom middleware
│   └── auth.ts
├── auth/              # Authentication strategies
│   └── strategies.ts
├── factories/         # Factory pattern implementations
│   └── TopicVersionFactory.ts
├── interfaces/        # TypeScript interfaces
│   └── index.ts
├── __tests__/         # Test files
│   ├── UserService.test.ts
│   ├── TopicService.test.ts
│   └── integration.test.ts
├── app.ts            # Application setup
└── index.ts          # Entry point
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd knowledge-base-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the project**
   ```bash
   npm run build
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Start the production server**
   ```bash
   npm start
   ```

The API will be available at `http://localhost:3000`

### API Documentation
Visit `http://localhost:3000/api` for API documentation and available endpoints.

### Health Check
Check application status at `http://localhost:3000/health`

## 🔐 Authentication

The system includes pre-created users for testing:

| Username | Password   | Role   |
|----------|------------|---------|
| admin    | admin123   | Admin   |
| editor   | editor123  | Editor  |
| viewer   | viewer123  | Viewer  |

### Getting Started with API

1. **Login to get a token**
   ```bash
   curl -X POST http://localhost:3000/api/users/login \
     -H "Content-Type: application/json" \
     -d '{"username": "admin", "password": "admin123"}'
   ```

2. **Use the token for authenticated requests**
   ```bash
   curl -X GET http://localhost:3000/api/topics \
     -H "Authorization: Bearer YOUR_TOKEN_HERE"
   ```

## 📚 API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile (authenticated)

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Topics
- `GET /api/topics` - Get all topics
- `GET /api/topics/:id` - Get topic by ID
- `POST /api/topics` - Create topic (Editor+)
- `PUT /api/topics/:id` - Update topic (Editor+)
- `DELETE /api/topics/:id` - Delete topic (Admin only)
- `GET /api/topics/tree` - Get topic hierarchy
- `GET /api/topics/:id/subtree` - Get topic subtree
- `GET /api/topics/path?fromId=X&toId=Y` - Find shortest path
- `GET /api/topics/:id/versions` - Get topic versions
- `GET /api/topics/search?q=query` - Search topics

### Resources
- `GET /api/resources` - Get all resources
- `GET /api/resources/:id` - Get resource by ID
- `POST /api/resources` - Create resource (Editor+)
- `PUT /api/resources/:id` - Update resource (Editor+)
- `DELETE /api/resources/:id` - Delete resource (Admin only)
- `GET /api/resources/topic/:topicId` - Get resources by topic
- `GET /api/resources/search?q=query` - Search resources

## 🧪 Testing

### Run Unit Tests
```bash
npm test
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

## 🏗️ Design Patterns

### Strategy Pattern
- **Authentication Strategy**: Pluggable authentication mechanisms
- **Authorization Strategy**: Role-based permission checking

### Factory Pattern
- **Topic Version Factory**: Creates new topic versions while preserving history

### Composite Pattern
- **Topic Hierarchy**: Represents tree structure of topics with uniform interface

### Repository Pattern
- **Data Access**: Abstracts data storage from business logic

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Authorization**: Three-tier permission system
- **Password Hashing**: bcryptjs for secure password storage
- **CORS Protection**: Cross-origin request handling
- **Helmet**: Security headers
- **Input Validation**: Request validation and sanitization

## 📊 Key Algorithms

### Shortest Path Algorithm
Custom implementation for finding the shortest path between two topics in the hierarchy:
- Uses breadth-first search (BFS)
- Handles disconnected components
- No external graph libraries
- O(V + E) time complexity

### Topic Tree Traversal
Recursive algorithm for building topic trees:
- Depth-first traversal
- Lazy loading of subtrees
- Composite pattern implementation

## 🎯 SOLID Principles

1. **Single Responsibility**: Each class has one reason to change
2. **Open/Closed**: Open for extension, closed for modification
3. **Liskov Substitution**: Derived classes are substitutable for base classes
4. **Interface Segregation**: Clients depend only on interfaces they use
5. **Dependency Inversion**: Depend on abstractions, not concretions

## 🔄 Version Control System

Topics support complete version history:
- Every update creates a new version
- Previous versions are preserved
- Version notes for change tracking
- Factory pattern for version creation

## 🚀 Production Considerations

### Environment Variables
```bash
PORT=3000
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=production
```

### Docker Support
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📧 Support

For questions and support, please open an issue on the GitHub repository.