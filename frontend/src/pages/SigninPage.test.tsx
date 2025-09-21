import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import SigninPage from './SigninPage';
import { AuthProvider } from '../contexts/AuthContext';
import { apiService } from '../services/api';

// Mock the API service
jest.mock('../services/api');
const mockApiService = apiService as jest.Mocked<typeof apiService>;

// Mock react-router-dom navigation
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('SigninPage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('should render signin form correctly', () => {
    renderWithProviders(<SigninPage />);

    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByText(/create a new account/i)).toBeInTheDocument();
  });

  it('should validate form fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SigninPage />);

    // Try to submit empty form
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/please provide a valid email address/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it('should validate email format', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SigninPage />);

    await user.type(screen.getByLabelText(/email/i), 'invalid-email');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/please provide a valid email address/i)).toBeInTheDocument();
    });
  });

  it('should handle successful signin', async () => {
    const user = userEvent.setup();
    const mockResponse = {
      user: {
        _id: 'user-id',
        email: 'test@example.com',
        name: 'Test User',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      access_token: 'mock-token',
    };

    mockApiService.signin.mockResolvedValue(mockResponse);
    renderWithProviders(<SigninPage />);

    // Fill in the form
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockApiService.signin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    expect(mockNavigate).toHaveBeenCalledWith('/app');
  });

  it('should handle signin error', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Invalid credentials';

    mockApiService.signin.mockRejectedValue(new Error(errorMessage));
    renderWithProviders(<SigninPage />);

    // Fill in the form
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('An unexpected error occurred')).toBeInTheDocument();
    });
  });

  it('should show loading state during signin', async () => {
    const user = userEvent.setup();
    
    // Mock a slow response
    mockApiService.signin.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    renderWithProviders(<SigninPage />);

    // Fill in the form
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    // Check for loading state
    expect(screen.getByRole('button', { name: /signing in/i })).toBeInTheDocument();
  });

  it('should navigate to signup page when link is clicked', () => {
    renderWithProviders(<SigninPage />);

    const signupLink = screen.getByText(/create a new account/i);
    expect(signupLink).toHaveAttribute('href', '/signup');
  });
});