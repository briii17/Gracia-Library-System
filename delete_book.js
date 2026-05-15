const mysql = require('mysql2');

const connection = mysql.createConnection({ 
    host: 'localhost', 
    user: 'root', 
    password: 'password123', 
    database: 'Library' 
});

function deleteBook(bookId) {
  // CRITICAL: Always use a WHERE clause with DELETE
  const query = `DELETE FROM books WHERE BookID = ?`;

  connection.query(query, [bookId], (err, result) => {
    if (err) {
      console.error('Delete error: ' + err.message);
      return;
    }

    if (result.affectedRows === 0) {
      console.log(`No book found with ID ${bookId}. Nothing was deleted.`);
    } else {
      console.log(`Successfully deleted Book ID ${bookId}.`);
    }
    
    showBooks();
  });
}

function showBooks() {
  connection.query('SELECT * FROM books', (err, results) => {
    if (!err) {
      console.log('\n--- Updated Library List ---');
      console.table(results);
    }
    connection.end();
  });
}

// --- TEST THE DELETE ---
// Let's delete the test book we added (usually ID 6 based on your last run)
deleteBook(6);