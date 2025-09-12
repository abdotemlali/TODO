class AuthManager {
    constructor() {
        this.poolData = {
            UserPoolId: CONFIG.COGNITO.USER_POOL_ID,
            ClientId: CONFIG.COGNITO.CLIENT_ID
        };
        this.userPool = new AmazonCognitoIdentity.CognitoUserPool(this.poolData);
        this.currentUser = null;
        this.idToken = null;
    }

    // Inscription
    async signUp(email, password) {
        return new Promise((resolve, reject) => {
            const attributeList = [
                new AmazonCognitoIdentity.CognitoUserAttribute({
                    Name: 'email',
                    Value: email
                })
            ];

            this.userPool.signUp(email, password, attributeList, null, (err, result) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(result);
            });
        });
    }

    // Confirmation du compte
    async confirmSignUp(email, confirmationCode) {
        return new Promise((resolve, reject) => {
            const userData = {
                Username: email,
                Pool: this.userPool
            };
            
            const cognitoUser = new AmazonCognitoIdentity.CognitoUser(userData);
            
            cognitoUser.confirmRegistration(confirmationCode, true, (err, result) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(result);
            });
        });
    }

    // Connexion
    async signIn(email, password) {
        return new Promise((resolve, reject) => {
            const authenticationData = {
                Username: email,
                Password: password
            };
            
            const authenticationDetails = new AmazonCognitoIdentity.AuthenticationDetails(authenticationData);
            
            const userData = {
                Username: email,
                Pool: this.userPool
            };
            
            const cognitoUser = new AmazonCognitoIdentity.CognitoUser(userData);
            
            cognitoUser.authenticateUser(authenticationDetails, {
                onSuccess: (result) => {
                    this.currentUser = cognitoUser;
                    this.idToken = result.getIdToken().getJwtToken();
                    resolve(result);
                },
                onFailure: (err) => {
                    reject(err);
                }
            });
        });
    }

    // Vérifier si l'utilisateur est connecté
    async getCurrentSession() {
        return new Promise((resolve, reject) => {
            const cognitoUser = this.userPool.getCurrentUser();
            
            if (cognitoUser != null) {
                cognitoUser.getSession((err, session) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    
                    if (session.isValid()) {
                        this.currentUser = cognitoUser;
                        this.idToken = session.getIdToken().getJwtToken();
                        resolve(session);
                    } else {
                        reject(new Error('Session invalide'));
                    }
                });
            } else {
                reject(new Error('Aucun utilisateur connecté'));
            }
        });
    }

    // Déconnexion
    signOut() {
        if (this.currentUser) {
            this.currentUser.signOut();
            this.currentUser = null;
            this.idToken = null;
        }
    }

    // Obtenir le token d'authentification
    getIdToken() {
        return this.idToken;
    }

    // Obtenir les informations utilisateur
    getUserInfo() {
        if (!this.currentUser) return null;
        
        return new Promise((resolve, reject) => {
            this.currentUser.getUserAttributes((err, attributes) => {
                if (err) {
                    reject(err);
                    return;
                }
                
                const userInfo = {};
                attributes.forEach(attribute => {
                    userInfo[attribute.Name] = attribute.Value;
                });
                
                resolve(userInfo);
            });
        });
    }
}