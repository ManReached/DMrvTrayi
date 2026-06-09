const { ValidateSignature } = require('../../utils');

module.exports = (allowedRoles = []) => {
    return async (req, res, next) => {
        
        const isAuthorized = await ValidateSignature(req);
        console.log('Authorization result:', isAuthorized);
        if(!isAuthorized){
            return res.status(403).json({message: 'Not Authorized'})
        }
        console.log('User role:', req.user);
        console.log('Allowed roles:', allowedRoles);
        if(allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)){
            return res.status(403).json({message: 'You do not have permission to access this resource'})
        }

        return next();
    }
}
