from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny
from rest_framework.authentication import SessionAuthentication
from rest_framework.response import Response
from django.core.mail import send_mail
from django.conf import settings
from .models import ContactMessage
from .serializers import ContactMessageSerializer

@api_view(['POST', 'OPTIONS'])
@authentication_classes([])  # No authentication required
@permission_classes([AllowAny])  # Allow all requests
def contact_form(request):
    """
    Handle contact form submissions
    """
    try:
        # Log incoming request
        print(f"=== NEW CONTACT FORM SUBMISSION ===")
        print(f"Request data: {request.data}")
        print(f"Request method: {request.method}")
        
        serializer = ContactMessageSerializer(data=request.data)
        
        if serializer.is_valid():
            # Save the message to database FIRST (this is the most important part)
            try:
                message = serializer.save()
                print(f"✓✓✓ MESSAGE SAVED TO DATABASE - ID: {message.id}")
                print(f"   Name: {message.name}")
                print(f"   Email: {message.email}")
                print(f"   Message ID in DB: {message.id}")
            except Exception as save_error:
                print(f"✗✗✗ ERROR SAVING TO DATABASE: {save_error}")
                import traceback
                print(traceback.format_exc())
                raise  # Re-raise to be caught by outer exception handler
            
            # Send email notification (optional - won't fail if email fails)
            email_sent = False
            
            # Only try to send email if email is configured
            if settings.EMAIL_HOST_USER and settings.EMAIL_HOST_USER != 'your-email@gmail.com':
                try:
                    subject = f'New Contact Form Submission from {message.name} - Pravoo BPO'
                    email_message = f"""
New Contact Form Submission

Name: {message.name}
Email: {message.email}
Phone: {message.phone or 'Not provided'}

Message:
{message.message}

---
Submitted at: {message.created_at.strftime('%Y-%m-%d %H:%M:%S')}
                    """
                    
                    send_mail(
                        subject,
                        email_message,
                        settings.EMAIL_HOST_USER,
                        [settings.RECEIVER_EMAIL],
                        fail_silently=True,  # Don't raise exception if email fails
                    )
                    email_sent = True
                except Exception as e:
                    # Log error but don't fail the request - message is already saved
                    print(f"Email sending failed (message still saved): {e}")
            else:
                print("Email not configured. Message saved to database only.")
            
            # Always return success if message was saved
            return Response({
                'success': True,
                'message': 'Thank you for your message! We will get back to you soon.',
                'data': serializer.data,
                'email_sent': email_sent
            }, status=status.HTTP_201_CREATED)
        else:
            # Validation errors
            return Response({
                'success': False,
                'error': 'Invalid data',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        # Log the full error for debugging
        import traceback
        error_trace = traceback.format_exc()
        print(f"Unexpected error in contact_form: {e}")
        print(error_trace)
        print(f"Request data: {request.data}")
        print(f"Request method: {request.method}")
        print(f"Request MIME type: {request.content_type}")
        
        # Return error response with more details
        return Response({
            'success': False,
            'error': 'An error occurred while processing your request',
            'message': str(e),
            'error_type': type(e).__name__
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_messages(request):
    """
    Get all contact messages (for admin purposes)
    """
    messages = ContactMessage.objects.all()
    serializer = ContactMessageSerializer(messages, many=True)
    return Response({
        'success': True,
        'count': messages.count(),
        'messages': serializer.data
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """
    Health check endpoint
    """
    return Response({
        'success': True,
        'message': 'Django backend is running',
        'status': 'healthy'
    })
