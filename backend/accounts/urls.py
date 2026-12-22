from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import DashboardSummaryView, LoginView, ProfileView, RegisterView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('dashboard/', DashboardSummaryView.as_view(), name='dashboard-summary'),
]
