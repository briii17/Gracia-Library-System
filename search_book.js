const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'password123',
  database: 'Library'
});

function searchBook(keyword) {
  // The % signs are wildcards that mean "match anything before or after"
  const query = `SELECT * FROM books WHERE Title LIKE ?`;
  const searchPattern = `%${keyword}%`;

  connection.query(query, [searchPattern], (err, results) => {
    if (err) {
      console.error('Search error: ' + err.message);
      return;
    }

    if (results.length === 0) {
      console.log(`No books found matching: "${keyword}"`);
    } else {
      console.log(`Found ${results.length} book(s) matching "${keyword}":`);
      console.table(results);
    }
    connection.end();
  });
}

// --- TRY THE SEARCH ---
searchBook('Operating');