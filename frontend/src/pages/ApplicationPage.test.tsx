import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import ApplicationPage from './ApplicationPage';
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
  const mockUser = {
    _id: 'user-id',
    email: 'test@example.com',
    name: 'Test User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Set up authenticated state
  localStorage.setItem('auth_token', 'mock-token');
  localStorage.setItem('user_data', JSON.stringify(mockUser));

  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('ApplicationPage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('should render application page correctly for authenticated user', () => {
    renderWithProviders(<ApplicationPage />);

    expect(screen.getByText('Welcome to the application.')).toBeInTheDocument();
    expect(screen.getByText('Hello, Test User')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
  });

  it('should display user information correctly', () => {
    renderWithProviders(<ApplicationPage />);

    expect(screen.getByText(/full name/i)).toBeInTheDocument();
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText(/email address/i)).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText(/member since/i)).toBeInTheDocument();
  });

  it('should handle logout successfully', async () => {
    const user = userEvent.setup();
    mockApiService.logout.mockResolvedValue({ message: 'Logged out' });
    
    renderWithProviders(<ApplicationPage />);

    await user.click(screen.getByRole('button', { name: /logout/i }));

    await waitFor(() => {
      expect(mockApiService.logout).toHaveBeenCalled();
    });

    expect(mockNavigate).toHaveBeenCalledWith('/signin');
  });

  it('should format member since date correctly', () => {
    renderWithProviders(<ApplicationPage />);

    expect(screen.getByText(/member since/i)).toBeInTheDocument();
    
    // Check that the date is formatted (should contain a readable date)
    expect(screen.getByText(/20\/09\/2025/)).toBeInTheDocument();
  });
});