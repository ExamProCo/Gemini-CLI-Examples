import sqlite3
import sys
import os

DB_PATH = "todos.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed BOOLEAN DEFAULT FALSE
    );""")
    conn.commit()
    conn.close()

def list_todos():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT id, title, completed FROM todos")
    rows = cursor.fetchall()
    if not rows:
        print("No todos found.")
    else:
        print(f"{'ID':<3} | {'Title':<40} | {'Completed'}")
        print("-" * 60)
        for row in rows:
            completed_str = "✅ Yes" if row[2] else "❌ No"
            print(f"{row[0]:<3} | {row[1]:<40} | {completed_str}")
    conn.close()

def add_todo(title):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("INSERT INTO todos (title, completed) VALUES (?, ?)", (title, False))
    conn.commit()
    print(f"Added todo: '{title}'")
    conn.close()

def delete_todo(id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM todos WHERE id = ?", (id,))
    if cursor.rowcount > 0:
        print(f"Deleted todo with ID: {id}")
    else:
        print(f"Todo with ID {id} not found.")
    conn.commit()
    conn.close()

def complete_todo(id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("UPDATE todos SET completed = ? WHERE id = ?", (True, id))
    if cursor.rowcount > 0:
        print(f"Marked todo with ID {id} as completed.")
    else:
        print(f"Todo with ID {id} not found.")
    conn.commit()
    conn.close()

def usage():
    print("Usage: python manage_todos.py [command] [args]")
    print("Commands:")
    print("  list             List all todos")
    print("  add [title]      Add a new todo")
    print("  delete [id]      Delete a todo by ID")
    print("  complete [id]    Mark a todo as completed")

if __name__ == "__main__":
    if not os.path.exists(DB_PATH):
        init_db()

    if len(sys.argv) < 2:
        usage()
        sys.exit(1)

    cmd = sys.argv[1]
    if cmd == "list":
        list_todos()
    elif cmd == "add":
        if len(sys.argv) < 3:
            print("Error: 'add' requires a title.")
            sys.exit(1)
        add_todo(sys.argv[2])
    elif cmd == "delete":
        if len(sys.argv) < 3:
            print("Error: 'delete' requires an ID.")
            sys.exit(1)
        delete_todo(sys.argv[2])
    elif cmd == "complete":
        if len(sys.argv) < 3:
            print("Error: 'complete' requires an ID.")
            sys.exit(1)
        complete_todo(sys.argv[2])
    else:
        print(f"Unknown command: {cmd}")
        usage()
        sys.exit(1)
