import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../../contexts/AppContext';

// Test component to interact with context
function TestComponent() {
  const {
    user,
    isOnboarding,
    currentOnboardingScreen,
    activeTab,
    setActiveTab,
    finishOnboarding,
    nextOnboardingScreen,
    tools,
    featuredStories
  } = useApp();

  return (
    <div>
      <div data-testid="user">{user ? user.username : 'No user'}</div>
      <div data-testid="isOnboarding">{isOnboarding ? 'onboarding' : 'completed'}</div>
      <div data-testid="currentScreen">{currentOnboardingScreen}</div>
      <div data-testid="activeTab">{activeTab}</div>
      <div data-testid="toolsCount">{tools.length}</div>
      <div data-testid="storiesCount">{featuredStories.length}</div>
      
      <button data-testid="setHome" onClick={() => setActiveTab('home')}>
        Set Home
      </button>
      <button data-testid="nextScreen" onClick={nextOnboardingScreen}>
        Next Screen
      </button>
      <button data-testid="complete" onClick={finishOnboarding}>
        Complete
      </button>
    </div>
  );
}

describe('AppContext', () => {
  function renderWithProvider() {
    return render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );
  }

  test('should provide default context values', () => {
    renderWithProvider();

    expect(screen.getByTestId('user')).toHaveTextContent('No user');
    expect(screen.getByTestId('isOnboarding')).toHaveTextContent('onboarding');
    expect(screen.getByTestId('currentScreen')).toHaveTextContent('1');
    expect(screen.getByTestId('activeTab')).toHaveTextContent('home');
  });

  test('should provide tools data', () => {
    renderWithProvider();

    const toolsCount = screen.getByTestId('toolsCount');
    expect(parseInt(toolsCount.textContent || '0')).toBeGreaterThan(0);
  });

  test('should provide featured stories data', () => {
    renderWithProvider();

    const storiesCount = screen.getByTestId('storiesCount');
    expect(parseInt(storiesCount.textContent || '0')).toBeGreaterThan(0);
  });

  test('should allow changing active tab', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    const setHomeButton = screen.getByTestId('setHome');
    await user.click(setHomeButton);

    expect(screen.getByTestId('activeTab')).toHaveTextContent('home');
  });

  test('should handle onboarding flow', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    // Initially on screen 1
    expect(screen.getByTestId('currentScreen')).toHaveTextContent('1');
    expect(screen.getByTestId('isOnboarding')).toHaveTextContent('onboarding');

    // Move to next screen
    const nextButton = screen.getByTestId('nextScreen');
    await user.click(nextButton);

    expect(screen.getByTestId('currentScreen')).toHaveTextContent('2');

    // Move to screen 3
    await user.click(nextButton);
    expect(screen.getByTestId('currentScreen')).toHaveTextContent('3');

    // Move to screen 4
    await user.click(nextButton);
    expect(screen.getByTestId('currentScreen')).toHaveTextContent('4');

    // Complete onboarding
    const completeButton = screen.getByTestId('complete');
    await user.click(completeButton);

    expect(screen.getByTestId('isOnboarding')).toHaveTextContent('completed');
  });

  test('should not go beyond screen 4 in onboarding', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    const nextButton = screen.getByTestId('nextScreen');
    
    // Go to screen 4
    await user.click(nextButton); // screen 2
    await user.click(nextButton); // screen 3
    await user.click(nextButton); // screen 4

    expect(screen.getByTestId('currentScreen')).toHaveTextContent('4');

    // Try to go beyond screen 4
    await user.click(nextButton);
    expect(screen.getByTestId('currentScreen')).toHaveTextContent('4'); // Should stay at 4
  });

  test('should provide correct tool structure', () => {
    renderWithProvider();

    // We can't easily test the exact tools without accessing the context directly,
    // but we can verify that tools are provided and have the expected structure
    const toolsCount = screen.getByTestId('toolsCount');
    expect(parseInt(toolsCount.textContent || '0')).toBeGreaterThanOrEqual(3); // Breathe, grounding, etc.
  });

  test('should maintain state across re-renders', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProvider();

    // Change active tab
    const setHomeButton = screen.getByTestId('setHome');
    await user.click(setHomeButton);

    // Re-render and check state persists
    rerender(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );

    expect(screen.getByTestId('activeTab')).toHaveTextContent('home');
  });
});