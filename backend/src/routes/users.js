const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { listUsers, getUser, createUser, updateUser, deleteUser } = require('../controllers/usersController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.use(authenticate);

router.get('/', authorize('admin'), listUsers);
router.get('/:id', authorize('admin'), getUser);

router.post('/',
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
    body('role').optional().isIn(['viewer', 'analyst', 'admin'])
  ],
  validate, createUser
);

router.patch('/:id',
  [
    body('name').optional().trim().notEmpty(),
    body('role').optional().isIn(['viewer', 'analyst', 'admin']),
    body('status').optional().isIn(['active', 'inactive']),
  ],
  validate, updateUser
);

router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;