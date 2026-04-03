import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'tourism_project.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import Category, Destination

def create_data():
    # Create User
    if not User.objects.filter(username='admin').exists():
        User.objects.create_superuser('admin', 'admin@example.com', 'adminpass')
        print("Superuser 'admin' created.")
    else:
        print("Superuser 'admin' already exists.")

    # Create Categories
    cat_beach, _ = Category.objects.get_or_create(name='Beaches', description='Sandy shores')
    cat_mountain, _ = Category.objects.get_or_create(name='Mountains', description='High peaks')

    # Create Destinations
    if not Destination.objects.filter(name='Sunny Beach').exists():
        Destination.objects.create(
            name='Sunny Beach',
            description='A beautiful sunny beach.',
            category=cat_beach,
            price=100.00,
            latitude=10.0,
            longitude=20.0
        )
        print("Destination 'Sunny Beach' created.")

    if not Destination.objects.filter(name='Snowy Peak').exists():
        Destination.objects.create(
            name='Snowy Peak',
            description='A cold snowy mountain.',
            category=cat_mountain,
            price=200.00,
            latitude=15.0,
            longitude=25.0
        )
        print("Destination 'Snowy Peak' created.")

if __name__ == '__main__':
    create_data()
