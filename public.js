const express = require('express');
const mysql = require('mysql2');
const app = express();
const port = 3001; 

app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'password123', 
    database: 'Library'
});

// --- STUDENT VIEW ---
app.get('/', (req, res) => {
    const searchTerm = req.query.search || '';
    
    const bookQuery = `
        SELECT b.BookID, b.Title, b.PublishedYear, b.Status, a.AuthorName, c.CategoryName, s.SectionCode
        FROM books b
        JOIN authors a ON b.AuthorID = a.AuthorID
        JOIN categories c ON b.CategoryID = c.CategoryID
        JOIN shelves s ON b.ShelfID = s.ShelfID
        WHERE b.Title LIKE ?`;

    db.query(bookQuery, [`%${searchTerm}%`], (err, books) => {
        if (err) return res.send("Database Error: " + err.message);

        let tableRows = (books || []).map(b => {
            const isBorrowed = b.Status === 'Borrowed';
            const statusColor = isBorrowed ? '#dc3545' : '#28a745'; 
            
            return `
            <tr>
                <td>${b.BookID}</td>
                <td><b>${b.Title}</b></td>
                <td>${b.AuthorName}</td>
                <td>${b.CategoryName}</td>
                <td><span style="color: ${statusColor}; font-weight: bold;">${b.Status}</span></td>
                <td>${b.SectionCode}</td>
                <td>
                    <button type="button" 
                        ${isBorrowed ? 'disabled' : ''} 
                        style="background: ${isBorrowed ? '#ccc' : '#007bff'}; color:white; border:none; padding:5px 10px; border-radius:4px; cursor: ${isBorrowed ? 'not-allowed' : 'pointer'};"
                        onclick="document.getElementById('selectedBookId').value='${b.BookID}'; 
                                 document.getElementById('displayTitle').innerText='${b.Title}';">
                        ${isBorrowed ? 'Unavailable' : 'Select'}
                    </button>
                </td>
            </tr>`;
        }).join('');

        res.send(`
            <html>
            <head>
                <style>
                    body { font-family: sans-serif; background: #f0f2f5; padding: 20px; }
                    .container { max-width: 1100px; margin: auto; background: white; padding: 30px; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                    .header-flex { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
                    .borrow-box, .return-box { background: #fff3e6; padding: 20px; border-radius: 10px; margin-bottom: 25px; border: 1px solid #ffe8cc; }
                    .return-box { background: #e7f3ff; border-color: #cfe2ff; display: none; }
                    .input-group { display: flex; gap: 10px; margin-bottom: 15px; flex-wrap: wrap; }
                    input { padding: 10px; border: 1px solid #ddd; border-radius: 5px; flex: 1; min-width: 150px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { padding: 12px; border-bottom: 1px solid #eee; text-align: left; }
                    th { background: #fd7e14; color: white; }
                    .btn-confirm { background:#28a745; color:white; border:none; padding:12px 25px; border-radius:5px; cursor:pointer; font-weight:bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header-flex">
                        <h1 style="color: #d9480f; margin:0;">📖 Student Portal</h1>
                        <button style="background:#6c757d; color:white; border:none; padding:10px 20px; border-radius:5px; cursor:pointer;" onclick="toggleReturnForm()">🔄 Return a Book</button>
                    </div>

                    <div id="returnSection" class="return-box">
                        <h3 style="margin-top:0; color: #0d6efd;">Return Book</h3>
                        <form action="/return" method="POST">
                            <div class="input-group">
                                <input type="text" name="fullName" placeholder="Your Full Name" required>
                                <input type="number" name="bookId" placeholder="Book ID Number" required>
                            </div>
                            <button type="submit" style="background:#0d6efd;" class="btn-confirm">Submit Return</button>
                        </form>
                    </div>

                    <form action="/" method="GET" style="margin-bottom:20px; display:flex; gap:10px;">
                        <input type="text" name="search" placeholder="Search book titles..." value="${searchTerm}" style="flex-grow:1;">
                        <button type="submit" style="background:#dee2e6; border:1px solid #ced4da; padding:10px 20px; cursor:pointer;">Search</button>
                    </form>

                    <div class="borrow-box">
                        <h3 style="margin-top:0;">Confirm Borrowing</h3>
                        <p>Book: <b id="displayTitle" style="color:#d9480f;">None Selected</b></p>
                        <form action="/borrow" method="POST">
                            <input type="hidden" id="selectedBookId" name="bookId" required>
                            <div class="input-group">
                                <input type="text" name="fullName" placeholder="Full Name" required>
                                <input type="number" name="studentId" placeholder="Student ID" required>
                                <input type="text" name="course" placeholder="Course" required>
                            </div>
                            <button type="submit" class="btn-confirm">Confirm Selection</button>
                        </form>
                    </div>

                    <table>
                        <tr><th>ID</th><th>Book Title</th><th>Author</th><th>Category</th><th>Status</th><th>Shelf</th><th>Action</th></tr>
                        ${tableRows}
                    </table>
                </div>

                <script>
                    function toggleReturnForm() {
                        var x = document.getElementById("returnSection");
                        x.style.display = (x.style.display === "none" || x.style.display === "") ? "block" : "none";
                    }
                </script>
            </body>
            </html>
        `);
    });
});

// --- BORROW LOGIC (Design Reverted) ---
app.post('/borrow', (req, res) => {
    const { bookId, fullName, studentId, course } = req.body;
    db.query('INSERT INTO transactions (BookID, StudentID, FullName, Course) VALUES (?, ?, ?, ?)', [bookId, studentId, fullName, course], (err) => {
        if (err) return res.send("Error: " + err.message);
        db.query('UPDATE books SET Status = "Borrowed" WHERE BookID = ?', [bookId], (err) => {
            res.send('<h1>Success!</h1><p>You have successfully borrowed the book. <a href="/">Go Back</a></p>');
        });
    });
});

// --- RETURN LOGIC (Design Reverted) ---
app.post('/return', (req, res) => {
    const { fullName, bookId } = req.body;
    db.query('UPDATE books SET Status = "Available" WHERE BookID = ?', [bookId], (err) => {
        if (err) return res.send("Error: " + err.message);
        res.send('<h1>Success!</h1><p>You have successfully returned the book. <a href="/">Go Back</a></p>');
    });
});

app.listen(port, () => console.log(`Server running at http://localhost:${port}`));