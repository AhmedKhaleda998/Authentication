import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { apiService } from '../services/api';

// Mock the API service
jest.mock('../services/api');
const mockApiService = apiService as jest.Mocked<typeof apiService>;

// Test component to access auth context
const TestComponent = () => {
  const { user, signin, signup, logout, isAuthenticated, loading } = useAuth();

  return (
    <div>
      <div data-testid="loading">{loading ? 'loading' : 'not-loading'}</div>
      <div data-testid="authenticated">{isAuthenticated ? 'authenticated' : 'not-authenticated'}</div>
      <div data-testid="user">{user ? user.name : 'no-user'}</div>
      <button onClick={() => signin({ email: 'test@example.com', password: 'password' })}>
        Sign In
      </button>
      <button onClick={() => signup({ email: 'test@example.com', name: 'Test User', password: 'password' })}>
        Sign Up
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('should provide initial state', () => {
    renderWithRouter(<TestComponent />);

    expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
    expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
    expect(screen.getByTestId('user')).toHaveTextContent('no-user');
  });

  it('should load user from localStorage on mount', () => {
    const mockUser = {
      _id: 'user-id',
      email: 'test@example.com',
      name: 'Test User',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem('auth_token', 'mock-token');
    localStorage.setItem('user_data', JSON.stringify(mockUser));

    renderWithRouter(<TestComponent />);

    expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
    expect(screen.getByTestId('user')).toHaveTextContent('Test User');
  });

  it('should handle signup successfully', async () => {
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

    renderWithRouter(<TestComponent />);

    await user.click(screen.getByText('Sign Up'));

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
    });
    expect(screen.getByTestId('user')).toHaveTextContent('Test User');

    expect(localStorage.getItem('auth_token')).toBe('mock-token');
    expect(JSON.parse(localStorage.getItem('user_data') || '{}')).toEqual(mockResponse.user);
  });

  it('should handle signin successfully', async () => {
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

    renderWithRouter(<TestComponent />);

    await user.click(screen.getByText('Sign In'));

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
    });
    expect(screen.getByTestId('user')).toHaveTextContent('Test User');
  });

  it('should handle logout', async () => {
    const user = userEvent.setup();
    const mockUser = {
      _id: 'user-id',
      email: 'test@example.com',
      name: 'Test User',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem('auth_token', 'mock-token');
    localStorage.setItem('user_data', JSON.stringify(mockUser));

    mockApiService.logout.mockResolvedValue({ message: 'Logged out' });

    renderWithRouter(<TestComponent />);

    // Initially authenticated
    expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');

    await user.click(screen.getByText('Logout'));

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
    });
    expect(screen.getByTestId('user')).toHaveTextContent('no-user');

    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(localStorage.getItem('user_data')).toBeNull();
  });
});