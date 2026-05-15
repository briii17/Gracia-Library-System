const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'YOUR_PASSWORD',
  database: 'SubjectLibrary'
});

/**
 * @param {number} bookId - The ID of the book to update
 * @param {object} updates - An object like { Title: 'New Name', PublishedYear: 2026 }
 */
function updateBook(bookId, updates) {
  // This turns the object into a SQL string like "Title = ?, PublishedYear = ?"
  const query = `UPDATE books SET ? WHERE BookID = ?`;

  connection.query(query, [updates, bookId], (err, result) => {
    if (err) {
      console.error('Update error: ' + err.message);
      return;
    }

    if (result.affectedRows === 0) {
      console.log(`No book found with ID ${bookId}.`);
    } else {
      console.log(`Successfully updated Book ID ${bookId}.`);
    }
    
    showBooks();
  });
}

function showBooks() {
  connection.query('SELECT * FROM books', (err, results) => {
    if (!err) console.table(results);
    connection.end();
  });
}

// --- EXAMPLES OF HOW TO USE IT ---

// Example 1: Update ONLY the year
// updateBook(6, { PublishedYear: 2027 });

// Example 2: Update ONLY the title
// updateBook(6, { Title: 'Advanced OS Concepts' });

// Example 3: Update BOTH at the same time
updateBook(6, { 
  Title: 'Distributed Systems', 
  PublishedYear: 2026 
});