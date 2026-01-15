#!/usr/bin/env python3
"""Script to verify admin panel can see messages"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from contact.models import ContactMessage
from django.contrib import admin

print("=" * 50)
print("ADMIN PANEL VERIFICATION")
print("=" * 50)

# Check if model is registered
print(f"\n1. ContactMessage registered in admin: {ContactMessage in admin.site._registry}")

# Count messages
count = ContactMessage.objects.count()
print(f"\n2. Total messages in database: {count}")

# Show all messages
if count > 0:
    print("\n3. All messages:")
    for msg in ContactMessage.objects.all().order_by('-id'):
        print(f"   - ID {msg.id}: {msg.name} ({msg.email}) - {msg.created_at}")
else:
    print("\n3. No messages found in database!")

print("\n" + "=" * 50)
print("To view in admin panel:")
print("1. Go to: http://localhost:8000/admin/")
print("2. Login with: muktesh / *Hacker4636*")
print("3. Click on 'Contact Messages'")
print("=" * 50)

