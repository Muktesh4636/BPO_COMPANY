# Pravoo BPO Website

A professional Business Process Outsourcing company website with Django backend for contact form handling.

## Features

- Modern, responsive design
- Contact form with Django backend integration
- Email notifications for form submissions
- Database storage for all messages
- Django Admin panel for message management
- Professional BPO service showcase

## Setup Instructions

### 1. Install Python Dependencies

```bash
pip3 install -r requirements.txt
```

Or install individually:
```bash
pip3 install django djangorestframework django-cors-headers python-dotenv
```

### 2. Configure Email Settings

Create a `.env` file in the root directory:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
RECEIVER_EMAIL=mukteshreddy4636@gmail.com
```

**Important:** For Gmail, you need to:
1. Enable 2-Step Verification on your Google account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the App Password (not your regular password) in `EMAIL_PASS`

### 3. Run Database Migrations

```bash
python3 manage.py migrate
```

### 4. Create Superuser (Optional - for admin panel)

```bash
python3 manage.py createsuperuser
```

### 5. Start the Django Backend Server

```bash
python3 manage.py runserver 8000
```

The backend server will run on `http://localhost:8000`

### 6. Start the Frontend Server

In a separate terminal, start the frontend:

```bash
python3 -m http.server 8001
```

Or use any other static file server.

## API Endpoints

### POST `/api/contact/`
Submit contact form data.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "message": "Hello, I'm interested in your services."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Thank you for your message! We will get back to you soon.",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "message": "Hello, I'm interested in your services.",
    "created_at": "2024-01-14T10:00:00Z"
  }
}
```

### GET `/api/messages/`
Get all submitted messages (for admin purposes).

### GET `/api/health/`
Health check endpoint.

## Django Admin Panel

Access the admin panel at: `http://localhost:8000/admin/`

- Login with your superuser credentials
- View and manage all contact form submissions
- Search and filter messages

## File Structure

```
BPO/
├── index.html              # Main HTML file
├── styles.css              # CSS styles
├── script.js               # Frontend JavaScript
├── manage.py               # Django management script
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables (create this)
├── db.sqlite3              # SQLite database (created after migration)
├── backend/                # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── contact/                # Contact app
│   ├── models.py           # ContactMessage model
│   ├── views.py            # API views
│   ├── serializers.py      # DRF serializers
│   ├── urls.py             # Contact URLs
│   └── admin.py            # Admin configuration
└── README.md               # This file
```

## Testing

1. Fill out the contact form on the website (http://localhost:8001)
2. Submit the form
3. Check your email (the one set in `RECEIVER_EMAIL`) for the notification
4. Check the Django admin panel (http://localhost:8000/admin/) to see stored messages
5. Check the server console for logs

## Troubleshooting

- **Email not sending:** Make sure you're using an App Password for Gmail, not your regular password
- **CORS errors:** Make sure the backend server is running on port 8000 and CORS is configured
- **Form not submitting:** Check browser console for errors and ensure backend is running
- **Database errors:** Run `python3 manage.py migrate` to create database tables

## Production Deployment

For production:
1. Set `DEBUG = False` in `backend/settings.py`
2. Update `ALLOWED_HOSTS` with your domain
3. Use a production database (PostgreSQL recommended)
4. Set up proper static file serving
5. Use environment variables for sensitive data
6. Set up HTTPS for secure data transmission
7. Configure proper email backend (SMTP or service like SendGrid)

## Notes

- Messages are stored in SQLite database by default (can be changed to PostgreSQL/MySQL)
- All form submissions are saved to the database automatically
- Email notifications are sent to the email specified in `RECEIVER_EMAIL`
- You can view all messages in the Django admin panel
