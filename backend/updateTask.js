const AWS = require('aws-sdk');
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
        const taskId = event.pathParameters.id;
        const requestBody = JSON.parse(event.body);
        
        // Vérifier que la tâche appartient à l'utilisateur
        const getParams = {
            TableName: 'TodoTasks',
            Key: {
                userId: userId,
                taskId: taskId
            }
        };
        
        const existingTask = await dynamodb.get(getParams).promise();
        
        if (!existingTask.Item) {
            return {
                statusCode: 404,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: 'Tâche non trouvée'
                })
            };
        }
        
        // Construire l'expression de mise à jour
        let updateExpression = 'SET updatedAt = :updatedAt';
        let expressionAttributeValues = {
            ':updatedAt': new Date().toISOString()
        };
        
        if (requestBody.title !== undefined) {
            updateExpression += ', title = :title';
            expressionAttributeValues[':title'] = requestBody.title.trim();
        }
        
        if (requestBody.description !== undefined) {
            updateExpression += ', description = :description';
            expressionAttributeValues[':description'] = requestBody.description;
        }
        
        if (requestBody.isCompleted !== undefined) {
            updateExpression += ', isCompleted = :isCompleted';
            expressionAttributeValues[':isCompleted'] = requestBody.isCompleted;
        }
        
        const updateParams = {
            TableName: 'TodoTasks',
            Key: {
                userId: userId,
                taskId: taskId
            },
            UpdateExpression: updateExpression,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: 'ALL_NEW'
        };
        
        const result = await dynamodb.update(updateParams).promise();
        
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                data: result.Attributes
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