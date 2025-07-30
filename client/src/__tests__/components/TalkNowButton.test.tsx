import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TalkNowButton from '../../components/home/TalkNowButton';
import { AppProvider } from '../../contexts/AppContext';

// Mock wouter
const mockNavigate = jest.fn();
jest.mock('wouter', () => ({
  useLocation: () => ['/test', mockNavigate]
}));

// Mock AppContext
const mockSetActiveTab = jest.fn();
jest.mock('../../contexts/AppContext', () => ({
  useApp: () => ({
    setActiveTab: mockSetActiveTab
  })
}));

describe('TalkNowButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should render with correct content', () => {
    render(<TalkNowButton />);

    expect(screen.getByText('Talk Now')).toBeInTheDocument();
    expect(screen.getByText('Available 24/7 for support')).toBeInTheDocument();
  });

  test('should navigate to AI therapist when clicked', async () => {
    const user = userEvent.setup();
    render(<TalkNowButton />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(mockSetActiveTab).toHaveBeenCalledWith('aiTherapist');
    expect(mockNavigate).toHaveBeenCalledWith('/ai-therapist');
  });

  test('should have accessible button role', () => {
    render(<TalkNowButton />);

    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('class');
  });

  test('should display icon element', () => {
    render(<TalkNowButton />);

    const icon = screen.getByRole('button').querySelector('i.fas.fa-comment');
    expect(icon).toBeInTheDocument();
  });

  test('should have proper styling classes for modern gradient design', () => {
    render(<TalkNowButton />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('rounded-2xl');
    expect(button).toHaveClass('shadow-lg');
    expect(button).toHaveClass('transition-all');
    expect(button).toHaveClass('group');
  });

  test('should have shimmer effect element', () => {
    render(<TalkNowButton />);

    const shimmerElement = screen.getByRole('button').querySelector('.group-hover\\:translate-x-full');
    expect(shimmerElement).toBeInTheDocument();
  });
});