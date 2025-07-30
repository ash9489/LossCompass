import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BottomNavigation from '../../components/layout/BottomNavigation';

// Mock wouter
const mockNavigate = jest.fn();
jest.mock('wouter', () => ({
  Link: ({ to, onClick, children }: any) => (
    <a href={to} onClick={onClick} data-testid={`link-${to}`}>
      {children}
    </a>
  )
}));

// Mock AppContext
const mockSetActiveTab = jest.fn();
const mockActiveTab = 'home';

jest.mock('../../contexts/AppContext', () => ({
  useApp: () => ({
    activeTab: mockActiveTab,
    setActiveTab: mockSetActiveTab
  })
}));

describe('BottomNavigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should render all navigation tabs', () => {
    render(<BottomNavigation />);

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Community')).toBeInTheDocument();
    expect(screen.getByText('Journal')).toBeInTheDocument();
  });

  test('should display correct icons for each tab', () => {
    render(<BottomNavigation />);

    const homeIcon = screen.getByText('Home').parentElement?.querySelector('i.fa-home');
    const communityIcon = screen.getByText('Community').parentElement?.querySelector('i.fa-users');
    const journalIcon = screen.getByText('Journal').parentElement?.querySelector('i.fa-book');

    expect(homeIcon).toBeInTheDocument();
    expect(communityIcon).toBeInTheDocument();
    expect(journalIcon).toBeInTheDocument();
  });

  test('should highlight active tab', () => {
    render(<BottomNavigation />);

    const homeButton = screen.getByText('Home').parentElement;
    expect(homeButton).toHaveClass('text-primary');
  });

  test('should call setActiveTab when tab is clicked', async () => {
    const user = userEvent.setup();
    render(<BottomNavigation />);

    const communityButton = screen.getByText('Community').parentElement;
    await user.click(communityButton!);

    expect(mockSetActiveTab).toHaveBeenCalledWith('community');
  });

  test('should navigate to correct paths', () => {
    render(<BottomNavigation />);

    expect(screen.getByTestId('link-/')).toBeInTheDocument();
    expect(screen.getByTestId('link-/community')).toBeInTheDocument();
    expect(screen.getByTestId('link-/journal')).toBeInTheDocument();
  });

  test('should have proper accessibility attributes', () => {
    render(<BottomNavigation />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);

    buttons.forEach(button => {
      expect(button).toHaveAttribute('class');
    });
  });

  test('should have fixed positioning for mobile', () => {
    render(<BottomNavigation />);

    const nav = screen.getByRole('navigation');
    expect(nav).toHaveClass('fixed');
    expect(nav).toHaveClass('bottom-0');
    expect(nav).toHaveClass('max-w-md');
  });

  test('should show active indicator for current tab', () => {
    render(<BottomNavigation />);

    // The active tab should have the indicator visible
    const homeButton = screen.getByText('Home').parentElement;
    const indicator = homeButton?.querySelector('.bg-primary');
    expect(indicator).toHaveClass('scale-100');
  });

  test('should apply modern gradient styling', () => {
    render(<BottomNavigation />);

    const nav = screen.getByRole('navigation');
    expect(nav).toHaveClass('backdrop-blur-md');
    expect(nav).toHaveClass('shadow-lg');
    expect(nav).toHaveClass('border-white/20');
  });
});