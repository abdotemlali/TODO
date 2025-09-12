const CONFIG = {
    // Remplacez ces valeurs par vos propres identifiants AWS
    API_ENDPOINT: 'https://YOUR_API_ID.execute-api.YOUR_REGION.amazonaws.com/prod',
    
    COGNITO: {
        USER_POOL_ID: 'YOUR_USER_POOL_ID',
        CLIENT_ID: 'YOUR_APP_CLIENT_ID',
        REGION: 'YOUR_REGION'
    }
};

// Configuration globale d'AWS
if (typeof AWS !== 'undefined') {
    AWS.config.update({
        region: CONFIG.COGNITO.REGION
    });
}