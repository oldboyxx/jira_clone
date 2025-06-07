import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

import Button from './index';

describe('Button', () => {
  test('renders with default props', () => {
    render(<Button>Click Me</Button>);
    const buttonElement = screen.getByRole('button', { name: /click me/i });
    expect(buttonElement).toBeInTheDocument();
    expect(buttonElement).toHaveAttribute('type', 'button');
    expect(buttonElement).not.toBeDisabled();
  });

  test('renders with children', () => {
    render(<Button>Submit</Button>);
    expect(screen.getByText(/submit/i)).toBeInTheDocument();
  });

  test('applies custom className', () => {
    render(<Button className="custom-class">Custom</Button>);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });

  test('applies different variants', () => {
    render(<Button variant="primary">Primary</Button>);
    // Note: Testing actual style changes from variants is complex in JSDOM.
    // We mainly test that the props are passed and component doesn't crash.
    // Visual regression testing would be better for actual style verification.
    expect(screen.getByRole('button', { name: /primary/i })).toBeInTheDocument();
  });

  test('renders with an icon', () => {
    render(<Button icon="plus">Add</Button>);
    // Assuming Icon component renders something identifiable or Icon itself has a testid
    // For now, just check if button renders. Icon's own test would verify its rendering.
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  test('renders iconOnly button', () => {
    render(<Button icon="trash" aria-label="Delete" />);
    const buttonElement = screen.getByRole('button', { name: /delete/i });
    expect(buttonElement).toBeInTheDocument();
    // Check if text node for children is absent or minimal
  });


  test('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  test('is disabled when isWorking prop is true', () => {
    render(<Button isWorking>Working</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
    // Could also test for spinner presence if StyledSpinner has a role or testid
  });

  test('calls onClick handler when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Clickable</Button>);
    fireEvent.click(screen.getByRole('button', { name: /clickable/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test('does not call onClick handler when disabled', () => {
    const handleClick = jest.fn();
    render(
      <Button onClick={handleClick} disabled>
        Disabled
      </Button>,
    );
    fireEvent.click(screen.getByRole('button', { name: /disabled/i }));
    expect(handleClick).not.toHaveBeenCalled();
  });

  test('does not call onClick handler when isWorking', () => {
    const handleClick = jest.fn();
    render(
      <Button onClick={handleClick} isWorking>
        Working
      </Button>,
    );
    fireEvent.click(screen.getByRole('button', { name: /working/i }));
    expect(handleClick).not.toHaveBeenCalled();
  });

  test('has default type="button"', () => {
    render(<Button>Test</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  test('can have type="submit"', () => {
    render(<Button type="submit">Submit</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  test('can receive focus', () => {
    render(<Button>Focus Me</Button>);
    const buttonElement = screen.getByRole('button', { name: /focus me/i });
    buttonElement.focus();
    expect(buttonElement).toHaveFocus();
    // Verifying actual style change (e.g., outline) is hard and unreliable in JSDOM.
    // :focus-visible is also hard to test programmatically here.
    // This test primarily ensures it's focusable.
  });
});
