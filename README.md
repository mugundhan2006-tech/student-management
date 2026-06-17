# Student Management Console

Simple console-like student management app implemented with HTML/CSS/JS.

Features:
- Add, list, view, update and delete students
- Persistent storage using `localStorage`
- Export/Import JSON backup

Usage:
1. Open [student-management/index.html](student-management/index.html) in your browser.
2. Use the input to type commands such as `add John Doe,20,A`, `list`, `view 1`, `update 1 name Jane`, `delete 2`, `export`, `import`.

Files:
- `index.html` — UI and console
- `style.css` — simple styling
- `app.js` — OOP models and command handler
