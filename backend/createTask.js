const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');
const dynamodb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Content-Type': 'application/json'
    };

    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers
        };
    }

    try {
        const userId = event.requestContext.authorizer.claims.sub;
        const requestBody = JSON.parse(event.body);
        
        // Validation des données
        if (!requestBody.title || requestBody.title.trim() === '') {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: 'Le titre de la tâche est requis'
                })
            };
        }

        const taskId = uuidv4();
        const now = new Date().toISOString();
        
        const task = {
            userId: userId,
            taskId: taskId,
            title: requestBody.title.trim(),
            description: requestBody.description || '',
            isCompleted: false,
            createdAt: now,
            updatedAt: now
        };
        
        const params = {
            TableName: 'TodoTasks',
            Item: task
        };
        
        await dynamodb.put(params).promise();
        
        return {
            statusCode: 201,
            headers,
            body: JSON.stringify({
                success: true,
                data: task
            })
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: error.message
            })
        };
    }
};