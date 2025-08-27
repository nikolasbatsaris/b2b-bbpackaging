from django.contrib import admin
from django.urls import path, include
from django.shortcuts import render
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.auth import views as auth_views

# Views rendered from templates
def landing(request):
    return render(request, 'landing.html')

def stores_index(request):
    # index.html reads data from context or falls back to JS defaults
    # pass a list named "stores" later if you want server-side rendering
    return render(request, 'index.html')

urlpatterns = [
    # Public pages
    path('', landing, name='home'),                 # landing page (public)
    path('stores/', stores_index, name='index'),    # store selector (post-login target)

    # Auth
    path('login/',  auth_views.LoginView.as_view(template_name='login.html'), name='login'),
    path('logout/', auth_views.LogoutView.as_view(next_page='home'), name='logout'),

    # Optional: built-in password reset/confirm/done views
    path('accounts/', include('django.contrib.auth.urls')),

    # Admin
    path('admin/', admin.site.urls),
]

# Serve /static/ in dev
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
