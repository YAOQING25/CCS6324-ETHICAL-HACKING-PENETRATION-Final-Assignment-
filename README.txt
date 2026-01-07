# TechNovation E-Commerce - Vulnerable Web Application
## Educational Security Testing Environment

**⚠️ WARNING: This application contains intentional security vulnerabilities for educational purposes only. DO NOT deploy to production or expose to the internet.**

---

## Quick Setup Guide

### Prerequisites
- PHP 7.4 or higher
- MySQL 5.7 or higher / MariaDB 10.3+
- Apache web server (XAMPP, WAMP, or native installation)
- Web browser

### Installation Steps

#### 1. Database Setup

**Option A - Using MySQL Command Line:**
```bash
mysql -u root -p < database/schema.sql
```

**Option B - Using phpMyAdmin:**
1. Open phpMyAdmin in your browser
2. Create new database: `technovation_ecommerce`
3. Import the file: `database/schema.sql`

**Option C - Manual Setup:**
```sql
-- Run these commands in MySQL:
CREATE DATABASE technovation_ecommerce;
USE technovation_ecommerce;
-- Then paste contents of schema.sql
```

#### 2. Configure Database Connection

Edit `config.php` and update database credentials if needed:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');           // Change if different
define('DB_PASS', '');               // Your MySQL password
define('DB_NAME', 'technovation_ecommerce');
```

#### 3. Web Server Setup

**Option A - Using XAMPP/WAMP:**
1. Copy the entire `webapp` folder to `htdocs/` (XAMPP) or `www/` (WAMP)
2. Start Apache and MySQL services
3. Access: `http://localhost/webapp/`

**Option B - Using PHP Built-in Server (for testing):**
```bash
cd "e:\Degree - Y3 Sem3\Ethical Hacking\Final Assignment\webapp"
php -S localhost:8000
```
Access: `http://localhost:8000/`

**Option C - Using Apache Virtual Host (Recommended for VM):**
```apache
<VirtualHost *:80>
    ServerName technovation.local
    DocumentRoot "e:/Degree - Y3 Sem3/Ethical Hacking/Final Assignment/webapp"
    <Directory "e:/Degree - Y3 Sem3/Ethical Hacking/Final Assignment/webapp">
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

#### 4. Test the Application

**Default Credentials:**
- Admin: `admin` / `admin123`
- User: `testuser` / `password123`

**Available URLs:**
- Homepage: `http://localhost/webapp/` or `http://localhost:8000/`
- Login: `http://localhost/webapp/login.php`
- Admin Panel: `http://localhost/webapp/admin/dashboard.php`
- API Endpoint: `http://localhost/webapp/api/index.php?endpoint=products`
- Debug Info: `http://localhost/webapp/api/index.php?endpoint=debug`

---

## Application Features

### User Features
✅ User registration and login  
✅ Product browsing and search  
✅ Product details with reviews  
✅ Shopping cart management  
✅ Checkout process  

### Admin Features
✅ Admin dashboard with statistics  
✅ Product management (CRUD)  
✅ Order management  
✅ User management  

### API Endpoints
✅ `/api/index.php?endpoint=products` - List all products  
✅ `/api/index.php?endpoint=product&id=1` - Get product by ID  
✅ `/api/index.php?endpoint=login` - User login (POST)  
✅ `/api/index.php?endpoint=cart` - Add to cart (POST)  
✅ `/api/index.php?endpoint=debug` - Debug information  

---

## Intentional Vulnerabilities

### OWASP Top 10 Vulnerabilities (Web Application Layer)

#### 1. SQL Injection (A03:2021 - Injection)
**Location:** Multiple locations
- `login.php` - Lines 14-15: Login authentication
- `index.php` - Lines 8-11: Product search
- `product.php` - Line 10: Product details
- `admin/products.php` - Lines 23, 36, 43: Product management
- All API endpoints in `api/index.php`

**How to Test:**
```sql
-- Login bypass:
Username: admin' --
Password: anything

-- Search injection:
Search: ' UNION SELECT id,username,password,email,0,created_at FROM users --
```

#### 2. Cross-Site Scripting (XSS) (A03:2021 - Injection)
**Location:** `product.php` - Line 82
- Product comments/reviews are displayed without sanitization

**How to Test:**
```javascript
// Post this as a review:
<script>alert('XSS Vulnerability!');</script>
<img src=x onerror="alert('Stored XSS')">
```

#### 3. Broken Authentication (A07:2021 - Identification and Authentication Failures)
**Location:** Multiple locations
- `config.php` - Lines 9-11: Weak session configuration
- `register.php` - Line 9: Plain text password storage
- `functions.php` - Lines 8-12: Weak admin bypass via GET parameter
- `api/index.php` - Line 67: Weak token generation (MD5)

**How to Test:**
```
-- Admin bypass:
http://localhost/webapp/admin/dashboard.php?admin_override=1

-- Session fixation:
Set your own session ID before login
```

#### 4. Security Misconfiguration (A05:2021)
**Location:** Multiple locations
- `config.php` - Lines 24-28: Debug mode enabled
- `api/index.php` - Lines 104-116: Debug endpoint exposes sensitive info
- `views/footer.php` - Line 6: Debug link visible to all users

**How to Test:**
```
Visit: http://localhost/webapp/api/index.php?endpoint=debug
```

