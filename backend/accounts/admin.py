from django.contrib import admin
from .models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'city', 'phone', 'is_verified', 'created_at')
    list_filter = ('role', 'is_verified', 'state')
    search_fields = ('user__username', 'user__email', 'city', 'phone')
