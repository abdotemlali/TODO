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
        
        // Vérifier que la tâche existe et appartient à l'utilisateur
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
        
        const deleteParams = {
            TableName: 'TodoTasks',
            Key: {
                userId: userId,
                taskId: taskId
            }
        };
        
        await dynamodb.delete(deleteParams).promise();
        
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                message: 'Tâche supprimée avec succès'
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