"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
import os
from .views import serve_index

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('contact.urls')),
    path('index.html', serve_index, name='index'),
    path('', serve_index, name='home'),
]

# Serve static files in development
if settings.DEBUG:
    from django.views.static import serve
    from django.urls import re_path
    
    urlpatterns += [
        re_path(r'^styles\.css$', serve, {'document_root': settings.BASE_DIR, 'path': 'styles.css'}),
        re_path(r'^script\.js$', serve, {'document_root': settings.BASE_DIR, 'path': 'script.js'}),
        re_path(r'^imags/(?P<path>.*)$', serve, {'document_root': os.path.join(settings.BASE_DIR, 'imags')}),
        re_path(r'^contact/(?P<path>.*)$', serve, {'document_root': os.path.join(settings.BASE_DIR, 'contact')}),
    ]
