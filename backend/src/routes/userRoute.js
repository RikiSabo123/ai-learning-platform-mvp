const express=require('express');
const router=express.Router();
const userController=require('../controllers/userController');
const { validateBody, userRegistrationSchema, userLoginSchema } = require('../middlewares/inputValidMW');
const { protect, adminOnly } = require('../middlewares/authMW');
//register
router.post('/register', validateBody(userRegistrationSchema), userController.register);
//login
router.post('/login', validateBody(userLoginSchema), userController.login);
//logout
router.post('/logout', protect, userController.logout);
//Get user history (the user id comes from the token)
router.get('/history', protect, userController.getUserHistory);
//Get all users for admin
router.get('/all',protect, adminOnly, userController.getAllUsersForAdmin);
module.exports=router;


