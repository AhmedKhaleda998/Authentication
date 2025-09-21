import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import SignupPage from './SignupPage';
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

describe('SignupPage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('should render signup form correctly', () => {
    renderWithProviders(<SignupPage />);

    expect(screen.getByText('Create your account')).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    expect(screen.getByText(/sign in to your existing account/i)).toBeInTheDocument();
  });

  it('should validate form fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignupPage />);

    // Try to submit empty form
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/name must be at least 3 characters/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/please provide a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/password must be at least 8 characters long/i)).toBeInTheDocument();
  });

  it('should validate email format', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignupPage />);

    await user.type(screen.getByLabelText(/email/i), 'invalid-email');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/please provide a valid email address/i)).toBeInTheDocument();
    });
  });

  it('should validate password length', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignupPage />);

    await user.type(screen.getByLabelText(/password/i), '123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/password must be at least 8 characters long/i)).toBeInTheDocument();
    });
  });

  it('should handle successful signup', async () => {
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

    mockApiService.signup.mockResolvedValue(mockResponse);
    renderWithProviders(<SignupPage />);

    // Fill in the form
    await user.type(screen.getByLabelText(/name/i), 'Test User');
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockApiService.signup).toHaveBeenCalledWith({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      });
    });

    expect(mockNavigate).toHaveBeenCalledWith('/app');
  });

  it('should handle signup error', async () => {
    const user = userEvent.setup();
    const errorMessage = 'An unexpected error occurred';

    mockApiService.signup.mockRejectedValue(new Error(errorMessage));
    renderWithProviders(<SignupPage />);

    // Fill in the form
    await user.type(screen.getByLabelText(/name/i), 'Test User');
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('should show loading state during signup', async () => {
    const user = userEvent.setup();
    
    // Mock a slow response
    mockApiService.signup.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    renderWithProviders(<SignupPage />);

    // Fill in the form
    await user.type(screen.getByLabelText(/name/i), 'Test User');
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /create account/i }));

    // Check for loading state
    expect(screen.getByRole('button', { name: /creating account/i })).toBeInTheDocument();
  });

  it('should navigate to signin page when link is clicked', () => {
    renderWithProviders(<SignupPage />);

    const signinLink = screen.getByText(/sign in to your existing account/i);
    expect(signinLink).toHaveAttribute('href', '/signin');
  });
});