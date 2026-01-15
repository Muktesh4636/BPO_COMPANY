import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

username = 'muktesh'
password = '*Hacker4636*'
email = 'mukteshreddy4636@gmail.com'

if User.objects.filter(username=username).exists():
    print(f"User '{username}' already exists. Updating password...")
    user = User.objects.get(username=username)
    user.set_password(password)
    user.is_staff = True
    user.is_superuser = True
    user.save()
    print(f"Password updated for user '{username}'")
else:
    User.objects.create_superuser(
        username=username,
        email=email,
        password=password
    )
    print(f"Superuser '{username}' created successfully!")

print(f"\nLogin credentials:")
print(f"Username: {username}")
print(f"Password: {password}")
print(f"\nAdmin URL: http://localhost:8000/admin/")

