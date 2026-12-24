var express = require('express');
var router = express.Router();
const Joi = require('joi');

//import database connection
const knex = require('../db/knex');

/* GET todo page.  this page will show all routes with /todo/* */
router.get('/', function(req, res, next) {
  knex('todotable')
    .select()
    .orderBy('id')
    .then(todos => {
      res.render('all', { todos: todos });
    })
    .catch(next);
});

router.get('/new', function(req, res) {
  //create file named new to be rendered
  res.render('new');
});

const schema = Joi.object({
  title: Joi.string().trim().min(1).max(255).required(),
  description: Joi.string().trim().allow('').optional(),
  priority: Joi.number().integer().min(1).max(6).required()
});

router.post('/new', async (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    return res.status(400).render('new', {
      errors: error.details.map(detail => detail.message),
      values: req.body
    });
  }

  try {
    await knex('todotable').insert({
      title: value.title,
      description: value.description || null,
      priority: value.priority,
      date: new Date()
    });
    res.redirect(303, '/todo');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
