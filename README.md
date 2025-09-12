# 🚀 Building A Three-Tier Todo Application on AWS 🚀
*A serverless and scalable 3-tier web application built on the AWS ecosystem.*
## 🎯 Project Overview
This project demonstrates how I built a fully functional, scalable **Three-Tier Todo Application** by integrating a variety of powerful AWS services. It showcases a modern, cloud-native approach to web development, from frontend delivery to backend logic and data persistence, allowing users to manage their personal tasks with complete authentication and authorization.

## 🛠️ Tech Stack & Services Used
*Organized by architectural tier*

| Layer | Technologies & Services |
|-------|------------------------|
| **🖥️ Presentation Layer** | **HTML5, CSS3, JavaScript** <br/> • Amazon S3 (Static Website Hosting) <br/> • Amazon CloudFront (Global CDN) <br/> • Amazon Cognito (User Authentication) |
| **🧠 Logic Layer** | **AWS Lambda, Node.js** <br/> • Amazon API Gateway (RESTful API) <br/> • AWS IAM (Security & Permissions) <br/> • Amazon Cognito (JWT Token Validation) |
| **🗃️ Data Layer** | **Amazon DynamoDB** <br/> • NoSQL Database <br/> • User-based Data Isolation <br/> • Automatic Scaling |

## 🏗️ 3-Tier Architecture

This application showcases how I seamlessly connected various AWS services to build a powerful, cost-effective todo management system. Users can interact with the app through a modern web interface, where authenticated requests are processed by Lambda functions and data is persisted in DynamoDB with complete user isolation.

```
┌─────────────────────────────────────────────────────────────────┐
│                    🖥️ PRESENTATION TIER                        │
│  ┌─────────────┐    ┌─────────────────┐    ┌─────────────────┐ │
│  │   HTML5     │    │   Amazon S3     │    │ Amazon CloudFront│ │
│  │   CSS3      │◄──►│ Static Hosting  │◄──►│   Global CDN    │ │
│  │ JavaScript  │    │                 │    │                 │ │
│  └─────────────┘    └─────────────────┘    └─────────────────┘ │
│                               │                                │
│                    ┌─────────────────┐                        │
│                    │ Amazon Cognito  │                        │
│                    │ Authentication  │                        │
│                    └─────────────────┘                        │
└─────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      🧠 LOGIC TIER                             │
│  ┌─────────────────┐                    ┌─────────────────────┐ │
│  │ Amazon API      │                    │   AWS Lambda        │ │
│  │ Gateway         │◄──────────────────►│                     │ │
│  │ • CORS          │                    │ • getTasks()        │ │
│  │ • Authorization │                    │ • createTask()      │ │
│  │ • Rate Limiting │                    │ • updateTask()      │ │
│  │                 │                    │ • deleteTask()      │ │
│  └─────────────────┘                    └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      🗃️ DATA TIER                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                Amazon DynamoDB                          │   │
│  │                                                         │   │
│  │  Table: TodoTasks                                       │   │
│  │  ├── userId (Partition Key)                            │   │
│  │  ├── taskId (Sort Key)                                 │   │
│  │  ├── title                                             │   │
│  │  ├── description                                       │   │
│  │  ├── isCompleted                                       │   │
│  │  ├── createdAt                                         │   │
│  │  └── updatedAt                                         │   │
│  │                                                         │   │
│  │  🔒 User Data Isolation: Each user only sees their     │   │
│  │     own tasks through userId partition                 │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## 📚 Table of Contents
* [🖥️ Presentation Layer](#%EF%B8%8F-presentation-layer)
* [🧠 Logic Layer](#-logic-layer)
* [🗃️ Data Layer](#%EF%B8%8F-data-layer)
* [🔐 Security Implementation](#-security-implementation)
* [🔍 Debugging and Integration](#-debugging-and-integration)
* [🎓 What I Learned](#-what-i-learned)

## 🖥️ Presentation Layer
The Presentation Layer is the frontend of the application, responsible for the user interface and user interaction. It's built with modern HTML5, CSS3, and vanilla JavaScript, hosted on S3, and delivered globally via CloudFront.

<details>
<summary><strong>Click to expand: Step-by-Step Frontend Setup</strong></summary>

### 1. 📁 Static Website Architecture
```
frontend/
├── index.html          # Main application page with SPA structure
├── assets/
│   ├── css/
│   │   └── styles.css  # Modern responsive design with animations
│   └── js/
│       ├── config.js   # AWS service endpoints configuration
│       ├── auth.js     # Cognito authentication management
│       └── app.js      # Main application logic and DOM manipulation
```

### 2. 🎨 Modern UI/UX Features
- **Responsive Design**: Mobile-first approach with CSS Grid and Flexbox
- **Dark Theme**: Modern gradient backgrounds with glassmorphism effects
- **Interactive Elements**: Smooth animations and hover effects
- **Accessibility**: Semantic HTML and keyboard navigation support
- **Progressive Enhancement**: Works without JavaScript for basic functionality

### 3. ☁️ Amazon S3 Configuration
```bash
# S3 Bucket Setup for Static Website Hosting
aws s3 mb s3://todo-app-frontend-unique-name
aws s3 website s3://todo-app-frontend-unique-name \
  --index-document index.html \
  --error-document error.html
