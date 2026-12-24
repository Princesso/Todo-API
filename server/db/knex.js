const environment =process.env.NODE_ENV || 'development';
const config = require('../knexfile')[environment];

//connects to database
module.exports = require('knex')(config);