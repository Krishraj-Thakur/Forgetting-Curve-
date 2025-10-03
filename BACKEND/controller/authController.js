const jwt = require('jsonwebtoken');
const User = require('../models/user');

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRY = '1d'; // Token expiry time

//function for safe user

function safeUser(userDoc){
    return {
        id: userDoc._id,
        username: userDoc.username,
        displayName: userDoc.displayName,
        email: userDoc.email
    };
}


//

const registerUser = async (req, res) => {
    try{
        const{ username, displayName, email, passwordhash } = req.body;

        // Check if user already exists

        if(!username || !passwordhash || !displayName) {
            return res.status(400).json({ message: 'Username, display name, and password are required' });
        }

        const existing = await User.findOne({
            $or: [{ username: username }, { email: email }]
        });
        if(existing){
            return res.status(400).json({ message: 'Username or email already in use' });
        }

        // Create new user

        const user = new User({
            username: username,
            displayName: displayName,
            email: email,
            passwordhash: passwordhash
        });

        await user.save();

        // Generate JWT token

        const token = jwt.sign({ sub:user._id, username: user.username }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

        return res.status(201).json({ success: true,data: { user: safeUser(user),token}});
    } catch (err) {
        //duplicate key error handing
        if(err.code === 11000){
            return res.status(409).json({ success: false, error: 'Username or email already exists'});
        }

        console.error('registerUser error', err);
        return res.status(500).json({ success: false, error: 'Internal server error'});
    }
};

//login user

const loginUser = async (req, res) => {
    try{
        const{ username, passwordhash } = req.body;
        if(!username || !passwordhash) {
            return res.status(400).json({ success: false, error: 'username and password are required'});
        }
        const user = await User.findOne({ username: username});
        if(!user){
            return res.status(401).json({ success: false, error: 'Invalid username or password'});
        }
        const isMatch = await user.comparepassword(passwordhash);
        if(!isMatch){
            return res.status(401).json({ success: false, error: 'Invalid username or password'});
        }

        const token = jwt.sign({ sub: user._id, username: user.username}, JWT_SECRET, { expiresIn: TOKEN_EXPIRY});

        return res.status(200).json({ success: true, data: { user: safeUser(user), token }});
    } catch (err) {
        console.error('loginUser error', err);
        return res.status(500).json({ success: false, error: 'Internal server error'});
    }
}

module.exports = { registerUser, loginUser};