#### 5. Broken Access Control (A01:2021)
**Location:** 
- `functions.php` - Admin bypass with `?admin_override=1`
- No CSRF protection on any forms
- API endpoints have no authentication

**How to Test:**
```
-- Access admin panel without login:
http://localhost/webapp/admin/dashboard.php?admin_override=1
```

---

## Network & Infrastructure Vulnerabilities

These must be configured separately on your VM/server environment:

### Network Vulnerabilities (To Be Implemented on Server)

#### 1. Open Ports
**Implementation:**
- Expose MySQL port 3306 to network
- Run FTP service on port 21
- Enable Telnet on port 23

**Linux Commands:**
```bash
# Check open ports
sudo netstat -tulpn

# Open MySQL to network
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
# Change bind-address = 0.0.0.0

# Install and run FTP
sudo apt install vsftpd
sudo systemctl start vsftpd
```

#### 2. Weak Protocols
**Implementation:**
- Use HTTP instead of HTTPS
- Enable FTP instead of SFTP
- Use Telnet instead of SSH

---

## Operating System Vulnerabilities

### OS Vulnerabilities (To Be Implemented on Server)

#### 1. Weak File Permissions
**Linux Commands:**
```bash
# Make config.php world-readable
chmod 644 config.php

# Make uploads directory world-writable
mkdir uploads
chmod 777 uploads
```

#### 2. Privilege Escalation
**Implementation:**
- Add vulnerable sudo configuration
- Use outdated OS packages

**Linux Commands:**
```bash
# Add vulnerable sudoers entry (DANGEROUS - VM only!)
echo "www-data ALL=(ALL) NOPASSWD: /bin/cat" | sudo tee -a /etc/sudoers

# Check for unpatched vulnerabilities
sudo apt list --upgradable
```

---

## Wireless Vulnerabilities

### Wireless Security Issues (To Be Implemented)

#### 1. Weak WPA2 Configuration
**Implementation:**
- Set up wireless AP with weak password
- SSID: `TechNovation-WiFi`
- Password: `password123`
- Enable WPS

**Testing:**
```bash
# Capture handshake (Kali Linux)
sudo airmon-ng start wlan0
sudo airodump-ng wlan0mon
sudo airodump-ng -c [channel] --bssid [BSSID] -w capture wlan0mon

# Crack password
aircrack-ng -w wordlist.txt capture-01.cap
```

---

## Vulnerability Testing Checklist

### SQL Injection Tests
- [ ] Login bypass with `admin' --`
- [ ] Search field injection
- [ ] Product ID manipulation
- [ ] Admin panel injections

### XSS Tests
- [ ] Stored XSS via product comments
- [ ] Reflected XSS in search results
- [ ] DOM-based XSS possibilities

### Authentication Tests
- [ ] Admin bypass via GET parameter
- [ ] Session fixation
- [ ] Session cookie theft (no HttpOnly)
- [ ] Password retrieval (plain text storage)

### Authorization Tests
- [ ] Access admin panel without proper auth
- [ ] API access without authentication
- [ ] CSRF attack possibilities

### Information Disclosure
- [ ] Debug endpoint access
- [ ] Error message verbosity
- [ ] Database credentials in config

---

## Security Testing Tools

### Recommended Tools:
- **Burp Suite** - Web vulnerability scanner
- **OWASP ZAP** - Automated security testing
- **SQLMap** - SQL injection exploitation
- **Nmap** - Network scanning
- **Metasploit** - Penetration testing framework
- **Wireshark** - Network traffic analysis
- **Aircrack-ng** - Wireless security testing

---

## Documentation for Assignment

### Files to Include in Report:

1. **Network Topology Diagram**
   - Show all VMs, network segments, services
   - Use draw.io or similar tool

2. **Vulnerability Matrix**
   - Create table with all vulnerabilities
   - Include location, type, impact, exploitation method

3. **Setup Instructions**
   - This README serves as setup documentation
   - Add VM-specific configuration details

4. **Technology Stack Document**
   - List all technologies used
   - Version numbers
   - Architecture diagram

---

## Project Structure

```
webapp/
├── admin/                  # Admin panel
│   ├── dashboard.php      # Admin dashboard
│   ├── products.php       # Product management
│   └── orders.php         # Order management
├── api/                   # API endpoints
│   └── index.php          # Main API handler
├── database/              # Database files
│   └── schema.sql         # Database schema
├── public/                # Static assets
│   └── style.css          # Styles
├── views/                 # View templates
│   ├── header.php         # Main header
│   ├── footer.php         # Main footer
│   ├── admin_header.php   # Admin header
│   └── admin_footer.php   # Admin footer
├── config.php             # Configuration (VULNERABLE)
├── functions.php          # Helper functions
├── index.php              # Homepage
├── login.php              # Login page (VULNERABLE)
├── register.php           # Registration (VULNERABLE)
├── logout.php             # Logout handler
├── product.php            # Product details (VULNERABLE)
├── cart.php               # Shopping cart
├── checkout.php           # Checkout process
└── README.txt             # This file
```

---

## Support & Contact

For questions about this educational project, refer to your course instructor or teaching assistant.

**Remember:** This is for EDUCATIONAL PURPOSES ONLY in a controlled lab environment!
