from flask import Flask, request, jsonify, session
from flask_cors import CORS
import sqlite3
import os
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__, static_folder='.', static_url_path='/')
app.secret_key = 'shree_shyam_baba_secret_key'

# Function to serve the main HTML files
@app.route('/')
def home():
    return app.send_static_file('index.html')

@app.route('/login.html')
def login_page():
    return app.send_static_file('login.html')

@app.route('/success.html')
def success_page():
    return app.send_static_file('success.html')

# Configure CORS
CORS(app, supports_credentials=True)

@app.after_request
def add_cors_headers(response):
    origin = request.headers.get('Origin')
    if origin:
        response.headers['Access-Control-Allow-Origin'] = origin
        response.headers['Access-Control-Allow-Credentials'] = 'true'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS, PUT, DELETE'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, Accept'
    return response

basedir = os.path.abspath(os.path.dirname(__file__))
DB_PATH = os.path.join(basedir, 'auth.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            password TEXT NOT NULL,
            profile_img TEXT
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            description TEXT,
            image TEXT,
            rating REAL,
            stock_quantity INTEGER DEFAULT 50, -- Initializing with 50 for safety
            benefits_json TEXT,
            nutrition_json TEXT
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            user_id INTEGER,
            full_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            address TEXT NOT NULL,
            pincode TEXT NOT NULL,
            total_amount REAL NOT NULL,
            status TEXT NOT NULL, -- PENDING, CONFIRMED, SHIPPED, DELIVERED
            payment_method TEXT NOT NULL, -- upi, cod
            payment_status TEXT NOT NULL, -- PENDING, PAID, REFUNDED
            upi_reference TEXT,
            timestamp TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id TEXT NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            price_per_unit REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders (id)
        )
    ''')
    
    # Simple seed for products if empty
    count = conn.execute('SELECT COUNT(*) FROM products').fetchone()[0]
    if count == 0:
        initial_products = [
            (1, "Premium California Badam", "nuts", 450, "High-quality California almonds with a perfect crunch, rich in nutrients.", "assets/almonds.png", 4.8, 50),
            (2, "Jumbo Mangalorean Kaju", "nuts", 300, "Large, buttery cashews sourced from the best farms in Mangalore.", "assets/cashews.png", 4.9, 50),
            (3, "Medjool Khajur", "dried-fruits", 400, "Plump, naturally sweet organic Medjool dates directly from Jordan.", "assets/dates.png", 4.7, 50),
            (4, "Kashmiri Akhrot", "nuts", 1, "Premium shelled walnuts from the valleys of Kashmir, rich in omega-3.", "assets/walnuts.png", 5.0, 50),
            (5, "Turkish Khubani", "dried-fruits", 250, "Sun-dried Turkish apricots with zero added sugar or preservatives.", "assets/apricots.png", 4.6, 50),
            (6, "Organic Pumpkin Seeds", "seeds", 180, "Nutritious green pumpkin seeds, a healthy snack for every day.", "assets/cashews.png", 4.5, 50),
            (7, "Exotic Mixed Berries", "dried-fruits", 220, "A premium blend of goji berries, cranberries, and black raisins.", "assets/almonds.png", 4.8, 50),
            (8, "Royal Shahi Dry Fruit Box", "gift-boxes", 2499, "A luxury curation of our finest 8 premium dry fruits and nuts.", "assets/hero-nuts.png", 5.0, 50)
        ]
        conn.executemany('INSERT INTO products (id, name, category, price, description, image, rating, stock_quantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', initial_products)
    
    conn.commit()
    conn.close()

# Initialize database on start
init_db()

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    full_name = data.get('fullName')
    phone = data.get('phone')
    password = data.get('password')
    profile_img = data.get('profileImg', 'assets/default-avatar.png')

    if not username or not password:
        return jsonify({'success': False, 'message': 'Username and password are required.'}), 400

    hashed_password = generate_password_hash(password)

    conn = get_db_connection()
    try:
        conn.execute(
            'INSERT INTO users (username, full_name, phone, password, profile_img) VALUES (?, ?, ?, ?, ?)',
            (username, full_name, phone, hashed_password, profile_img)
        )
        conn.commit()
        return jsonify({'success': True, 'message': 'Registration successful!'})
    except sqlite3.IntegrityError:
        return jsonify({'success': False, 'message': 'Username already exists.'}), 400
    finally:
        conn.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({'success': False, 'message': 'Username and password are required.'}), 400

    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()
    conn.close()

    if user and check_password_hash(user['password'], password):
        session['user_id'] = user['id']
        user_data = {
            'username': user['username'],
            'fullName': user['full_name'],
            'phone': user['phone'],
            'profileImg': user['profile_img']
        }
        return jsonify({'success': True, 'message': 'Login successful!', 'user': user_data})
    else:
        return jsonify({'success': False, 'message': 'Invalid username or password.'}), 401

@app.route('/api/user', methods=['GET'])
def get_user():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'success': False, 'message': 'Not authenticated.'}), 401

    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()

    if user:
        user_data = {
            'username': user['username'],
            'fullName': user['full_name'],
            'phone': user['phone'],
            'profileImg': user['profile_img']
        }
        return jsonify({'success': True, 'user': user_data})
    else:
        return jsonify({'success': False, 'message': 'User not found.'}), 404

@app.route('/api/products', methods=['GET'])
def get_products():
    conn = get_db_connection()
    products = conn.execute('SELECT * FROM products').fetchall()
    conn.close()
    
    result = []
    for p in products:
        result.append({
            'id': p['id'],
            'name': p['name'],
            'category': p['category'],
            'price': p['price'],
            'description': p['description'],
            'image': p['image'],
            'rating': p['rating'],
            'stock': p['stock_quantity']
        })
    return jsonify(result)

@app.route('/api/orders', methods=['POST'])
def create_order():
    user_id = session.get('user_id')
    data = request.json
    
    # In a professional app, we generate IDs on the server
    import uuid
    import time
    order_id = f"ORD-SSB-{int(time.time())}"
    
    full_name = data.get('fullName')
    phone = data.get('phone')
    address = data.get('address')
    pincode = data.get('pincode')
    payment_method = data.get('paymentMethod')
    upi_reference = data.get('upiReference')
    items = data.get('items', []) # Should be [{id: 1, quantity: 2}]

    if not full_name or not address or not items:
        return jsonify({'success': False, 'message': 'Missing mandatory shipping details.'}), 400

    conn = get_db_connection()
    try:
        # Calculate Total on server using DB prices (Secure)
        total_recalculated = 0
        order_items_data = []
        for item in items:
            p_id = item.get('id')
            qty = item.get('quantity', 1)
            # Fetch product price AND stock level
            product = conn.execute('SELECT price, name, stock_quantity FROM products WHERE id = ?', (p_id,)).fetchone()
            if product:
                # Check Stock
                if product['stock_quantity'] < qty:
                    return jsonify({'success': False, 'message': f"Sorry, only {product['stock_quantity']} units of {product['name']} left in stock."}), 400
                
                price = product['price']
                total_recalculated += price * qty
                order_items_data.append((order_id, p_id, qty, price))
                
                # Update Stock
                conn.execute('UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?', (qty, p_id))

        payment_status = 'PENDING'
        if payment_method == 'cod':
            payment_status = 'CASH_ON_DELIVERY'
        
        timestamp = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())

        # Save Order
        conn.execute(
            '''INSERT INTO orders (id, user_id, full_name, phone, address, pincode, total_amount, status, payment_method, payment_status, upi_reference, timestamp) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
            (order_id, user_id, full_name, phone, address, pincode, total_recalculated, 'confirmed', payment_method, payment_status, upi_reference, timestamp)
        )

        # Save Order Items
        conn.executemany(
            'INSERT INTO order_items (order_id, product_id, quantity, price_per_unit) VALUES (?, ?, ?, ?)',
            order_items_data
        )

        conn.commit()
        return jsonify({
            'success': True, 
            'message': 'Order placed successfully!', 
            'orderId': order_id, 
            'total': total_recalculated
        })
    except Exception as e:
        print(f"Order error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        conn.close()

@app.route('/api/orders', methods=['GET'])
def get_orders():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'success': False, 'message': 'Not authenticated.'}), 401

    conn = get_db_connection()
    # Join with items if possible, or just return basic order info
    orders = conn.execute('''
        SELECT o.*, 
               (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count 
        FROM orders o 
        WHERE o.user_id = ? 
        ORDER BY o.timestamp DESC
    ''', (user_id,)).fetchall()
    conn.close()

    orders_list = []
    for row in orders:
        orders_list.append({
            'id': row['id'],
            'fullName': row['full_name'],
            'phone': row['phone'],
            'address': row['address'],
            'pincode': row['pincode'],
            'total': row['total_amount'],
            'itemsCount': row['item_count'],
            'status': row['status'],
            'paymentMethod': row['payment_method'],
            'paymentStatus': row['payment_status'],
            'timestamp': row['timestamp']
        })
    
    return jsonify({'success': True, 'orders': orders_list})

@app.route('/api/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'success': True, 'message': 'Logged out successfully!'})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=True, host='0.0.0.0', port=port)
