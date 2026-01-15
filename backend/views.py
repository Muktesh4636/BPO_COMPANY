from django.shortcuts import render
from django.http import HttpResponse
import os
from django.conf import settings

def serve_index(request):
    """Serve the index.html file"""
    index_path = os.path.join(settings.BASE_DIR, 'index.html')
    try:
        with open(index_path, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read(), content_type='text/html')
    except FileNotFoundError:
        return HttpResponse('index.html not found', status=404)

