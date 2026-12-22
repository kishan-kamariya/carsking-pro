from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import UserProfile


class UserSummarySerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    phone = serializers.CharField(source='profile.phone', read_only=True, default='')
    city = serializers.CharField(source='profile.city', read_only=True, default='')
    role = serializers.CharField(source='profile.role', read_only=True, default='buyer')
    is_verified = serializers.BooleanField(source='profile.is_verified', read_only=True, default=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'full_name', 'phone', 'city', 'role', 'is_verified']

    def get_full_name(self, obj):
        name = f"{obj.first_name} {obj.last_name}".strip()
        return name or obj.username


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    phone = serializers.CharField(required=False, allow_blank=True, default='')
    city = serializers.CharField(required=False, allow_blank=True, default='Ahmedabad')
    state = serializers.CharField(required=False, allow_blank=True, default='Gujarat')
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES, default='both')

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'password', 'phone', 'city', 'state', 'role']

    def validate_email(self, value):
        if value and User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def create(self, validated_data):
        phone = validated_data.pop('phone', '')
        city = validated_data.pop('city', 'Ahmedabad')
        state = validated_data.pop('state', 'Gujarat')
        role = validated_data.pop('role', 'both')
        password = validated_data.pop('password')

        user = User.objects.create_user(password=password, **validated_data)
        UserProfile.objects.create(
            user=user,
            phone=phone,
            city=city,
            state=state,
            role=role,
        )
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', required=False)
    first_name = serializers.CharField(source='user.first_name', required=False, allow_blank=True)
    last_name = serializers.CharField(source='user.last_name', required=False, allow_blank=True)
    full_name = serializers.SerializerMethodField()
    is_staff = serializers.BooleanField(source='user.is_staff', read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'role', 'bio', 'address', 'city', 'state', 'pin_code',
            'is_verified', 'is_staff', 'profile_image', 'created_at', 'updated_at',
        ]
        read_only_fields = ['is_verified', 'created_at', 'updated_at']

    def get_full_name(self, obj):
        name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return name or obj.user.username

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        user = instance.user
        for attr, value in user_data.items():
            setattr(user, attr, value)
        if user_data:
            user.save()
        return super().update(instance, validated_data)


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        username_or_email = attrs.get('username', '')
        if '@' in username_or_email:
            matched_user = User.objects.filter(email__iexact=username_or_email).first()
            if matched_user:
                attrs['username'] = matched_user.username
        data = super().validate(attrs)
        profile, _ = UserProfile.objects.get_or_create(user=self.user)
        data['user'] = UserProfileSerializer(profile).data
        return data
