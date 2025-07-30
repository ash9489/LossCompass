import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from '../../hooks/use-local-storage';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  test('should return initial value when localStorage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    expect(result.current[0]).toBe('initial');
  });

  test('should return value from localStorage when it exists', () => {
    localStorageMock.setItem('test-key', JSON.stringify('stored-value'));

    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    expect(result.current[0]).toBe('stored-value');
  });

  test('should update localStorage when value changes', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    act(() => {
      result.current[1]('new-value');
    });

    expect(result.current[0]).toBe('new-value');
    expect(localStorageMock.getItem('test-key')).toBe(JSON.stringify('new-value'));
  });

  test('should handle complex objects', () => {
    const initialObject = { name: 'test', age: 25 };
    const { result } = renderHook(() => useLocalStorage('user', initialObject));

    const newObject = { name: 'updated', age: 26 };

    act(() => {
      result.current[1](newObject);
    });

    expect(result.current[0]).toEqual(newObject);
    expect(JSON.parse(localStorageMock.getItem('user')!)).toEqual(newObject);
  });

  test('should handle function updates', () => {
    const { result } = renderHook(() => useLocalStorage('counter', 0));

    act(() => {
      result.current[1]((prev) => prev + 1);
    });

    expect(result.current[0]).toBe(1);
  });

  test('should handle invalid JSON gracefully', () => {
    localStorageMock.setItem('invalid-key', 'invalid-json{');

    const { result } = renderHook(() => useLocalStorage('invalid-key', 'fallback'));

    expect(result.current[0]).toBe('fallback');
  });

  test('should handle localStorage quota exceeded', () => {
    const originalSetItem = localStorageMock.setItem;
    localStorageMock.setItem = jest.fn(() => {
      throw new Error('QuotaExceededError');
    });

    const { result } = renderHook(() => useLocalStorage('test', 'initial'));

    // Should not throw error when localStorage fails
    act(() => {
      result.current[1]('new-value');
    });

    expect(result.current[0]).toBe('new-value');

    // Restore original method
    localStorageMock.setItem = originalSetItem;
  });
});