```

### 4. 🌐 CloudFront Distribution
- **Global Edge Locations**: Sub-100ms response times worldwide
- **HTTPS Enforcement**: SSL/TLS encryption for all connections
- **Compression**: Automatic GZIP compression for faster loading
- **Cache Optimization**: Intelligent caching strategies for static assets

</details>

## 🧠 Logic Layer
The Logic Layer is the backend brain of the application. It processes requests from the frontend using a serverless approach with AWS Lambda and API Gateway, providing RESTful endpoints for todo management.

<details>
<summary><strong>Click to expand: Step-by-Step Backend Setup</strong></summary>

### 1. 🔧 RESTful API Design
```
API Endpoints:
├── GET    /tasks           # Retrieve user's tasks
├── POST   /tasks           # Create new task
├── PUT    /tasks/{id}      # Update existing task
└── DELETE /tasks/{id}      # Delete task
```

### 2. ⚡ AWS Lambda Functions Architecture
```javascript
// Function Structure Pattern
exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Content-Type': 'application/json'
    };
    
    try {
        // Extract user ID from Cognito JWT token
        const userId = event.requestContext.authorizer.claims.sub;
        
        // Business logic implementation
        const result = await processRequest(userId, event);
        
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true, data: result })
        };
    } catch (error) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ success: false, error: error.message })
        };
    }
};
```

### 3. 🛡️ API Gateway Configuration
- **Cognito Authorizer**: JWT token validation for all endpoints
- **CORS Configuration**: Proper cross-origin resource sharing setup
- **Request Validation**: Input sanitization and validation
- **Rate Limiting**: Protection against abuse and DoS attacks
- **CloudWatch Logging**: Comprehensive request/response logging

### 4. 📦 Lambda Deployment Package
```
lambda-function/
├── index.js            # Main function code
├── package.json        # Dependencies (aws-sdk, uuid)
├── node_modules/       # Installed dependencies
└── function.zip        # Deployment package
```

</details>

## 🗃️ Data Layer
The Data Layer is responsible for data persistence. I used Amazon DynamoDB, a fully managed NoSQL database, for fast and flexible data storage with automatic scaling and built-in security.

<details>
<summary><strong>Click to expand: Step-by-Step Database Setup</strong></summary>

### 1. 🏗️ DynamoDB Table Design
```json
{
  "TableName": "TodoTasks",
  "KeySchema": [
    {
      "AttributeName": "userId",
      "KeyType": "HASH"          // Partition Key
    },
    {
      "AttributeName": "taskId", 
      "KeyType": "RANGE"         // Sort Key
    }
  ],
  "AttributeDefinitions": [
    {
      "AttributeName": "userId",
      "AttributeType": "S"       // String
    },
    {
      "AttributeName": "taskId",
      "AttributeType": "S"       // String (UUID)
    }
  ],
  "BillingMode": "PAY_PER_REQUEST"  // On-demand pricing
}
```

### 2. 📊 Data Model Structure
```javascript
// Task Item Example
{
  "userId": "cognito-user-uuid",        // Partition Key
  "taskId": "task-uuid-v4",            // Sort Key  
  "title": "Complete AWS project",      // Required field
  "description": "Build todo app...",   // Optional field
  "isCompleted": false,                 // Boolean status
  "createdAt": "2025-01-15T10:30:00Z", // ISO timestamp
  "updatedAt": "2025-01-15T10:30:00Z"  // ISO timestamp
}
```

### 3. 🔒 Data Isolation Strategy
- **User-based Partitioning**: Each user's data is isolated by userId
- **Query Patterns**: Efficient access patterns using partition + sort keys
- **Access Control**: Lambda functions validate user identity before data access
- **Data Consistency**: Strong consistency for critical operations

### 4. ⚡ Performance Optimization
- **Single-table Design**: All todo data in one optimized table
- **Efficient Queries**: Partition key queries for O(1) access time
- **Auto-scaling**: DynamoDB handles traffic spikes automatically
- **Global Tables**: Multi-region replication (if needed for global users)

</details>

## 🔐 Security Implementation
This application implements AWS security best practices across all tiers to ensure data protection and user privacy.

<details>
<summary><strong>Click to expand: Security Architecture Details</strong></summary>

### 1. 🔑 Amazon Cognito User Pool
```javascript
// User Pool Configuration
{
  "UserPoolName": "TodoAppUserPool",
  "Policies": {
    "PasswordPolicy": {
      "MinimumLength": 8,
      "RequireUppercase": true,
      "RequireLowercase": true,
      "RequireNumbers": true,
      "RequireSymbols": false
    }
  },
  "UsernameAttributes": ["email"],
  "AutoVerifiedAttributes": ["email"]
}
```

### 2. 🛡️ JWT Token Validation Flow
```
1. User logs in → Cognito issues JWT tokens
2. Frontend stores tokens securely
3. API calls include Authorization header
4. API Gateway validates JWT with Cognito
5. Lambda receives validated user claims
6. DynamoDB operations use userId from claims
```

### 3. 🔐 IAM Roles and Policies
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem", 
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Query"
      ],
      "Resource": "arn:aws:dynamodb:region:account:table/TodoTasks",
      "Condition": {
        "ForAllValues:StringEquals": {
          "dynamodb:LeadingKeys": "${cognito-identity.amazonaws.com:sub}"
        }
      }
    }
  ]
}
```

