const mysql = require('mysql2');

// 1. Setup the connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root', 
  password: 'password123', // Put your MySQL password here
  database: 'Library'
});

// 2. Connect and Query
connection.connect((err) => {
  if (err) {
    console.error('Connection failed: ' + err.message);
    return;
  }
  console.log('Connected to SubjectLibrary!');

  // Let's see your books (Science, Math, IT)
  connection.query('SELECT * FROM books', (err, results) => {
    if (err) throw err;
    console.log('--- Current Book List ---');
    console.table(results); // This prints a nice table in your terminal
    connection.end();
  });
});