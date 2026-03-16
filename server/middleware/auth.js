const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    // Check for Authorization header
    const authHeader = req.header('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      console.log('Invalid or missing auth header');
      return res.status(401).json({ message: 'No authentication token provided' });
    }

    // Extract token
    const token = authHeader.split(' ')[1];
    if (!token) {
      console.log('No token found in auth header');
      return res.status(401).json({ message: 'Invalid token format' });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Token payload:', decoded);

      if (!decoded?.userId) {
        console.log('Invalid token payload:', decoded);
        return res.status(401).json({ message: 'Invalid token payload' });
      }

      // Find user in database
      const user = await User.findById(decoded.userId).select('-password');
      if (!user) {
        console.log('User not found:', decoded.userId);
        return res.status(401).json({ message: 'User not found' });
      }

      // Set user info
      req.user = {
        userId: user._id.toString(),
        role: user.role,
        username: user.username,
        email: user.email
      };

      console.log('User authenticated:', {
        userId: req.user.userId,
        role: req.user.role,
        path: req.path
      });

      next();
    } catch (error) {
      console.error('Token verification failed:', error.message);
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ message: 'Authentication error' });
  }
};

const checkRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      console.error('No user role found in token');
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      console.error(`Access denied: User role ${req.user.role} not in allowed roles:`, roles);
      return res.status(403).json({
        message: 'Access denied',
        details: `This action requires one of these roles: ${roles.join(', ')}`
      });
    }
    next();
  };
};

module.exports = { auth, checkRole };