</details>

## 🔍 Debugging and Integration
Connecting all the tiers revealed several common but critical issues that needed systematic resolution.

<details>
<summary><strong>Click to expand: Debugging and Troubleshooting Steps</strong></summary>

### 1. 🔧 Common Integration Issues
```javascript
// Issue 1: CORS Configuration
// Problem: Browser blocking API calls
// Solution: Proper CORS headers in Lambda + API Gateway

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
};
```

### 2. 🕒 CloudFront Caching Issues
```bash
# Problem: Updated frontend not reflecting changes
# Solution: Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id E1234567890123 \
  --paths "/*"
```

### 3. 🔍 Lambda Function Debugging
```javascript
// Enhanced error logging for troubleshooting
console.log('Event received:', JSON.stringify(event, null, 2));
console.log('User ID extracted:', userId);
console.log('DynamoDB params:', JSON.stringify(params, null, 2));
```

### 4. 🎯 API Gateway Testing
- **Built-in Test Console**: Test endpoints directly in AWS Console
- **Postman Integration**: Import OpenAPI spec for comprehensive testing
- **CloudWatch Logs**: Monitor request/response patterns and errors
- **X-Ray Tracing**: End-to-end request tracing for performance analysis

</details>

## ✅ Final Test Results
After successfully configuring CORS, setting up proper authentication flow, and optimizing CloudFront distribution, the application works flawlessly! Users can:
- ✅ Register and verify their accounts
- ✅ Log in securely with JWT tokens
- ✅ Create, read, update, and delete their personal tasks
- ✅ Filter tasks by completion status
- ✅ Experience fast global performance via CloudFront

## 🎓 What I Learned

### 🏗️ **Three-Tier Architecture Mastery**
- Successfully implemented a complete three-tier architecture using serverless and cloud-native AWS services
- Understood the separation of concerns between presentation, logic, and data layers
- Learned how each tier communicates securely and efficiently

### 🔗 **AWS Services Integration**
- Gained hands-on experience integrating S3, CloudFront, Lambda, API Gateway, DynamoDB, and Cognito
- Mastered the art of making disparate AWS services work together seamlessly
- Understood AWS service quotas, limits, and optimization techniques

### ⚡ **Serverless Architecture Benefits**
- Experienced automatic scaling without server management
- Learned cost optimization through pay-per-use pricing models
- Understood the power of event-driven architecture

### 🔐 **Security Best Practices**
- Implemented comprehensive authentication and authorization
- Learned JWT token management and validation
- Applied principle of least privilege with IAM policies

### 🛠️ **DevOps and Debugging Skills**
- Mastered CloudFront caching strategies and invalidation techniques
- Developed systematic debugging approaches using browser tools and CloudWatch logs
- Learned the importance of testing at each integration point

### 📊 **Performance and Scalability**
- Understood global content delivery with CloudFront edge locations
- Learned DynamoDB partition key design for optimal performance
- Implemented efficient query patterns for scalable data access

This project was a fantastic demonstration of the power and flexibility of AWS for building modern, scalable, secure, and cost-effective applications. The serverless approach eliminates infrastructure management while providing enterprise-grade scalability and reliability.

---
