const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { listRecords, getRecord, createRecord, updateRecord, deleteRecord, getCategories } = require('../controllers/recordsController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.use(authenticate);

// All roles can read
router.get('/', listRecords);
router.get('/categories', getCategories);
router.get('/:id', getRecord);

// Analyst and Admin can create
router.post('/',
  authorize('analyst', 'admin'),
  [
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be positive number'),
    body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
    body('category').trim().notEmpty().withMessage('Category required'),
    body('date').isISO8601().withMessage('Date must be valid ISO date (YYYY-MM-DD)'),
    body('notes').optional().trim(),
  ],
  validate, createRecord
);

// Only Admin can update and delete
router.patch('/:id',
  authorize('admin'),
  [
    body('amount').optional().isFloat({ gt: 0 }),
    body('type').optional().isIn(['income', 'expense']),
    body('date').optional().isISO8601(),
  ],
  validate, updateRecord
);

router.delete('/:id', authorize('admin'), deleteRecord);

module.exports = router;